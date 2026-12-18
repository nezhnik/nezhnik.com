/* Shared refraction layer for the fixed header. In-flow actions use native
 * backdrop-filter so they stay inside the page's stacking context. */
(function () {
  'use strict';

  var PARAMS = {
    refraction: 0.0065,
    bevelDepth: 0.012,
    bevelWidth: 0.185,
    magnify: 1.035,
    saturationBoost: 1.12,
    frost: 0.42,
    resolution: 1.35,
    specular: true,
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
  var lastToneScrollY = -1;
  var snapshotReady = false;
  var recaptureScrollTimer = null;

  var LENSES = '.header .liquidGL-apple';
  var MAX_FINAL_RECAPTURES = 3;

  var SNAPSHOT = {
    phase: 'idle',
    pipelineActive: false,
    finalAttempts: 0,
    resizeHooked: false
  };

  var splineActivated = false;

  function getRenderer() {
    return window.__liquidGLRenderer__ || null;
  }

  function getScene() {
    return document.querySelector('.glass-snapshot-scene');
  }

  function getSceneHeight() {
    var scene = getScene();
    if (!scene) return document.documentElement.scrollHeight;
    return Math.max(scene.scrollHeight, scene.offsetHeight);
  }

  function getSceneImages(scene) {
    return Array.prototype.filter.call(scene.querySelectorAll('img'), function (img) {
      return !img.closest('[data-liquid-ignore]');
    });
  }

  function allSceneImagesReady(scene) {
    var imgs = getSceneImages(scene);
    if (!imgs.length) return true;
    return imgs.every(function (img) {
      return img.complete;
    });
  }

  function primeCorsImage(img) {
    try {
      var src = img.currentSrc || img.src || '';
      if (!src) return;
      var url = new URL(src, window.location.href);
      if (url.origin === window.location.origin) return;
      if (img.crossOrigin !== 'anonymous') {
        img.crossOrigin = 'anonymous';
      }
      if (!img.complete) {
        img.src = '';
        img.src = src;
      }
    } catch (e) {}
  }

  function reloadCorsImages(scene) {
    getSceneImages(scene).forEach(function (img) {
      try {
        var src = img.currentSrc || img.src || '';
        if (!src) return;
        var url = new URL(src, window.location.href);
        if (url.origin === window.location.origin) return;
        if (img.crossOrigin === 'anonymous' && img.complete && img.naturalWidth > 0) return;
        img.crossOrigin = 'anonymous';
        img.src = '';
        img.src = src;
      } catch (e) {}
    });
  }

  function primeSceneImages(scene, mode) {
    getImagesForCapture(scene, mode).forEach(function (img) {
      img.loading = 'eager';
      if ('fetchPriority' in img) {
        try { img.fetchPriority = 'high'; } catch (e) {}
      }
      primeCorsImage(img);
    });
  }

  // Only the detached capture gets still images. Never flash the live video.
  function prepareCapture(doc) {
    var style = doc.createElement('style');
    style.textContent = [
      '.glass-snapshot-scene [data-w-id] { opacity:1!important; transform:none!important; filter:none!important }',
      '.glass-snapshot-scene :is(.project_card_bento,.home-project-card),',
      '.glass-snapshot-scene :is(.project_card_bento,.home-project-card) * { opacity:1!important }',
      '.glass-snapshot-scene img { visibility:visible!important }',
      '.glass-snapshot-scene [data-liquid-poster] { opacity:1!important }'
    ].join('\n');
    doc.head.appendChild(style);
  }

  function forceLoadImage(img, timeoutMs) {
    img.loading = 'eager';
    if ('fetchPriority' in img) {
      try { img.fetchPriority = 'high'; } catch (e) {}
    }

    var src = img.currentSrc || img.src;
    if (!src) return Promise.resolve();

    if (img.complete) return Promise.resolve();
    return new Promise(function (resolve) {
      var timer = setTimeout(finish, timeoutMs);
      function finish() {
        clearTimeout(timer);
        img.removeEventListener('load', finish);
        img.removeEventListener('error', finish);
        resolve();
      }
      img.addEventListener('load', finish);
      img.addEventListener('error', finish);
    });
  }

  function getImagesForCapture(scene, mode) {
    var imgs = getSceneImages(scene);
    if (mode !== 'quick') return imgs;

    var fold = window.innerHeight * 1.3;
    return imgs.filter(function (img) {
      var rect = img.getBoundingClientRect();
      return rect.width > 0 && rect.bottom > 0 && rect.top < fold;
    });
  }

  function preloadSceneImages(scene, mode, timeoutMs) {
    return Promise.all(getImagesForCapture(scene, mode).map(function (img) {
      return forceLoadImage(img, timeoutMs);
    }));
  }

  function whenLayoutStable(callback, opts) {
    opts = opts || {};
    var minStable = opts.minStableFrames || 6;
    var maxAttempts = opts.maxAttempts || 100;
    var lastH = 0;
    var stable = 0;
    var attempts = 0;

    function tick() {
      var h = getSceneHeight();
      if (Math.abs(h - lastH) < 2) stable += 1;
      else {
        stable = 0;
        lastH = h;
      }
      attempts += 1;

      if (stable >= minStable || attempts >= maxAttempts) {
        callback();
        return;
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function whenCaptureReady(mode, callback) {
    var scene = getScene();
    if (!scene) {
      callback();
      return;
    }

    var isQuick = mode === 'quick';
    var imgTimeout = isQuick ? 600 : 6000;
    var stableFrames = isQuick ? 1 : 6;
    var stableAttempts = isQuick ? 12 : 80;

    primeSceneImages(scene, mode);
    if (!isQuick) reloadCorsImages(scene);

    var waits = [preloadSceneImages(scene, mode, imgTimeout)];

    if (!isQuick && document.fonts && document.fonts.ready) {
      waits.push(document.fonts.ready.catch(function () {}));
    }

    Promise.all(waits).then(function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          whenLayoutStable(callback, {
            minStableFrames: stableFrames,
            maxAttempts: stableAttempts
          });
        });
      });
    });
  }

  function unlockCapture(renderer) {
    if (!renderer || !renderer._originalCaptureSnapshot) return;
    renderer._snapshotFrozen = false;
    snapshotReady = false;
    renderer.captureSnapshot = renderer._originalCaptureSnapshot;
  }

  function activateDeferredSpline() {
    if (splineActivated) return;
    var el = document.querySelector('.spline-scene[data-spline-defer-url]');
    if (!el) return;
    splineActivated = true;

    var url = el.getAttribute('data-spline-defer-url');
    if (!url) return;

    el.setAttribute('data-animation-type', 'spline');
    el.setAttribute('data-spline-url', url);

    if (window.Webflow && typeof window.Webflow.require === 'function') {
      try {
        var ix2 = window.Webflow.require('ix2');
        if (ix2 && typeof ix2.init === 'function') ix2.init();
      } catch (e) {}
    }
  }

  function scheduleDeferredSpline() {
    var el = document.querySelector('.spline-scene[data-spline-defer-url]');
    if (!el || splineActivated) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        observer.disconnect();
        activateDeferredSpline();
      }, { rootMargin: '240px 0px' });
      observer.observe(el);
    }
  }

  function freezeCapture(renderer) {
    if (!renderer || renderer._snapshotFrozen) return;
    renderer._snapshotFrozen = true;
    snapshotReady = true;
    SNAPSHOT.phase = 'done';
    renderer.captureSnapshot = function () {
      return Promise.resolve(true);
    };
    scheduleTextToneUpdate();
    setTimeout(scheduleTextToneUpdate, 280);
    activateDeferredSpline();
  }

  function shouldFinalizeCapture(renderer) {
    var scene = getScene();
    if (!scene || !renderer) return false;
    if (!allSceneImagesReady(scene)) return false;

    var currentH = getSceneHeight();
    var snapH = renderer._snapshotDocHeight || 0;
    return Math.abs(currentH - snapH) <= 40;
  }

  function requestQuickCapture() {
    var renderer = getRenderer();
    if (!renderer) return;
    if (renderer._recapturePending || renderer._capturing) return;

    SNAPSHOT.phase = 'quick';
    renderer._recapturePending = true;
    unlockCapture(renderer);

    whenCaptureReady('quick', function () {
      renderer._recapturePending = false;
      if (!renderer._capturing) renderer.captureSnapshot();
    });
  }

  function requestFinalCapture() {
    var renderer = getRenderer();
    if (!renderer) return;
    if (renderer._recapturePending || renderer._capturing) return;

    if (SNAPSHOT.finalAttempts >= MAX_FINAL_RECAPTURES) {
      watchSceneResize();
      if (shouldFinalizeCapture(renderer)) {
        freezeCapture(renderer);
      }
      return;
    }

    SNAPSHOT.phase = 'final';
    SNAPSHOT.finalAttempts += 1;
    renderer._recapturePending = true;
    unlockCapture(renderer);

    whenCaptureReady('final', function () {
      renderer._recapturePending = false;
      if (!renderer._capturing) renderer.captureSnapshot();
    });
  }

  function watchSceneResize() {
    if (SNAPSHOT.resizeHooked || !window.ResizeObserver) return;
    var scene = getScene();
    if (!scene) return;

    SNAPSHOT.resizeHooked = true;
    var lastH = getSceneHeight();
    var lastW = scene.clientWidth;
    var selected = scene.querySelector('.home-works__tab.is-active');
    var refreshTimer;

    // A crossfade changes the height every frame. Wait for the final panel
    // and also catch equal-height switches, which ResizeObserver won't see.
    function scheduleRefresh() {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () {
        var renderer = getRenderer();
        if (!renderer || !renderer.texture) return;
        var next = scene.querySelector('.home-works__tab.is-active');
        var h = getSceneHeight();
        if (next === selected && Math.abs(h - lastH) < 80 && lastW === scene.clientWidth) return;
        if (scene.querySelector('.home-works__panels.is-crossfading') ||
            renderer._capturing || renderer._recapturePending) {
          scheduleRefresh();
          return;
        }
        selected = next;
        lastH = h;
        lastW = scene.clientWidth;
        SNAPSHOT.finalAttempts = 0;
        requestFinalCapture();
      }, 160);
    }

    new ResizeObserver(scheduleRefresh).observe(scene);
    if (selected) {
      new MutationObserver(scheduleRefresh).observe(selected.parentElement, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function lockSnapshotAfterUpload(renderer) {
    if (!renderer || renderer._uploadHooked) return;
    renderer._uploadHooked = true;
    renderer._originalCaptureSnapshot = renderer.captureSnapshot;

    var originalUpload = renderer._uploadTexture.bind(renderer);

    renderer._uploadTexture = function (srcCanvas) {
      if (!srcCanvas || !srcCanvas.width) return;
      originalUpload(srcCanvas);

      if (!renderer.texture || renderer.gl.isContextLost()) return;
      document.body.classList.add('glass-optics-ready');
      document.querySelectorAll(LENSES).forEach(function (btn) {
        var state = toneState.get(btn);
        if (state) state.lum = null;
      });
      scheduleTextToneUpdate();

      if (SNAPSHOT.phase === 'quick') {
        SNAPSHOT.phase = 'final';
        SNAPSHOT.finalAttempts = 0;
        requestFinalCapture();
        return;
      }

      whenLayoutStable(function () {
        if (shouldFinalizeCapture(renderer)) {
          renderer.render();
          freezeCapture(renderer);
          watchSceneResize();
          return;
        }
        if (!renderer._recapturePending) {
          requestFinalCapture();
        }
      }, { minStableFrames: 4, maxAttempts: 60 });
    };
  }

  function startSnapshotPipeline() {
    if (SNAPSHOT.pipelineActive) return;
    SNAPSHOT.pipelineActive = true;

    SNAPSHOT.phase = 'final';
    SNAPSHOT.finalAttempts = 0;
    requestFinalCapture();
  }

  function getButtonTone(btn) {
    var state = toneState.get(btn);
    if (state && (state.tone === 'black' || state.tone === 'white')) return state.tone;
    if (btn.classList.contains('glass-text-tone--white')) return 'white';
    return 'black';
  }

  // Increase contrast only on midtones. Keep bright and dark scenes clear.
  function applyButtonTextTone(btn, tone, lum) {
    var white = tone === 'white';
    btn.classList.toggle('glass-text-tone--white', white);
    var amount = white ? .16 + .54 * lum : .12 + .48 * (1 - lum);
    var veil = amount.toFixed(2);
    if (btn.style.getPropertyValue('--glass-veil') !== veil) {
      btn.style.setProperty('--glass-veil', veil);
    }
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

  function maybeRecaptureOnScrollMismatch() {
    var renderer = getRenderer();
    if (!renderer || !snapshotReady || SNAPSHOT.phase !== 'done') return;
    if (renderer._recapturePending || renderer._capturing) return;

    var scene = getScene();
    if (!scene) return;

    var currentH = getSceneHeight();
    var snapH = renderer._snapshotDocHeight || 0;
    if (currentH - snapH <= 80) return;

    if (recaptureScrollTimer) return;
    recaptureScrollTimer = setTimeout(function () {
      recaptureScrollTimer = null;
      SNAPSHOT.phase = 'final';
      SNAPSHOT.finalAttempts = 0;
      requestFinalCapture();
    }, 500);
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
    if (!renderer || !renderer.staticSnapshotCanvas) return;

    if (shouldFreezeTone(renderer)) return;
    document.querySelectorAll(LENSES).forEach(function (btn) {
      if (window.innerWidth <= 991 && !btn.classList.contains('liquidGL-logo')) return;
      var rawLum = sampleButtonMedianLuminance(btn, renderer);
      var currentTone = getButtonTone(btn);
      var smoothedLum = smoothToneLuminance(btn, rawLum);
      var nextTone = resolveButtonTone(smoothedLum, currentTone);
      var state = toneState.get(btn) || {};
      state.lum = rawLum;
      state.smoothedLum = smoothedLum;
      state.tone = nextTone;
      toneState.set(btn, state);
      applyButtonTextTone(btn, nextTone, smoothedLum);
    });
  }

  var toneEndTimer = 0;

  function scheduleTextToneUpdate() {
    if (toneRaf) return;
    toneRaf = requestAnimationFrame(function () {
      toneRaf = 0;
      updateTextToneFromBackground();
    });

    if (toneEndTimer) clearTimeout(toneEndTimer);
    toneEndTimer = setTimeout(function () {
      toneEndTimer = 0;
      document.querySelectorAll(LENSES).forEach(resetButtonToneSmoothing);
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

    document.querySelectorAll(LENSES).forEach(function (btn) {
      toneViewportObserver.observe(btn);
    });
  }

  function scheduleScrollSync() {
    if (scrollRaf || !getRenderer() || !getRenderer().texture) return;
    scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      var scrollY = getPageScrollY();
      var renderer = getRenderer();

      if (!shouldFreezeTone(renderer)) {
        if (lastToneScrollY >= 0 && scrollY < lastToneScrollY - 6) {
          document.querySelectorAll(LENSES).forEach(function (btn) {
            if (isViewportAnchored(btn)) resetButtonToneSmoothing(btn);
          });
        }
        if (lastToneScrollY < 0 || Math.abs(scrollY - lastToneScrollY) > 120) {
          document.querySelectorAll(LENSES).forEach(resetButtonToneSmoothing);
        }
      }
      lastToneScrollY = scrollY;
      if (renderer && renderer.texture) {
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        if (renderer.canvas.width !== Math.floor(innerWidth * dpr) ||
            renderer.canvas.height !== Math.floor(innerHeight * dpr)) {
          renderer._resizeCanvas();
        }
        renderer.render();
      }
      maybeRecaptureOnScrollMismatch();
      scheduleTextToneUpdate();
    });
  }

  function initLiquidGL() {
    if (typeof liquidGL !== 'function') {
      console.error('glass-site: liquidGL не загружен');
      return;
    }

    if (!getScene()) {
      console.error('glass-site: .glass-snapshot-scene не найден');
      return;
    }

    if (window.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)').matches) {
      return;
    }

    liquidGL({
      snapshot: '.glass-snapshot-scene',
      target: LENSES,
      onSnapshotClone: prepareCapture,
      autoRender: false,
      autoRecapture: false,
      deferSnapshot: true,
      resolution: PARAMS.resolution,
      refraction: PARAMS.refraction,
      bevelDepth: PARAMS.bevelDepth,
      bevelWidth: PARAMS.bevelWidth,
      frost: PARAMS.frost,
      magnify: PARAMS.magnify,
      centerRefraction: 0,
      lensSpread: 0,
      lensCurve: 0,
      lensConcave: false,
      bevelFlat: false,
      bevelApple: true,
      saturationBoost: PARAMS.saturationBoost,
      shadow: PARAMS.shadow,
      specular: PARAMS.specular,
      reveal: 'none',
      tilt: PARAMS.tilt,
      tiltFactor: 0
    });

    var renderer = getRenderer();
    if (!renderer || !renderer.lenses.length) return;
    renderer.canvas.setAttribute('aria-hidden', 'true');
    renderer.canvas.style.zIndex = '4'; // above main (0), below the fixed header (5)
    renderer.canvas.addEventListener('webglcontextlost', function () {
      document.body.classList.remove('glass-optics-ready');
      renderer.canvas.hidden = true;
      renderer.texture = null;
      renderer.staticSnapshotCanvas = null;
      document.querySelectorAll(LENSES).forEach(function (btn) {
        btn.classList.remove('glass-text-tone--white');
        btn.style.removeProperty('--glass-veil');
      });
    });
    lockSnapshotAfterUpload(renderer);
    initToneViewportWatch();
    startSnapshotPipeline();
  }

  function scheduleLiquidGLInit() {
    if (window.innerWidth < 768) {
      PARAMS.resolution = 1;
      PARAMS.frost = 0.35;
    }
    var run = function () {
      initLiquidGL();
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(run, { timeout: 2500 });
    } else {
      setTimeout(run, 150);
    }
  }

  function init() {
    window.addEventListener('scroll', scheduleScrollSync, { passive: true });
    window.addEventListener('resize', scheduleScrollSync, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('scroll', scheduleScrollSync, { passive: true });
      window.visualViewport.addEventListener('resize', scheduleScrollSync, { passive: true });
    }
    scheduleDeferredSpline();
    scheduleLiquidGLInit();
  }

  function boot() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  boot();
})();
