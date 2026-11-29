(() => {
  "use strict";
  // Tone statistics, smoothing, source shadows and hover physics are ported from
  // site-local/scripts/glass-site.js. Capture scheduling and the CSS canvas mask
  // are Dreamcar adaptations for its dynamic car and interactive audio controls.

  const surfaces = [...document.querySelectorAll(".liquid-glass")];
  const content = document.getElementById("project-content");
  if (!surfaces.length || !content || typeof window.liquidGL !== "function" || typeof window.html2canvas !== "function") return;

  let renderer;
  let lensOptions;
  let failed = false;
  let dirty = true;
  let capturing = false;
  let captureTimer = 0;
  let paintFrame = 0;
  let scrollTimer = 0;
  let clipMask = "";

  function fallback() {
    failed = true;
    clearTimeout(captureTimer);
    cancelAnimationFrame(paintFrame);
    cancelAnimationFrame(toneRaf);
    clearTimeout(toneEndTimer);
    resetLiquidHoverOnScroll?.();
    surfaces.forEach((surface) => surface.classList.remove("glass-ready"));
    if (renderer?.canvas) renderer.canvas.style.display = "none";
  }

  var PARAMS = {
    borderRadius: 300,
    refraction: 0.0045,
    bevelDepth: 0,
    bevelWidth: 0.11,
    magnify: 1.02,
    saturationBoost: 1.15,
    frost: 0.55,
    resolution: 1.35,
    tintOpacity: 0,
    specularOpacity: 0.5,
    tiltFactor: 4,
    specular: false,
    shadow: false,
    tilt: false
  };

  var toneRaf = 0;
  var scrollRaf = 0;
  var toneViewportObserver = null;
  var toneState = new WeakMap();
  var TONE_LUM_THRESHOLD = 0.44;
  var TONE_LUM_TO_WHITE = 0.36;
  var TONE_LUM_TO_BLACK = 0.52;
  var TONE_LUM_SMOOTH = 0.12;
  var BACKDROP_FILL_SMOOTH = 0.2;
  var BACKDROP_LIGHTEN_MAX = 0.28;
  var BACKDROP_DARKEN_MAX = 0.24;
  var BACKDROP_DARK_FAINT_LIGHTEN = 0.09;
  var lastToneScrollY = -1;
  var resetLiquidHoverOnScroll = null;

  /* Apple CSS specular — только opacity блика, WebGL-физика из PARAMS */
  var APPLE_GLASS_SPECULAR = {
    light: 0.8,
    dark: 0.6
  };


  function prepareLayers() {
    document.body.classList.add('glass-site-page');
    document.querySelector('.site-header')?.classList.add('header');
    surfaces.forEach((surface) => {
      surface.classList.add('liquidGL', 'liquidGL-apple');
      if (surface.matches('.site-header__link')) {
        const label = document.createElement('span');
        label.className = 'liquidGL-label';
        if (surface.matches('.site-header__link--telegram')) {
          surface.classList.add('button_primary_header', 'liquidGL--primary');
          label.classList.add('liquidGL-label--telegram');
          surface.querySelector('.site-header__icon')?.classList.add('telegram-icon');
        } else {
          surface.classList.add('liquidGL-logo', 'liquidGL--light');
          label.classList.add('liquidGL-label--logo');
        }
        while (surface.firstChild) label.append(surface.firstChild);
        surface.append(label);
      } else {
        surface.classList.add('liquidGL--light');
        surface.querySelector('.music-player__row')?.classList.add('liquidGL-label');
      }
      for (const className of ['liquidGL-tint', 'liquidGL-rim', 'liquidGL-specular']) {
        const layer = document.createElement('span');
        layer.className = className;
        layer.setAttribute('aria-hidden', 'true');
        surface.prepend(layer);
      }
      surface.classList.add('glass-text-tone--black');
      surface.style.setProperty('--glass-tint-lighten', '0.18');
      surface.style.setProperty('--glass-tint-darken', '0');
      toneState.set(surface, { tone: 'black', lum: null });
    });
    markSolidGlassButtons();
    surfaces.filter(isSolidGlassButton).forEach((surface) => {
      applyButtonTextTone(surface, 'white');
      toneState.set(surface, { tone: 'white', lum: null });
    });
  }

  function getRenderer() { return renderer || null; }
  function getScene() { return document.body; }

  function syncDeviceParams() {
    PARAMS.resolution = innerWidth < 768 ? 1 : 1.35;
    PARAMS.frost = innerWidth < 768 ? .45 : .55;
    markSolidGlassButtons();
    surfaces.forEach((surface) => {
      if (isSolidGlassButton(surface)) {
        applyButtonTextTone(surface, 'white');
        toneState.set(surface, { tone: 'white', lum: null });
      } else if (renderer && !renderer.lenses.some((lens) => lens.el === surface)) {
        renderer.addLens(surface, lensOptions);
        surface.style.pointerEvents = 'auto';
        surface.style.removeProperty('transition');
        toneState.set(surface, { tone: 'black', lum: null });
        applyButtonTextTone(surface, 'black');
      }
    });
  }
  function getButtonTone(btn) {
    var state = toneState.get(btn);
    if (state && (state.tone === 'black' || state.tone === 'white')) return state.tone;
    if (btn.classList.contains('glass-text-tone--white')) return 'white';
    return 'black';
  }

  function isSolidGlassButton(btn) {
    if (!btn) return false;
    if (btn.closest('.home-cta, .footer_cta, .notfound')) return true;
    var w = window.innerWidth || document.documentElement.clientWidth || 1280;
    if (w > 991) return false;
    if (!btn.closest('.glass-site-page .header')) return false;
    if (btn.classList.contains('liquidGL--primary') && btn.querySelector('.liquidGL-label--telegram')) {
      return true;
    }
    return !!btn.querySelector('.liquidGL-label--resume');
  }

  function markSolidGlassButtons() {
    document.querySelectorAll('.liquidGL-apple').forEach(function (btn) {
      if (isSolidGlassButton(btn)) {
        btn.classList.add('liquidGL--css-only');
      } else {
        btn.classList.remove('liquidGL--css-only');
      }
    });
  }

  function shouldUseAppleGlassPreset(btn, tone) {
    if (!btn) return null;
    if (btn.classList.contains('liquidGL--css-only')) return null;
    if (isSolidGlassButton(btn)) return null;
    if (tone === 'white') return 'dark';
    if (tone === 'black') return 'light';
    return null;
  }

  function applyLensGlassForButton(btn, tone) {
    var renderer = getRenderer();
    if (!renderer || !btn || btn.classList.contains('liquidGL--css-only')) return;

    var preset = shouldUseAppleGlassPreset(btn, tone);

    renderer.lenses.forEach(function (lens) {
      if (lens.el !== btn) return;

      lens.options.frost = PARAMS.frost;
      lens.options.refraction = PARAMS.refraction;
      lens.options.bevelDepth = PARAMS.bevelDepth;
      lens.options.bevelWidth = PARAMS.bevelWidth;
      lens.options.magnify = PARAMS.magnify;
      lens.options.saturationBoost = PARAMS.saturationBoost;
      lens.options.specular = PARAMS.specular;

      if (preset === 'light') {
        btn.style.setProperty('--liquidgl-specular-opacity', String(APPLE_GLASS_SPECULAR.light));
      } else if (preset === 'dark') {
        btn.style.setProperty('--liquidgl-specular-opacity', String(APPLE_GLASS_SPECULAR.dark));
      } else {
        btn.style.setProperty('--liquidgl-specular-opacity', String(PARAMS.specularOpacity));
      }
    });

    renderer.render();
  }

  function applyButtonShadow(btn) {
    if (!btn) return;
    if (btn.classList.contains('liquidGL--css-only')) {
      btn.style.setProperty('--liquidgl-shadow', 'rgba(0, 0, 0, 0.09)');
      return;
    }
    if (shouldUseAppleGlassPreset(btn, getButtonTone(btn))) {
      btn.style.removeProperty('--liquidgl-shadow');
      return;
    }
    var label = btn.querySelector('.liquidGL-label');
    if (!label) return;
    var rgb = getComputedStyle(label).color.match(/\d+/g);
    if (!rgb || rgb.length < 3) return;
    var lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    btn.style.setProperty('--liquidgl-shadow', lum > 0.6 ? '#BCBCBC' : '#F5F5F5');
  }

  function applyButtonTextTone(btn, tone) {
    if (!btn || (tone !== 'black' && tone !== 'white')) return;
    if (btn.classList.contains('liquidGL--css-only')) {
      if (btn.querySelector('.liquidGL-label--telegram') || btn.querySelector('.liquidGL-label--resume')) {
        tone = 'white';
      }
      btn.classList.remove('glass-text-tone--black', 'glass-text-tone--white');
      btn.classList.add('glass-text-tone--' + tone);
      applyButtonShadow(btn);
      return;
    }
    var next = 'glass-text-tone--' + tone;
    if (btn.classList.contains(next)) {
      applyButtonShadow(btn);
      applyLensGlassForButton(btn, tone);
      return;
    }
    btn.classList.remove('glass-text-tone--black', 'glass-text-tone--white');
    btn.classList.add(next);
    applyButtonShadow(btn);
    applyLensGlassForButton(btn, tone);
  }

  function backdropStrengthFromFill(fill, isLight) {
    if (isLight || fill >= 0.42) {
      var lightT = Math.max(0, Math.min(1, (fill - 0.4) / 0.45));
      return {
        lighten: Math.min(BACKDROP_LIGHTEN_MAX, 0.12 + lightT * (BACKDROP_LIGHTEN_MAX - 0.12)),
        darken: 0
      };
    }

    var darkK = Math.min(1, (0.42 - fill) / 0.32);
    return {
      lighten: 0.055 + darkK * (BACKDROP_DARK_FAINT_LIGHTEN - 0.055),
      darken: Math.min(BACKDROP_DARKEN_MAX * 0.12, darkK * BACKDROP_DARKEN_MAX * 0.1)
    };
  }

  function smoothBackdropFill(btn, fill) {
    var state = toneState.get(btn);
    if (!state || state.backdropFill === undefined || state.backdropFill === null) {
      return fill;
    }
    return state.backdropFill + (fill - state.backdropFill) * BACKDROP_FILL_SMOOTH;
  }

  function applyButtonBackdropTone(btn, bg, nextTone) {
    if (!btn) return;
    if (shouldUseAppleGlassPreset(btn, nextTone || getButtonTone(btn))) return;

    var rawFill = bg && bg.fill !== undefined ? bg.fill : 0.56;
    var state = toneState.get(btn) || { tone: getButtonTone(btn), lum: null };
    var fill = smoothBackdropFill(btn, rawFill);
    var strength = backdropStrengthFromFill(fill, bg && bg.isLight);

    state.backdropFill = fill;
    toneState.set(btn, state);

    btn.style.setProperty('--glass-tint-lighten', strength.lighten.toFixed(3));
    btn.style.setProperty('--glass-tint-darken', strength.darken.toFixed(3));
  }

  function toneFromMedianLuminance(lum) {
    return lum >= TONE_LUM_THRESHOLD ? 'black' : 'white';
  }

  function resolveButtonTone(smoothedLum, currentTone) {
    if (currentTone === 'white') {
      return smoothedLum >= TONE_LUM_TO_BLACK ? 'black' : 'white';
    }
    if (currentTone === 'black') {
      return smoothedLum < TONE_LUM_TO_WHITE ? 'white' : 'black';
    }
    return toneFromMedianLuminance(smoothedLum);
  }

  function smoothToneLuminance(btn, rawLum) {
    var state = toneState.get(btn);
    if (!state || state.smoothedLum === null || state.smoothedLum === undefined) {
      return rawLum;
    }
    return state.smoothedLum + (rawLum - state.smoothedLum) * TONE_LUM_SMOOTH;
  }

  function resolveToneLuminance(stats) {
    if (!stats) return TONE_LUM_THRESHOLD;

    var isUniformLight = stats.p25 >= 0.48 && stats.p50 >= 0.44;

    /* Белый текст на тёмной заливке (баннеры проектов) — не путать со светлым фоном */
    var isTextOnDark = stats.spread > 0.12 &&
      stats.p25 < 0.4 &&
      stats.p10 < 0.42 &&
      (stats.p90 >= 0.46 || stats.brightMass >= 0.015);

    /* Тёмный текст на светлой заливке («Мой подход», белые блоки) */
    var isTextOnLight = stats.spread > 0.14 &&
      stats.p25 >= 0.4 &&
      (stats.p90 >= 0.45 || stats.p75 >= 0.42 || stats.brightMass >= 0.03);

    var isUniformDark = stats.spread < 0.22 &&
      stats.p75 < 0.32 &&
      stats.p50 < 0.28 &&
      stats.darkMass >= 0.5;

    if (isTextOnDark || isUniformDark) {
      return Math.min(stats.p25, stats.p10 + 0.02);
    }
    if (isUniformLight || isTextOnLight) {
      return Math.max(stats.p75, stats.brightMean, stats.p50);
    }
    return stats.p50;
  }

  function isViewportAnchored(el) {
    var node = el;
    while (node && node !== document.body) {
      var pos = window.getComputedStyle(node).position;
      if (pos === 'fixed' || pos === 'sticky') return true;
      node = node.parentElement;
    }
    return false;
  }

  function getPageScrollY() {
    if (window.visualViewport && typeof window.visualViewport.pageTop === 'number') {
      return window.visualViewport.pageTop;
    }
    return window.scrollY || 0;
  }

  function getPageScrollX() {
    if (window.visualViewport && typeof window.visualViewport.pageLeft === 'number') {
      return window.visualViewport.pageLeft;
    }
    return window.scrollX || 0;
  }

  function getSnapshotRoot(renderer) {
    var target = renderer.snapshotTarget;
    var rect = target.getBoundingClientRect();
    return {
      top: rect.top + getPageScrollY(),
      left: rect.left + getPageScrollX()
    };
  }

  function getSnapshotDocSize(renderer) {
    var scale = renderer.scaleFactor || 1;
    var canvas = renderer.staticSnapshotCanvas;
    return {
      width: renderer._snapshotDocWidth || (canvas ? canvas.width / scale : 0),
      height: renderer._snapshotDocHeight || (canvas ? canvas.height / scale : 0)
    };
  }

  function capSnapshotDocCoords(renderer, docX, docY) {
    var size = getSnapshotDocSize(renderer);
    var inset = 2;
    var maxW = Math.max(0, size.width - 1 - inset);
    var maxH = Math.max(0, size.height - 1 - inset);

    return {
      docX: Math.max(inset, Math.min(maxW, docX)),
      docY: Math.max(inset, Math.min(maxH, docY)),
      hitTop: docY < inset,
      hitBottom: docY > maxH,
      hitLeft: docX < inset,
      hitRight: docX > maxW
    };
  }

  function getMaxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function shouldFreezeTone(renderer) {
    var maxScroll = getMaxScrollY();
    var y = getPageScrollY();

    if (y < -1 || y > maxScroll + 1) {
      return true;
    }

    if (window.visualViewport) {
      var vv = window.visualViewport;
      if (Math.abs(vv.offsetTop) > 1 || Math.abs(vv.offsetLeft) > 1) {
        return true;
      }
      if (Math.abs(vv.pageTop - y) > 3) {
        return true;
      }
    }

    if (renderer && maxScroll > 0 && y >= maxScroll - 2) {
      var scene = getScene();
      if (scene) {
        var snapRect = scene.getBoundingClientRect();
        var expectedTop = snapRect.top;
        var headerBtn = document.querySelector('.header .liquidGL-apple');
        if (headerBtn) {
          var btnRect = headerBtn.getBoundingClientRect();
          var docY = btnRect.top - snapRect.top;
          if (docY > getSnapshotDocSize(renderer).height - 4) {
            return true;
          }
        }
      }
    }

    return false;
  }

  function mapClientToSnapshotPixel(renderer, clientX, clientY, el) {
    var snapCanvas = renderer.staticSnapshotCanvas;
    var scale = renderer.scaleFactor || 1;
    var snapRect = renderer.snapshotTarget.getBoundingClientRect();
    var docX = clientX - snapRect.left;
    var docY = clientY - snapRect.top;

    var capped = capSnapshotDocCoords(renderer, docX, docY);

    return {
      docX: docX,
      docY: docY,
      hitTop: capped.hitTop,
      hitBottom: capped.hitBottom,
      x: Math.max(0, Math.min(snapCanvas.width - 1, Math.round(capped.docX * scale))),
      y: Math.max(0, Math.min(snapCanvas.height - 1, Math.round(capped.docY * scale)))
    };
  }

  function isAboveSnapshotZone(el, renderer, clientY) {
    if (!el || !renderer) return false;
    var snapRect = renderer.snapshotTarget.getBoundingClientRect();
    return (clientY - snapRect.top) < 0;
  }

  function isBelowSnapshotZone(el, renderer, clientY) {
    if (!el || !renderer) return false;
    var snapRect = renderer.snapshotTarget.getBoundingClientRect();
    var docY = clientY - snapRect.top;
    return docY > getSnapshotDocSize(renderer).height - 2;
  }

  function relativeLuminance(r, g, b) {
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  function sampleRectLuminances(renderer, clientX0, clientY0, clientX1, clientY1, el) {
    if (!renderer || !renderer.staticSnapshotCanvas || !renderer.snapshotTarget) return [];

    if (el && isViewportAnchored(el)) {
      var midY = (clientY0 + clientY1) * 0.5;
      if (isAboveSnapshotZone(el, renderer, midY)) {
        return [0.94, 0.93, 0.95, 0.92];
      }
    }

    var snapCanvas = renderer.staticSnapshotCanvas;
    var p0 = mapClientToSnapshotPixel(renderer, clientX0, clientY0, el);
    var p1 = mapClientToSnapshotPixel(renderer, clientX1, clientY1, el);
    var x0 = Math.max(0, Math.min(p0.x, p1.x));
    var y0 = Math.max(0, Math.min(p0.y, p1.y));
    var x1 = Math.min(snapCanvas.width - 1, Math.max(p0.x, p1.x));
    var y1 = Math.min(snapCanvas.height - 1, Math.max(p0.y, p1.y));
    var w = x1 - x0 + 1;
    var h = y1 - y0 + 1;
    if (w < 1 || h < 1) return [];

    var ctx = snapCanvas.getContext('2d');
    if (!ctx) return [];

    try {
      var step = 1;
      var maxSamples = 900;

      if (w * h > maxSamples) {
        step = Math.ceil(Math.sqrt((w * h) / maxSamples));
      }

      var data = ctx.getImageData(x0, y0, w, h).data;
      var values = [];

      for (var y = 0; y < h; y += step) {
        for (var x = 0; x < w; x += step) {
          var idx = (y * w + x) * 4;
          if (data[idx + 3] < 8) {
            // html2canvas оставляет «дыры» (alpha≈0) там, где в DOM белый фон
            // вне snapshot — их нельзя игнорировать, иначе редкие тёмные пиксели
            // от аватарки залипают в белом тексте при скролле вверх
            values.push(0.96);
            continue;
          }
          values.push(relativeLuminance(data[idx], data[idx + 1], data[idx + 2]));
        }
      }

      return values;
    } catch (e) {
      return [];
    }
  }

  function percentile(sorted, ratio) {
    if (!sorted.length) return 0;
    var idx = Math.min(sorted.length - 1, Math.floor(sorted.length * ratio));
    return sorted[idx];
  }

  function meanBrightCluster(sorted, startRatio) {
    var start = Math.min(sorted.length - 1, Math.floor(sorted.length * startRatio));
    if (start >= sorted.length - 1) return sorted[sorted.length - 1];

    var sum = 0;
    for (var i = start; i < sorted.length; i++) sum += sorted[i];
    return sum / (sorted.length - start);
  }

  function buildBackgroundStats(luminances) {
    if (!luminances.length) return null;

    var sorted = luminances.slice().sort(function (a, b) { return a - b; });
    var p10 = percentile(sorted, 0.1);
    var p25 = percentile(sorted, 0.25);
    var p50 = percentile(sorted, 0.5);
    var p75 = percentile(sorted, 0.75);
    var p90 = percentile(sorted, 0.9);
    var brightMean = meanBrightCluster(sorted, 0.55);
    var topMean = meanBrightCluster(sorted, 0.68);
    var spread = p90 - p10;
    var darkMass = 0;
    var brightMass = 0;

    sorted.forEach(function (lum) {
      if (lum < 0.34) darkMass += 1;
      if (lum >= 0.6) brightMass += 1;
    });
    darkMass /= sorted.length;
    brightMass /= sorted.length;

    return {
      fill: Math.max(brightMean, topMean * 0.9, p50),
      p10: p10,
      p25: p25,
      p50: p50,
      p75: p75,
      p90: p90,
      spread: spread,
      brightMean: brightMean,
      topMean: topMean,
      darkMass: darkMass,
      brightMass: brightMass
    };
  }

  function resetButtonToneSmoothing(btn) {
    var state = toneState.get(btn);
    if (!state) return;
    state.lum = null;
    state.smoothedLum = null;
    state.backdropFill = null;
  }

  function sampleButtonMedianLuminance(btn, renderer) {
    var rect = btn.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1 || !renderer) return TONE_LUM_THRESHOLD;

    var state = toneState.get(btn);
    if (shouldFreezeTone(renderer)) {
      if (state && state.lum !== null && state.lum !== undefined) {
        return state.lum;
      }
    }

    var rowY = rect.top + rect.height * 0.5;

    var centerPx = mapClientToSnapshotPixel(
      renderer,
      rect.left + rect.width * 0.5,
      rowY,
      btn
    );
    if (centerPx.hitTop || isAboveSnapshotZone(btn, renderer, rowY)) {
      return 0.94;
    }
    if (centerPx.hitBottom && state &&
        state.lum !== null && state.lum !== undefined) {
      return state.lum;
    }

    if (isBelowSnapshotZone(btn, renderer, rowY)) {
      if (state && state.lum !== null && state.lum !== undefined) {
        return state.lum;
      }
      return TONE_LUM_THRESHOLD;
    }

    var samples;
    var anchored = isViewportAnchored(btn);

    if (anchored) {
      var inset = Math.max(2, rect.width * 0.06);
      var interior = sampleRectLuminances(
        renderer,
        rect.left + inset,
        rect.top + 2,
        rect.right - inset,
        rect.bottom - 2,
        btn
      );

      /* Вес на области под стеклом — не реагировать на лёгкое касание края */
      samples = interior.concat(interior).concat(interior);

      var ctxBand = Math.max(4, rect.height * 0.18);
      var ctxPadX = Math.max(6, rect.width * 0.14);

      samples = samples.concat(sampleRectLuminances(
        renderer,
        rect.left + ctxPadX,
        rect.bottom,
        rect.right - ctxPadX,
        rect.bottom + ctxBand,
        btn
      ));
      samples = samples.concat(sampleRectLuminances(
        renderer,
        rect.left + ctxPadX,
        rect.top - ctxBand,
        rect.right - ctxPadX,
        rect.top,
        btn
      ));
    } else {
      var padX = Math.max(14, rect.width * 0.3);
      var band = Math.max(3, rect.height * 0.22);
      samples = sampleRectLuminances(
        renderer,
        rect.left - padX,
        rowY - band,
        rect.right + padX,
        rowY + band,
        btn
      );
    }

    if (!anchored) {
      var padY = Math.max(6, rect.height * 0.2);
      samples = samples.concat(sampleRectLuminances(
        renderer,
        rect.left - padX * 0.45,
        rect.top - padY,
        rect.right + padX * 0.45,
        rect.bottom + padY,
        btn
      ));
    }

    var stats = buildBackgroundStats(samples);
    if (!stats) {
      if (state && state.lum !== null && state.lum !== undefined) {
        return state.lum;
      }
      return TONE_LUM_THRESHOLD;
    }
    return resolveToneLuminance(stats);
  }

  function updateTextToneFromBackground() {
    var renderer = getRenderer();
    if (failed || capturing || document.hidden || document.querySelector('.panel.is-open') || !renderer || !renderer.staticSnapshotCanvas) return;

    var buttons = document.querySelectorAll('.liquidGL-apple');
    if (!buttons.length) return;

    if (shouldFreezeTone(renderer)) {
      var kept = false;
      buttons.forEach(function (btn) {
        var prev = toneState.get(btn);
        if (!prev || prev.lum === null || prev.lum === undefined || !prev.tone) return;
        kept = true;
        applyButtonBackdropTone(btn, {
          fill: prev.lum,
          isLight: prev.lum >= TONE_LUM_THRESHOLD,
          isDark: prev.lum < TONE_LUM_THRESHOLD
        }, prev.tone);
        applyButtonTextTone(btn, prev.tone);
      });
      if (kept) return;
    }

    buttons.forEach(function (btn) {
      if (btn.classList.contains('liquidGL--css-only')) return;
      var rawLum = sampleButtonMedianLuminance(btn, renderer);
      var currentTone = getButtonTone(btn);
      var smoothedLum = smoothToneLuminance(btn, rawLum);
      var isLight = smoothedLum >= TONE_LUM_THRESHOLD;
      var nextTone = resolveButtonTone(smoothedLum, currentTone);
      var state = toneState.get(btn) || { tone: currentTone, lum: null, smoothedLum: null };

      applyButtonBackdropTone(btn, {
        fill: smoothedLum,
        isLight: isLight,
        isDark: !isLight
      }, nextTone);

      state.lum = rawLum;
      state.smoothedLum = smoothedLum;
      state.tone = nextTone;
      toneState.set(btn, state);
      applyButtonTextTone(btn, nextTone);
    });
  }

  var toneEndTimer = 0;

  function scheduleTextToneUpdate() {
    if (failed || document.hidden || toneRaf) return;
    toneRaf = requestAnimationFrame(function () {
      toneRaf = 0;
      updateTextToneFromBackground();
    });

    if (toneEndTimer) clearTimeout(toneEndTimer);
    toneEndTimer = setTimeout(function () {
      toneEndTimer = 0;
      updateTextToneFromBackground();
    }, 220);
  }

  function initToneViewportWatch() {
    if (toneViewportObserver || !window.IntersectionObserver) return;

    toneViewportObserver = new IntersectionObserver(function (entries) {
      var needsUpdate = entries.some(function (entry) {
        return entry.isIntersecting && entry.intersectionRatio >= 0.2;
      });
      if (needsUpdate) scheduleTextToneUpdate();
    }, { threshold: [0, 0.2, 0.6] });

    document.querySelectorAll('.liquidGL-apple:not(.liquidGL--css-only)').forEach(function (btn) {
      toneViewportObserver.observe(btn);
    });
  }

  function initLiquidHover() {
    var buttons = document.querySelectorAll('.liquidGL-apple');
    if (!buttons.length) return;

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hoverScale = reducedMotion ? 1.012 : 1.024;
    var maxFollow = reducedMotion ? 0 : 4.5;
    var isTouchUI = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    var hoverStates = new WeakMap();

    function syncLens(btn) {
      var renderer = getRenderer();
      if (!renderer) return;
      renderer.lenses.forEach(function (lens) {
        if (lens.el === btn) lens.updateMetrics();
      });
      requestPaint();
    }

    buttons.forEach(function (btn) {
      /* css-only (залитые) кнопки: линзы нет, но магнитный ховер за курсором
         оставляем — как у стеклянных кнопок в шапке */
      function isCssOnly() {
        return btn.classList.contains('liquidGL--css-only');
      }
      var state = { tx: 0, ty: 0, targetX: 0, targetY: 0, active: false, raf: 0, baseTransform: '' };
      function isPlayerControl(event) {
        return btn.id === 'musicPlayer' && event && event.target.closest('button, input, summary, details');
      }
      hoverStates.set(btn, state);

      function tick() {
        var s = hoverStates.get(btn);
        s.tx += (s.targetX - s.tx) * 0.16;
        s.ty += (s.targetY - s.ty) * 0.16;
        var scale = s.active ? hoverScale : 1;
        var nearRest = !s.active &&
          Math.abs(s.tx) < 0.04 && Math.abs(s.ty) < 0.04 &&
          Math.abs(s.targetX) < 0.04 && Math.abs(s.targetY) < 0.04;

        if (nearRest) {
          btn.style.transform = '';
          s.tx = 0; s.ty = 0; s.raf = 0;
          if (!isCssOnly()) syncLens(btn);
          return;
        }

        btn.style.transform = s.baseTransform +
          'translate3d(' + s.tx.toFixed(2) + 'px,' + s.ty.toFixed(2) + 'px,0) scale(' + scale + ')';
        if (!isCssOnly()) syncLens(btn);
        // Same .16 easing curve; stop requesting frames once the hover has settled.
        var settled = Math.abs(s.targetX - s.tx) < 0.04 && Math.abs(s.targetY - s.ty) < 0.04;
        s.raf = !document.hidden && !settled ? requestAnimationFrame(tick) : 0;
      }

      function startTick() {
        var s = hoverStates.get(btn);
        if (!s.raf) s.raf = requestAnimationFrame(tick);
      }

      function activateHover(event) {
        if (isPlayerControl(event)) return;
        var s = hoverStates.get(btn);
        if (!s.active) {
          btn.style.transform = '';
          var base = getComputedStyle(btn).transform;
          s.baseTransform = base && base !== 'none' ? base + ' ' : '';
        }
        s.active = true;
        btn.classList.add('liquidGL--lift');
        startTick();
      }

      function deactivateHover() {
        var s = hoverStates.get(btn);
        s.active = false;
        s.targetX = 0;
        s.targetY = 0;
        btn.classList.remove('liquidGL--lift');
        startTick();
      }

      function updateFollow(clientX, clientY) {
        var s = hoverStates.get(btn);
        if (!s.active || !maxFollow) return;
        var rect = btn.getBoundingClientRect();
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.5;
        s.targetX = Math.max(-1, Math.min(1, (clientX - cx) / (rect.width * 0.5))) * maxFollow;
        s.targetY = Math.max(-1, Math.min(1, (clientY - cy) / (rect.height * 0.5))) * maxFollow;
        startTick();
      }

      if (isTouchUI) {
        btn.addEventListener('touchstart', function (e) {
          if (!e.touches.length || isPlayerControl(e)) return;
          activateHover(e);
          updateFollow(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        btn.addEventListener('touchmove', function (e) {
          if (!hoverStates.get(btn).active || !e.touches.length || isPlayerControl(e)) return;
          updateFollow(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        btn.addEventListener('touchend', deactivateHover);
        btn.addEventListener('touchcancel', deactivateHover);
      } else {
        btn.addEventListener('mouseenter', activateHover);

        btn.addEventListener('mousemove', function (e) {
          if (isPlayerControl(e)) { deactivateHover(); return; }
          if (!hoverStates.get(btn).active) activateHover(e);
          updateFollow(e.clientX, e.clientY);
        });

        btn.addEventListener('mouseleave', deactivateHover);
      }
    });

    resetLiquidHoverOnScroll = function () {
      buttons.forEach(function (btn) {
        var s = hoverStates.get(btn);
        if (!s) return;
        if (!s.active && !s.raf && !btn.style.transform && !btn.classList.contains('liquidGL--lift')) {
          return;
        }
        if (s.raf) cancelAnimationFrame(s.raf);
        s.raf = 0;
        s.active = false;
        s.targetX = 0;
        s.targetY = 0;
        s.tx = 0;
        s.ty = 0;
        btn.style.transform = '';
        btn.classList.remove('liquidGL--lift');
      });
    };
  }


  function clipCanvas() {
    const paths = surfaces.filter((surface) => !surface.classList.contains("liquidGL--css-only")).map((surface) => {
      const rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return "";
      const x = rect.left;
      const y = rect.top;
      const right = rect.right;
      const bottom = rect.bottom;
      const radius = Math.min(parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 0, rect.width / 2, rect.height / 2);
      return `M${x + radius},${y} H${right - radius} Q${right},${y} ${right},${y + radius} V${bottom - radius} Q${right},${bottom} ${right - radius},${bottom} H${x + radius} Q${x},${bottom} ${x},${bottom - radius} V${y + radius} Q${x},${y} ${x + radius},${y} Z`;
    }).join(" ");
    const mask = `path("${paths || "M0,0 H0 V0 Z"}")`;
    // WebKit can composite an idle full-viewport WebGL layer as opaque after
    // controls repaint. A geometric CSS mask limits it to the three real lenses.
    if (mask !== clipMask) {
      clipMask = mask;
      renderer.canvas.style.clipPath = mask;
      renderer.canvas.style.webkitClipPath = mask;
    }
  }

  function paint() {
    paintFrame = 0;
    if (failed || capturing || document.hidden || !renderer?.texture) return;
    // Fixed booking UI is deliberately absent from the page texture. Native
    // backdrop is accurate while that sheet is open, on either layout.
    const useBackdrop = document.querySelector(".panel.is-open");
    renderer.canvas.style.visibility = useBackdrop ? "hidden" : "visible";
    surfaces.forEach((surface) => surface.classList.toggle("glass-ready", !useBackdrop));
    if (useBackdrop) {
      return;
    }
    clipCanvas();
    renderer.render();

  }

  function requestPaint() {
    if (!paintFrame && !document.hidden && !failed) paintFrame = requestAnimationFrame(paint);
  }

  async function capture() {
    captureTimer = 0;
    if (failed || document.hidden || !renderer || capturing || !dirty) return;
    capturing = true;
    dirty = false;
    try {
      surfaces.forEach((surface) => surface.classList.remove("glass-ready"));
      syncDeviceParams();
      renderer._snapshotResolution = PARAMS.resolution;
      renderer._resizeCanvas();
      clipCanvas();
      renderer.lenses.forEach((lens) => { lens.options.frost = PARAMS.frost; });
      const ready = await renderer.captureSnapshot();
      if (failed) return;
      if (!ready || !renderer.texture) {
        fallback();
        return;
      }
      surfaces.forEach((surface) => surface.classList.add("glass-ready"));
      renderer.canvas.style.opacity = "1";
      surfaces.forEach(resetButtonToneSmoothing);
      scheduleTextToneUpdate();
      requestPaint();
    } catch {
      fallback();
    } finally {
      capturing = false;
      if (dirty && !failed) requestCapture();
    }
  }

  function requestCapture() {
    dirty = true;
    clearTimeout(captureTimer);
    if (!document.hidden && !failed) captureTimer = setTimeout(capture, 420);
  }

  function onScroll() {
    if (!renderer) return;
    var scrollY = getPageScrollY();
    if (resetLiquidHoverOnScroll) resetLiquidHoverOnScroll();
    if (!shouldFreezeTone(renderer)) {
      if (lastToneScrollY >= 0 && scrollY < lastToneScrollY - 6) {
        surfaces.forEach(function (btn) { if (isViewportAnchored(btn)) resetButtonToneSmoothing(btn); });
      }
      if (lastToneScrollY < 0 || Math.abs(scrollY - lastToneScrollY) > 120) surfaces.forEach(resetButtonToneSmoothing);
    }
    lastToneScrollY = scrollY;
    scheduleTextToneUpdate();
    renderer._isScrolling = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { renderer._isScrolling = false; requestPaint(); }, 180);
    requestPaint();
  }

  function onResize() {
    if (!renderer || failed) return;
    resetLiquidHoverOnScroll?.();
    syncDeviceParams();
    renderer._resizeCanvas();
    scheduleTextToneUpdate();
    requestPaint();
    requestCapture();
  }

  prepareLayers();
  initLiquidHover();

  try {
    if (!window.CSS?.supports("clip-path", 'path("M0,0 H1 V1 Z")')) return;
    // Match the production site's lens physics. Rendering is event-driven here.
    const options = {
      target: ".liquid-glass:not(.liquidGL--css-only)",
      snapshot: "body",
      resolution: innerWidth < 768 ? 1 : 1.35,
      refraction: .0045,
      bevelDepth: 0,
      bevelWidth: .11,
      magnify: 1.02,
      saturationBoost: 1.15,
      frost: innerWidth < 768 ? .45 : .55,
      centerRefraction: 0,
      lensSpread: 0,
      lensCurve: 0,
      lensConcave: false,
      bevelFlat: false,
      bevelApple: true,
      shadow: false,
      specular: false,
      reveal: "none",
      tilt: false,
      autoRecapture: false,
      deferSnapshot: true,
      manualRender: true,
    };
    window.liquidGL(options);
    renderer = window.__liquidGLRenderer__;
    // Keep the engine's merged defaults (including `on`) when a mobile-only
    // CSS Telegram button becomes a WebGL lens after resizing to desktop.
    lensOptions = renderer?.lenses[0]?.options || { ...options, on: {} };
    // The original button-only engine disables pointer events during its reveal.
    // Links and nested audio controls must work even before the first snapshot.
    surfaces.forEach((surface) => {
      surface.style.pointerEvents = "auto";
      surface.style.removeProperty("transition");
    });
    if (!renderer?.gl || !renderer.program) {
      fallback();
      return;
    }
    renderer.canvas.style.zIndex = "29";
    renderer.canvas.classList.add("dreamcar-glass-canvas");
    renderer.canvas.setAttribute("aria-hidden", "true");
    renderer.canvas.addEventListener("webglcontextlost", fallback);
    clipCanvas();
    initToneViewportWatch();

    // Observe the project only: the audio time/progress and header hover never recapture.
    new MutationObserver((records) => {
      if (records.some((record) => !record.target.closest?.("[data-liquid-ignore], .panel"))) requestCapture();
    }).observe(content, { subtree: true, childList: true, characterData: true, attributes: true });
    new ResizeObserver(requestCapture).observe(content);
    const panel = document.querySelector(".panel");
    if (panel) new MutationObserver(() => { requestPaint(); scheduleTextToneUpdate(); }).observe(panel, { attributes: true, attributeFilter: ["class"] });
    content.addEventListener("load", requestCapture, true);
    content.addEventListener("transitionend", requestCapture);
    content.addEventListener("animationend", requestCapture);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize, { passive: true });
    addEventListener("orientationchange", onResize, { passive: true });
    window.visualViewport?.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearTimeout(captureTimer);
        cancelAnimationFrame(paintFrame);
        paintFrame = 0;
        cancelAnimationFrame(toneRaf);
        toneRaf = 0;
        clearTimeout(toneEndTimer);
        resetLiquidHoverOnScroll?.();
      } else if (dirty) requestCapture();
      else { requestPaint(); scheduleTextToneUpdate(); }
    });
    addEventListener("pageshow", (event) => { if (event.persisted) requestCapture(); });

    const geometry = new ResizeObserver(requestPaint);
    surfaces.forEach((surface) => {
      geometry.observe(surface);
      surface.addEventListener("transitionend", requestPaint);
      surface.addEventListener("pointerleave", requestPaint);
    });
    document.fonts?.ready.then(requestCapture);
    requestCapture();
  } catch {
    fallback();
  }
})();
