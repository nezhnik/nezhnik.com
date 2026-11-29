(() => {
  "use strict";

  const surfaces = [...document.querySelectorAll(".liquid-glass")];
  const content = document.getElementById("project-content");
  if (!surfaces.length || !content || typeof window.liquidGL !== "function" || typeof window.html2canvas !== "function") return;

  let renderer;
  let failed = false;
  let dirty = true;
  let capturing = false;
  let captureTimer = 0;
  let paintFrame = 0;
  let scrollTimer = 0;
  let clipMask = "";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function fallback() {
    failed = true;
    clearTimeout(captureTimer);
    cancelAnimationFrame(paintFrame);
    surfaces.forEach((surface) => surface.classList.remove("glass-ready", "glass-ink-light"));
    if (renderer?.canvas) renderer.canvas.style.display = "none";
  }

  // Sample the same backdrop used by the lenses, keeping labels readable on the car.
  function syncInk() {
    const snapshot = renderer?.staticSnapshotCanvas;
    if (!snapshot) return;
    const context = snapshot.getContext("2d", { willReadFrequently: true });
    const origin = renderer.snapshotTarget.getBoundingClientRect();
    try {
      for (const surface of surfaces) {
        const rect = surface.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        let luminance = 0;
        let samples = 0;
        for (const x of [.2, .5, .8]) {
          for (const y of [.25, .75]) {
            const px = Math.round((rect.left - origin.left + rect.width * x) * renderer.scaleFactor);
            const py = Math.round((rect.top - origin.top + rect.height * y) * renderer.scaleFactor);
            if (px < 0 || py < 0 || px >= snapshot.width || py >= snapshot.height) continue;
            const pixel = context.getImageData(px, py, 1, 1).data;
            const alpha = pixel[3] / 255;
            luminance += alpha * (pixel[0] * .2126 + pixel[1] * .7152 + pixel[2] * .0722) / 255 + (1 - alpha);
            samples++;
          }
        }
        if (!samples) continue;
        // Hysteresis avoids flicker while crossing a high-contrast edge.
        const threshold = surface.classList.contains("glass-ink-light") ? .52 : .36;
        surface.classList.toggle("glass-ink-light", luminance / samples < threshold);
      }
    } catch { /* If a future external image taints the snapshot, keep the readable default. */ }
  }

  function clipCanvas() {
    const paths = surfaces.map((surface) => {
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
      surfaces.forEach((surface) => surface.classList.remove("glass-ink-light"));
      return;
    }
    clipCanvas();
    renderer.render();
    syncInk();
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
      renderer._snapshotResolution = innerWidth < 768 ? 1 : 1.35;
      renderer._resizeCanvas();
      clipCanvas();
      renderer.lenses.forEach((lens) => { lens.options.frost = innerWidth < 768 ? .45 : .55; });
      const ready = await renderer.captureSnapshot();
      if (failed) return;
      if (!ready || !renderer.texture) {
        fallback();
        return;
      }
      surfaces.forEach((surface) => surface.classList.add("glass-ready"));
      renderer.canvas.style.opacity = "1";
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
    renderer._isScrolling = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { renderer._isScrolling = false; requestPaint(); }, 180);
    requestPaint();
  }

  function onResize() {
    if (!renderer || failed) return;
    renderer._resizeCanvas();
    requestPaint();
    requestCapture();
  }

  try {
    if (!window.CSS?.supports("clip-path", 'path("M0,0 H1 V1 Z")')) return;
    // Match the production site's lens physics. Rendering is event-driven here.
    window.liquidGL({
      target: ".liquid-glass",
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
    });
    renderer = window.__liquidGLRenderer__;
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

    // Observe the project only: the audio time/progress and header hover never recapture.
    new MutationObserver((records) => {
      if (records.some((record) => !record.target.closest?.("[data-liquid-ignore], .panel"))) requestCapture();
    }).observe(content, { subtree: true, childList: true, characterData: true, attributes: true });
    new ResizeObserver(requestCapture).observe(content);
    const panel = document.querySelector(".panel");
    if (panel) new MutationObserver(requestPaint).observe(panel, { attributes: true, attributeFilter: ["class"] });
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
      } else if (dirty) requestCapture();
      else requestPaint();
    });
    addEventListener("pageshow", (event) => { if (event.persisted) requestCapture(); });

    const geometry = new ResizeObserver(requestPaint);
    surfaces.forEach((surface) => {
      geometry.observe(surface);
      surface.addEventListener("transitionend", requestPaint);
      surface.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || reducedMotion.matches) return;
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty("--glass-highlight-x", `${(event.clientX - rect.left) / rect.width * 100}%`);
        surface.style.setProperty("--glass-highlight-y", `${(event.clientY - rect.top) / rect.height * 100}%`);
        requestPaint();
      }, { passive: true });
      surface.addEventListener("pointerleave", requestPaint);
    });
    document.fonts?.ready.then(requestCapture);
    requestCapture();
  } catch {
    fallback();
  }
})();
