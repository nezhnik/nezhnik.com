/* One on-demand renderer for the fixed header. Normal CSS glass always works
 * before the first frame, on unsupported devices and after a lost context. */
(function () {
  'use strict';

  const target = '.header .liquidGL-apple';
  const noGlass = window.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = {
    snapshot: '.glass-snapshot-scene', target, headerOnly: true,
    autoRender: false, autoRecapture: false, deferSnapshot: true,
    refraction: .0065, bevelDepth: .012, bevelWidth: .185, magnify: 1.035,
    saturationBoost: 1.12, specular: true, bevelFlat: false, bevelApple: true,
    shadow: false, reveal: 'none', tilt: false
  };

  // One tiny read per sample instead of reading and sorting three full
  // rectangles per lens. The two thresholds keep lettering stable on photos.
  function makeContrastSampler(lenses, name) {
    const swatch = document.createElement('canvas');
    const w = 11, h = 5;
    swatch.width = w;
    swatch.height = h * lenses.length;
    const ctx = swatch.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const values = new Float64Array(w * h);
    const order = Array.from(values.keys());
    const middle = Math.floor(order.length / 2);
    const lower = Math.floor(order.length / 4);
    const upper = order.length - 1 - lower;
    const trim = Math.floor(order.length / 5);
    const shadeEnd = trim + Math.floor((order.length - 2 * trim) / 4);

    function setTone(lens, white) {
      if (lens.white === white) return;
      lens.el.classList.toggle('glass-text-tone--white', white);
      lens.white = white;
    }

    function meanColor(pixels, start, first, end) {
      const rgb = [0, 0, 0];
      for (let j = first; j < end; j++) {
        const i = start + order[j] * 4;
        for (let c = 0; c < 3; c++) rgb[c] += pixels[i + c];
      }
      for (let c = 0; c < 3; c++) rgb[c] /= end - first;
      return rgb;
    }

    function brightness([r, g, b]) {
      return .2126 * r + .7152 * g + .0722 * b;
    }

    // Choose the ink from the actual backdrop in both system themes.
    function tintName(lens, pixels, start, scrolling) {
      const rgb = meanColor(pixels, start, trim, order.length - trim);
      const mid = brightness(rgb) / 255;
      const peak = Math.max(...rgb);
      const chroma = (peak - Math.min(...rgb)) / 255;
      const spread = values[order[upper]] - values[order[lower]];
      // Bright headlines can fill the centre. Use the darker quarter of the
      // retained samples for both the tone decision and the dark film.
      const shade = meanColor(pixels, start, trim, shadeEnd);
      const light = (brightness(shade) + Math.max(...shade)) / (2 * 255);
      // Hold the ink tone across high-contrast seams between cards.
      const margin = Math.max(.01, .6 * spread * spread - .03);
      const threshold = lens.white == null ? .40 : lens.white ? .40 + margin : .40 - margin;
      // A single dark line during a swipe should not invert the whole button.
      // Keep tracking the hue while waiting for the next sample to confirm.
      const targetWhite = light < threshold;
      lens.pendingTone = scrolling && lens.white != null && lens.white !== targetWhite && !lens.pendingTone;
      const white = lens.pendingTone ? lens.white : targetWhite;
      const sameTone = lens.white === white;
      setTone(lens, white);

      // Show more of the refracted image on even, colourful backgrounds.
      // Protect the wordmark when a photo or the edge of a card crosses it.
      const detail = Math.min(1, chroma * 1.8) * (1 - Math.min(1, spread * 2));
      let alpha = lens.white ? .88 : .76 + .10 * mid - .16 * detail;
      const surface = white ? shade : rgb;
      // Lift shadows while keeping colour differences. Account for the part
      // of the surface that already shows through the film.
      const base = 130 + 125 * mid;
      const color = surface.map(channel => {
        if (lens.white) return Math.round(.63 * channel + 3);
        const target = base + .88 * (channel - mid * 255);
        return Math.max(0, Math.min(255, Math.round(channel + (target - channel) / alpha)));
      });
      if (!lens.white) {
        // Keep even the darkest detail under a stroke legible.
        alpha = Math.min(1, Math.max(alpha, 130 / brightness(color)));
      }
      // Compare with the last applied colour, so small changes can accumulate.
      const last = lens.tint;
      if (sameTone && last && Math.abs(last.alpha - alpha) < .015 &&
          color.every((v, i) => Math.abs(v - last.color[i]) < 4)) return;
      lens.el.classList.toggle('glass-blend-tint', sameTone);
      lens.el.classList.toggle('glass-shift-tone', !!last && !sameTone);
      lens.el.style.setProperty('--glass-name-film', 'rgb(' + color.join(' ') + ' / ' + alpha.toFixed(2) + ')');
      lens.tint = { color, alpha };
    }

    return function sample(atlas, scale, scrolling = false) {
      const compact = innerWidth <= 991;
      function adaptive(lens) {
        return !compact || lens === name;
      }
      lenses.forEach((lens, index) => {
        if (!adaptive(lens)) return;
        // Average neighbouring pixels only for the name's tiny colour sample.
        ctx.imageSmoothingQuality = lens === name ? 'medium' : 'low';
        const r = lens.rectPx;
        const x = r.left - lens.source.left + r.width * .07;
        // Larger titles can fill the lens. Include a narrow band of the
        // surrounding surface from the existing padded patch for the tint only.
        const inset = lens === name ? -4 : 2;
        const y = r.top - lens.source.top + inset;
        ctx.drawImage(atlas, x * scale, y * scale, r.width * .86 * scale,
          Math.max(1, r.height - 2 * inset) * scale, 0, index * h, w, h);
      });
      const pixels = ctx.getImageData(0, 0, w, swatch.height).data;
      lenses.forEach((lens, index) => {
        if (!adaptive(lens)) return;
        const start = index * w * h * 4;
        for (let j = 0; j < w * h; j++) {
          const i = start + j * 4;
          values[j] = (.2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2]) / 255;
        }
        order.sort((a, b) => values[a] - values[b]);
        if (lens === name) return tintName(lens, pixels, start, scrolling);
        const mid = values[order[middle]];
        const lum = (values[order[lower]] + mid * 2 + values[order[upper]]) / 4;
        const white = lens.white == null ? lum < .44 : lum < (lens.white ? .52 : .36);
        setTone(lens, white);
        const veil = (white ? .16 + .54 * lum : .12 + .48 * (1 - lum)).toFixed(2);
        if (lens.veil !== veil) {
          lens.el.style.setProperty('--glass-veil', veil);
          lens.veil = veil;
        }
      });
    };
  }

  function start() {
    const scene = document.querySelector(params.snapshot);
    if (!scene || !document.querySelector(target) || !window.liquidGL ||
        !window.createGlassBackdrop) return;
    if (noGlass.matches) {
      // Defer setup until the user switches back to regular transparency.
      function resume() {
        if (noGlass.matches) return;
        if (noGlass.removeEventListener) noGlass.removeEventListener('change', resume);
        else noGlass.removeListener(resume);
        start();
      }
      if (noGlass.addEventListener) noGlass.addEventListener('change', resume);
      else if (noGlass.addListener) noGlass.addListener(resume);
      return;
    }
    window.liquidGL(params);
    const renderer = window.__liquidGLRenderer__;
    if (!renderer || !renderer.headerOnly || !renderer.lenses.length) return;
    const { gl, canvas, lenses } = renderer;
    const backdrop = window.createGlassBackdrop(scene, invalidate);
    const name = lenses.find(lens => lens.el.classList.contains('liquidGL-logo'));
    const sample = makeContrastSampler(lenses, name);
    if (!backdrop || !sample) return;
    // The renderer initially shares one material across all three buttons.
    if (name) name.options = { ...name.options, frost: .18 };

    let scheduled = 0, active = true, away = false;
    let layout = true, rebuild = true, changed = true, ready = false;
    let measure = true;
    let lastTone = -Infinity, lastScroll = -Infinity, settle = 0;
    let maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const frames = new Map();

    function canDraw() {
      return active && !away && !document.hidden && !noGlass.matches;
    }

    function schedule() {
      if (!scheduled && canDraw()) scheduled = requestAnimationFrame(paint);
    }

    function invalidate() {
      rebuild = true;
      schedule();
    }

    function resize() {
      layout = true;
      invalidate();
    }

    function cancelVideo(video, frame) {
      if (frame.native) video.cancelVideoFrameCallback(frame.id);
      else clearTimeout(frame.id);
      frames.delete(video);
    }

    // Only subscribe to videos which actually contribute pixels to the atlas.
    // Even on a 120 Hz screen this costs no more than the media's frame rate.
    function follow(playing) {
      for (const [video, frame] of frames) {
        if (!playing.has(video) || still.matches) cancelVideo(video, frame);
      }
      if (still.matches) return;
      for (const video of playing) {
        if (frames.has(video)) continue;
        const native = !!(video.requestVideoFrameCallback && video.cancelVideoFrameCallback);
        function update() {
          frames.delete(video);
          if (!canDraw()) return;
          changed = true;
          schedule();
        }
        const id = native ? video.requestVideoFrameCallback(update) : setTimeout(update, 1000 / 30);
        frames.set(video, { id, native });
      }
    }

    function resetTone(lens) {
      lens.white = lens.veil = lens.tint = null;
      lens.pendingTone = false;
      lens.el.classList.remove('glass-text-tone--white', 'glass-blend-tint', 'glass-shift-tone');
      lens.el.style.removeProperty('--glass-veil');
      lens.el.style.removeProperty('--glass-name-film');
    }

    function stop() {
      if (scheduled) cancelAnimationFrame(scheduled);
      scheduled = 0;
      clearTimeout(settle);
      for (const [video, frame] of frames) cancelVideo(video, frame);
      if (ready) {
        ready = false;
        document.body.classList.remove('glass-optics-ready');
        lenses.forEach(resetTone);
      }
      canvas.hidden = true;
    }

    function fallback(error) {
      active = false;
      stop();
      if (error) console.warn('Using CSS glass.', error);
    }

    function paint() {
      if (scheduled) cancelAnimationFrame(scheduled);
      scheduled = 0;
      if (!canDraw()) return;
      try {
        const now = performance.now();
        const scale = Math.min(2, window.devicePixelRatio || 1, maxTexture / innerWidth);
        if (scale !== renderer.scaleFactor) layout = true;
        renderer.scaleFactor = scale;
        // The header stays fixed on a normal scroll or a new video frame.
        // Viewport changes and spring animations still need fresh screen coordinates.
        if (layout || rebuild || measure) {
          for (const lens of lenses) {
            const r = lens.el.getBoundingClientRect();
            lens.rectPx = r;
            lens.radiusGl = Math.min(r.width, r.height) * scale * .5;
            if (!lens.patch || Math.abs(r.left + r.width / 2 - lens.patch.left - lens.patch.width / 2) > 2 ||
                Math.abs(r.top + r.height / 2 - lens.patch.top - lens.patch.height / 2) > 2) layout = true;
          }
          measure = false;
        }

        if (layout) {
          for (const lens of lenses) {
            if (lens === name) continue;
            if (innerWidth <= 991) resetTone(lens);
            lens.options.frost = innerWidth < 768 ? .35 : .42;
          }
          backdrop.layout(renderer);
        }
        const needsPixels = layout || changed || rebuild;
        if (needsPixels) {
          const playing = backdrop.paint(renderer, rebuild);
          follow(playing);
          // Keep the text readable while scrolling without a GPU readback per frame.
          const scrolling = now - lastScroll < 140;
          if (!ready || layout || rebuild || now - lastTone >= (scrolling ? 32 : 100)) {
            sample(backdrop.canvas, scale, scrolling && !!settle && !layout);
            lastTone = now;
          }
        }
        renderer.drawHeader(backdrop.canvas, needsPixels);
        if (!ready) {
          canvas.hidden = false;
          document.body.classList.add('glass-optics-ready');
          ready = true;
        }
        layout = rebuild = changed = false;
      } catch (error) {
        fallback(error);
      }
    }

    function scroll(event) {
      if (!canDraw()) return;
      if (event.target === window.visualViewport) measure = true;
      lastScroll = performance.now();
      changed = true;
      schedule();
      clearTimeout(settle);
      settle = setTimeout(function () {
        settle = 0;
        // Finish a short swipe even if it ended between two contrast samples.
        if (!canDraw() || !ready || (lastTone > lastScroll && !name?.pendingTone)) return;
        try {
          sample(backdrop.canvas, renderer.scaleFactor);
          lastTone = performance.now();
        } catch (error) { fallback(error); }
      }, 70);
    }

    function mediaChanged(event) {
      const el = event.target;
      if (el.tagName !== 'IMG' && el.tagName !== 'VIDEO') return;
      const r = el.getBoundingClientRect();
      if (r.bottom >= -240 && r.top <= renderer.headerHeight + 240) invalidate();
    }

    function visibility() {
      if (canDraw()) resize();
      else stop();
    }

    renderer.paintHeader = function () {
      // glass-controls calls render() after each transform, including its removal.
      measure = true;
      paint();
    };
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderer.texture = null;
      fallback();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      try {
        renderer._initGL();
        maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        active = true;
        resize();
      } catch (error) { fallback(error); }
    });

    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('scroll', scroll, { passive: true });
      // Collapsing mobile browser chrome changes the visual viewport without
      // relaying out the page. Real layout changes use resize/ResizeObserver.
      window.visualViewport.addEventListener('resize', scroll, { passive: true });
    }
    window.addEventListener('pagehide', () => { away = true; stop(); });
    window.addEventListener('pageshow', () => { away = false; visibility(); });
    document.addEventListener('visibilitychange', visibility);
    for (const mq of [noGlass, still]) {
      if (mq.addEventListener) mq.addEventListener('change', visibility);
      else if (mq.addListener) mq.addListener(visibility);
    }
    for (const type of ['load', 'loadeddata', 'playing', 'pause', 'seeked', 'ended', 'error']) {
      scene.addEventListener(type, mediaChanged, true);
    }
    if (document.fonts) document.fonts.ready.then(resize);
    const panels = scene.querySelector('.home-works__panels');
    if (window.ResizeObserver) {
      const geometry = new ResizeObserver(resize);
      lenses.forEach(lens => geometry.observe(lens.el));
      new ResizeObserver(() => {
        if (!panels || !panels.classList.contains('is-crossfading')) invalidate();
      }).observe(scene);
    }
    if (window.MutationObserver) {
      const content = new MutationObserver(invalidate);
      if (panels) {
        content.observe(panels, { attributes: true, attributeFilter: ['class'] });
      }
      const cards = panels || scene.querySelector('#home-more-projects-list');
      if (cards) {
        // A restored scroll position can expose a cover after the first glass pass.
        new MutationObserver(invalidate).observe(cards, {
          subtree: true, attributes: true, attributeFilter: ['data-card-bg']
        });
      }
      const poster = scene.querySelector('.home-hero__poster');
      if (poster) content.observe(poster, { attributes: true, attributeFilter: ['style'] });
      const tabs = scene.querySelector('.home-works__tabs');
      if (tabs) content.observe(tabs, { attributes: true, attributeFilter: ['class'] });
    }
    scene.addEventListener('transitionend', event => {
      if (event.propertyName === 'transform' && event.target.classList.contains('home-project-card__stage')) {
        const r = event.target.getBoundingClientRect();
        if (r.bottom > -240 && r.top < renderer.headerHeight + 240) invalidate();
      }
    });
    schedule();
  }

  // Never block navigation, the first frame of the hero, or keyboard focus.
  function boot() {
    if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1000 });
    else requestAnimationFrame(start);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
