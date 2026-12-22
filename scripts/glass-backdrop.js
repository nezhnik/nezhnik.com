/*
 * A small display list for the part of the portfolio behind the fixed header.
 * Geometry is in document CSS pixels, not in scaled texture coordinates.
 * The only raster we keep is a padded patch per button in a shared canvas.
 */
(function () {
  'use strict';

  const margin = 24; // specular samples, antialiasing and the spring overshoot
  const overscan = 230;
  const clear = color => !color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  function bounds(rect, x, y) {
    return { left: rect.left + x, top: rect.top + y, width: rect.width, height: rect.height,
      right: rect.right + x, bottom: rect.bottom + y };
  }

  function length(value, base) {
    if (value === 'center') return base / 2;
    if (value === 'right' || value === 'bottom') return base;
    return (parseFloat(value) || 0) * (value.endsWith('%') ? base / 100 : 1);
  }

  function corners(style, box) {
    const limit = Math.min(box.width, box.height) / 2;
    return [style.borderTopLeftRadius, style.borderTopRightRadius,
      style.borderBottomRightRadius, style.borderBottomLeftRadius]
      .map(value => Math.min(limit, length(value.split(' ')[0], box.width)));
  }

  function clip(ctx, box, radii) {
    const { left: x, top: y, right: r, bottom: b } = box;
    ctx.beginPath();
    if (radii.some(Boolean)) {
      ctx.moveTo(x + radii[0], y);
      ctx.arcTo(r, y, r, b, radii[1]);
      ctx.arcTo(r, b, x, b, radii[2]);
      ctx.arcTo(x, b, x, y, radii[3]);
      ctx.arcTo(x, y, r, y, radii[0]);
      ctx.closePath();
    } else ctx.rect(x, y, box.width, box.height);
    ctx.clip();
  }

  // Cache only same-origin CSS backgrounds already used by the visible cards.
  // Never clone a document or request every lazy image in a hidden panel.
  function background(el, style, cache, refresh) {
    const url = /^url\(["']?([^"']+)["']?\)$/.exec(style.backgroundImage);
    if (!url || !url[1].startsWith(location.origin + '/')) return null;
    let image = cache.get(el);
    if (!image || image.src !== url[1]) {
      image = new Image();
      image.decoding = 'async';
      image.onload = refresh;
      image.src = url[1];
      cache.set(el, image);
    }
    return image;
  }

  // Colour ramps used by the project covers, tabs and multicolour titles.
  function gradient(value, box) {
    if (!value.startsWith('linear-gradient(')) return null;
    const stops = value.match(/rgba?\([^)]+\)(?:\s+[-.\d]+%)?/g);
    if (!stops || stops.length < 2) return null;
    const direction = /^linear-gradient\(([-.\d]+)deg/.exec(value);
    const angle = (direction ? Number(direction[1]) : 180) * Math.PI / 180;
    const dx = Math.sin(angle), dy = -Math.cos(angle);
    const half = (Math.abs(dx * box.width) + Math.abs(dy * box.height)) / 2;
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    return ctx => {
      const ramp = ctx.createLinearGradient(x - dx * half, y - dy * half, x + dx * half, y + dy * half);
      stops.forEach((s, i) => {
        const pos = parseFloat(s.slice(s.indexOf(')') + 1));
        ramp.addColorStop(isFinite(pos) ? Math.min(1, Math.max(0, pos / 100)) : i / (stops.length - 1),
          s.slice(0, s.indexOf(')') + 1));
      });
      return ramp;
    };
  }

  function media(image, fit, position, box, flip, baseOpacity) {
    const video = image.tagName === 'VIDEO';
    const responsive = !video && (image.hasAttribute('srcset') || image.parentElement?.tagName === 'PICTURE');
    const [px, py = '50%'] = position.split(' ');
    return (ctx, patch, playing) => {
      const iw = video ? image.videoWidth : image.naturalWidth;
      const ih = video ? image.videoHeight : image.naturalHeight;
      if (!iw || !ih || (video ? image.readyState < 2 : !image.complete)) return;
      if (video) {
        // The extra padding stabilises the atlas during hover. A video in
        // that padding alone shouldn't keep all three lenses redrawing.
        const inset = margin - 14; // rim probes reach ~10px, plus spring travel
        if (!image.paused && !image.ended &&
            patch.top + inset < box.bottom && patch.bottom - inset > box.top &&
            patch.left + inset < box.right && patch.right - inset > box.left) playing.add(image);
        const opacity = image.style.opacity;
        ctx.globalAlpha *= opacity === '' ? baseOpacity : Number(opacity);
        if (!ctx.globalAlpha) return;
      }
      let w = box.width, h = box.height;
      if (fit === 'contain' || fit === 'cover') {
        const factor = (fit === 'cover' ? Math.max : Math.min)(w / iw, h / ih);
        w = iw * factor;
        h = ih * factor;
      } else if (fit !== 'fill' && fit !== 'auto') {
        const [sw, sh] = fit.split(' ');
        w = length(sw, w) || w;
        h = sh && sh !== 'auto' ? length(sh, h) : w * ih / iw;
      }
      const left = box.left + length(px, box.width - w);
      const top = box.top + length(py, box.height - h);
      // With srcset, naturalWidth is density-corrected. Let the existing
      // element and lens clips select the patch in page coordinates.
      if (responsive) {
        ctx.drawImage(image, left, top, w, h);
        return;
      }
      // Crop at the source. Never copy a full HD video frame to an intermediate canvas.
      const axis = box.left + box.right;
      const x = Math.max(left, flip ? axis - patch.right : patch.left);
      const endX = Math.min(left + w, flip ? axis - patch.left : patch.right);
      const y = Math.max(top, patch.top), endY = Math.min(top + h, patch.bottom);
      if (x >= endX || y >= endY) return;
      if (flip) { ctx.translate(axis, 0); ctx.scale(-1, 1); }
      ctx.drawImage(image, (x - left) * iw / w, (y - top) * ih / h,
        (endX - x) * iw / w, (endY - y) * ih / h, x, y, endX - x, endY - y);
    };
  }

  // Use browser line breaks, including nonbreaking spaces and inline spans.
  // A range is measured only when the nearby layout changes, never per video frame.
  function textRun(node, style, view, ramp) {
    const text = node.data;
    if (!text.trim()) return null;
    const range = document.createRange();
    range.selectNodeContents(node);
    const boxes = Array.from(range.getClientRects()).filter(r => r.width > 0 && r.height > 0);
    if (!boxes.length) return null;
    const lines = [];
    let start = 0;
    for (let i = 0; i < boxes.length && start < text.length; i++) {
      const rect = boxes[i];
      let end = text.length;
      if (i < boxes.length - 1) {
        let lo = start + 1, hi = text.length;
        range.setStart(node, start);
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          range.setEnd(node, mid);
          if (range.getBoundingClientRect().bottom <= rect.bottom + 1) lo = mid;
          else hi = mid - 1;
        }
        end = lo;
      }
      const box = bounds(rect, view.x, view.y);
      if (overlaps(box, view)) {
        const label = text.slice(start, end).replace(/[ \t\r\n]+/g, ' ').trim();
        if (label) lines.push({ label, box });
      }
      start = end;
    }
    if (!lines.length) return null;
    const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
    const color = style.color, tracking = style.letterSpacing;
    return (ctx, patch) => {
      ctx.font = font;
      ctx.textBaseline = 'middle';
      if (tracking !== 'normal' && 'letterSpacing' in ctx) ctx.letterSpacing = tracking;
      ctx.fillStyle = ramp ? ramp(ctx) : color;
      for (const { label, box } of lines) {
        if (overlaps(box, patch)) ctx.fillText(label, box.left, box.top + box.height / 2, box.width);
      }
    };
  }

  function buildList(el, view, images, refresh) {
    if (el.hidden || el.tagName === 'SOURCE' || el.tagName === 'BR' ||
        (el.hasAttribute('data-liquid-ignore') && el.tagName !== 'VIDEO')) return null;
    let box = bounds(el.getBoundingClientRect(), view.x, view.y);
    // On small screens the experience/article wrappers use display:contents.
    // They have no box of their own but their text and logos still have one.
    if (!box.width || !box.height) {
      if (getComputedStyle(el).display !== 'contents') return null;
      box = { ...view, width: view.right - view.left, height: view.bottom - view.top };
    }
    if (!overlaps(box, view)) return null;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.position === 'fixed' || style.display === 'none') return null;
    const video = el.tagName === 'VIDEO';
    const opacity = video ? 1 : Number(style.opacity);
    if (opacity === 0) return null;
    const fill = style.backgroundColor, bg = style.backgroundImage;
    const textGradient = style.backgroundClip === 'text' || style.webkitBackgroundClip === 'text';
    const ramp = gradient(bg, box);
    const radii = corners(style, box);
    const image = background(el, style, images, refresh);
    const drawBackground = image && media(image, style.backgroundSize, style.backgroundPosition, box,
      style.transform.startsWith('matrix(-'));
    const drawMedia = (video || el.tagName === 'IMG') &&
      media(el, style.objectFit, style.objectPosition, box, false, Number(style.opacity));
    const cropped = style.overflow !== 'visible' || drawMedia;
    const children = [];
    for (const node of el.childNodes) {
      if (node.nodeType === 1) {
        const child = buildList(node, view, images, refresh);
        if (child) children.push(child);
      } else if (node.nodeType === 3) {
        const draw = textRun(node, style, view, textGradient && ramp);
        if (draw) children.push({ z: 0, draw });
      }
    }
    if (!children.length && !drawMedia && !drawBackground && !ramp && clear(fill)) return null;
    children.sort((a, b) => a.z - b.z);
    return {
      z: parseInt(style.zIndex, 10) || 0,
      draw(ctx, patch, playing) {
        if (!overlaps(box, patch) && (cropped || !children.length)) return;
        ctx.save();
        ctx.globalAlpha *= opacity;
        if (!cropped) ctx.save();
        if (cropped || radii.some(Boolean) || drawBackground) clip(ctx, box, radii);
        if (!clear(fill)) {
          ctx.fillStyle = fill;
          ctx.fillRect(box.left, box.top, box.width, box.height);
        }
        if (ramp && !textGradient) {
          ctx.fillStyle = ramp(ctx);
          ctx.fillRect(box.left, box.top, box.width, box.height);
        }
        if (drawBackground) drawBackground(ctx, patch, playing);
        if (!cropped) ctx.restore();
        if (drawMedia) drawMedia(ctx, patch, playing);
        for (const child of children) child.draw(ctx, patch, playing);
        ctx.restore();
      }
    };
  }

  window.createGlassBackdrop = function (scene, refresh) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return null;
    const images = new WeakMap();
    let view, list, paper;
    const playing = new Set();

    function layout(renderer) {
      const scale = renderer.scaleFactor;
      let width = 0, height = 0;
      renderer.headerHeight = 0;
      for (const lens of renderer.lenses) {
        const r = lens.rectPx;
        const w = Math.ceil((lens.el.offsetWidth + 2 * margin) * scale);
        const h = Math.ceil((lens.el.offsetHeight + 2 * margin) * scale);
        // Keep a stable slot even while the label and glass spring about their centre.
        const left = Math.round((r.left + r.width / 2) * scale - w / 2) / scale;
        const top = Math.round((r.top + r.height / 2) * scale - h / 2) / scale;
        lens.patch = { left, top, width: w / scale, height: h / scale, right: left + w / scale,
          bottom: top + h / scale, offset: width };
        lens.source = { left: left - width / scale, top };
        renderer.headerHeight = Math.max(renderer.headerHeight, Math.ceil(top + h / scale));
        width += w;
        height = Math.max(height, h);
      }
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      view = null;
    }

    function paint(renderer, rebuild) {
      const x = window.scrollX, y = window.scrollY, k = renderer.scaleFactor;
      const bottom = y + renderer.headerHeight;
      if (rebuild || !view || y - margin < view.top || bottom > view.bottom || x !== view.x) {
        view = { x, y, left: x, right: x + innerWidth, top: y - overscan, bottom: bottom + overscan };
        list = buildList(scene, view, images, refresh);
        const body = getComputedStyle(document.body).backgroundColor;
        paper = clear(body) ? '#fff' : body;
      }
      playing.clear();
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (list) {
        for (const { patch } of renderer.lenses) {
          const area = bounds(patch, x, y);
          ctx.save();
          ctx.setTransform(k, 0, 0, k, patch.offset - area.left * k, -area.top * k);
          ctx.beginPath();
          ctx.rect(area.left, area.top, patch.width, patch.height);
          ctx.clip();
          list.draw(ctx, area, playing);
          ctx.restore();
        }
      }
      return playing;
    }

    return { canvas, layout, paint };
  };
})();
