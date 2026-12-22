/* One second before each loop, then 300 ms of black and 500 ms fades in video time. */
(function () {
  'use strict';

  function init() {
    const video = document.querySelector('.home-hero__video');
    if (!video) return;
    const poster = document.querySelector('.home-hero__poster');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const useVideoFrames = typeof video.requestVideoFrameCallback === 'function' &&
      typeof video.cancelVideoFrameCallback === 'function';
    const HOLD = .3, FADE = .5, DELAY = 1000, LOAD_TIMEOUT = 2500;
    let inView = false, away = false, active = false, stalled = false;
    let phase = 'loading', attempt = 0, frame = null, timer = null;
    let remaining = DELAY, deadline = 0;

    // Own autoplay so the browser cannot start a second cycle during the hold.
    video.autoplay = false;
    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.playbackRate = .9;
    if (!video.paused) video.pause();

    function opacity(value) {
      const next = String(Math.round(value * 10000) / 10000);
      if (video.style.opacity !== next) video.style.opacity = next;
    }
    opacity(0);

    function showPoster() {
      opacity(0);
      if (poster) poster.style.visibility = 'visible';
    }

    function stopFrames() {
      if (frame === null) return;
      if (useVideoFrames) video.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
      frame = null;
    }

    function draw(time) {
      if (!active || phase !== 'playing' || video.paused || video.ended) return;
      const duration = video.duration;
      const untilEnd = Number.isFinite(duration) && duration > 0 ? duration - time : Infinity;
      opacity(Math.max(0, Math.min(1, (time - HOLD) / FADE, untilEnd / FADE)));
      if (frame !== null) return;
      // timeupdate wakes the fade-out. No polling in the middle of the video.
      if (time >= HOLD + FADE && untilEnd > FADE + .4) return;
      frame = useVideoFrames ? video.requestVideoFrameCallback(onFrame) : requestAnimationFrame(onFrame);
    }

    function onFrame(now, metadata) {
      frame = null;
      draw(metadata ? metadata.mediaTime : video.currentTime);
    }

    function clearTimer() {
      window.clearTimeout(timer);
      timer = null;
    }

    function suspend() {
      ++attempt;
      clearTimer();
      stopFrames();
      if (!video.paused) video.pause();
    }

    function failed(permanent) {
      phase = permanent ? 'error' : 'blocked';
      suspend();
      showPoster();
    }

    function onStall() {
      // Some mobile browsers leave play() pending instead of rejecting it.
      stalled = true;
      showPoster();
    }

    function play() {
      phase = 'playing';
      stalled = false;
      const id = ++attempt;
      clearTimer();
      timer = window.setTimeout(onStall, LOAD_TIMEOUT);
      // A late rejection from a suspended play() must not stop a newer attempt.
      function rejected() {
        if (id === attempt) failed(Boolean(video.error));
      }
      try {
        const promise = video.play();
        if (promise) promise.catch(rejected);
      } catch (e) {
        rejected();
      }
    }

    function schedule() {
      clearTimer();
      phase = 'delay';
      opacity(0);
      if (!active) return;
      deadline = performance.now() + remaining;
      timer = window.setTimeout(function () {
        if (video.currentTime > 0) video.currentTime = 0;
        play();
      }, remaining);
    }

    function ready() {
      if (phase === 'loading') schedule();
    }

    function sync() {
      const next = inView && !document.hidden && !away && !reduced.matches;
      if (reduced.matches) showPoster();
      if (active === next) return;
      active = next;
      if (!active) {
        if (phase === 'delay') remaining = Math.max(0, deadline - performance.now());
        suspend();
      } else if (phase === 'playing' || phase === 'blocked') {
        play();
      } else if (phase === 'delay' || (phase === 'loading' && video.readyState >= 1)) {
        schedule();
      } else if (phase === 'loading') {
        // iOS may wait for play() before dispatching its readiness events.
        timer = window.setTimeout(function () { showPoster(); ready(); }, LOAD_TIMEOUT);
      }
    }

    video.addEventListener('loadedmetadata', ready);
    video.addEventListener('canplay', ready);
    video.addEventListener('playing', function () {
      if (!active || phase !== 'playing' || video.paused) return;
      clearTimer();
      stalled = false;
      if (poster) poster.style.visibility = 'hidden';
      draw(video.currentTime);
    });
    video.addEventListener('timeupdate', function () {
      if (timer === null && frame === null) draw(video.currentTime);
    });
    video.addEventListener('waiting', function () {
      if (!active || phase !== 'playing' || video.paused) return;
      stopFrames();
      if (timer === null) timer = window.setTimeout(onStall, LOAD_TIMEOUT);
    });
    video.addEventListener('pause', function () {
      if (!video.paused) return;
      stopFrames();
      if (active && phase === 'playing' && !video.ended) failed(false);
    });
    video.addEventListener('ended', function () {
      if (phase !== 'playing') return;
      stopFrames();
      remaining = DELAY;
      schedule();
    });
    // With a nested <source>, the error may be dispatched on that source only.
    video.addEventListener('error', function () { failed(true); }, true);
    if (video.error) failed(true);
    // A nested source can fail before the deferred script registers its listener.
    else if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) showPoster();

    function retry() {
      if (active && (phase === 'blocked' || (phase === 'playing' && stalled))) play();
    }
    for (const type of ['touchend', 'click', 'keydown']) {
      document.addEventListener(type, retry, { capture: true, passive: true });
    }

    function checkViewport() {
      const r = video.getBoundingClientRect();
      inView = r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
      sync();
    }
    let observer;
    try {
      observer = new IntersectionObserver(function (entries) {
        const last = entries[entries.length - 1];
        inView = last.isIntersecting && last.intersectionRatio > 0;
        sync();
      }, { threshold: .0001 });
      observer.observe(video);
    } catch (error) {
      if (observer) observer.disconnect();
      window.addEventListener('scroll', checkViewport, { passive: true });
      window.addEventListener('resize', checkViewport);
    }
    document.addEventListener('visibilitychange', checkViewport);
    window.addEventListener('pagehide', function () { away = true; sync(); });
    window.addEventListener('pageshow', function () { away = false; checkViewport(); });
    if (reduced.addEventListener) reduced.addEventListener('change', sync);
    else reduced.addListener(sync);
    checkViewport();
    if (poster) {
      poster.style.animation = 'none';
      if (!poster.style.visibility) poster.style.visibility = 'hidden';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
