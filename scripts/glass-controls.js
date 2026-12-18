/* A centred lens. Only its light follows the pointer. */
(function () {
  'use strict';

  const targets = [
    'a.liquidGL', '.header .w-button', '.header .link-block', '.home-works__tab',
    '.btn-primary', '.btn-secondary', '.btn-primary-modal', '.btn-secondary-modal',
    '.leaderboard-tab', 'button.category-chip', '.copy-all-button', '.clear-symbols-button'
  ].join(',');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controls = new Map();
  const moving = new Set();
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  let frame = 0;
  let previous = null;

  // Closed-form spring. A reversal keeps the current velocity at any frame rate.
  function spring(frequency, damping) {
    const decay = frequency * damping;
    const wave = Math.sqrt(frequency * frequency - decay * decay);
    return {
      value: 0, speed: 0,
      step(target, dt) {
        const d = this.value - target;
        if (!d && !this.speed) return false;
        const exp = Math.exp(-decay * dt);
        const cos = Math.cos(wave * dt);
        const sin = Math.sin(wave * dt) / wave;
        this.value = target + exp * (d * cos + (this.speed + decay * d) * sin);
        this.speed = exp * (this.speed * cos - (decay * this.speed + frequency * frequency * d) * sin);
        if (Math.abs(this.value - target) > .001 || Math.abs(this.speed) > .02) return true;
        this.value = target;
        this.speed = 0;
        return false;
      }
    };
  }

  function wake(c) {
    moving.add(c);
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function begin(el) {
    if (controls.has(el)) return controls.get(el);
    const rect = el.getBoundingClientRect();
    const tab = el.classList.contains('home-works__tab');
    const pill = el.classList.contains('liquidGL');
    const c = {
      el, rect, pill, round: Math.abs(rect.width - rect.height) < 1,
      gain: tab ? .023 : (pill || el.closest('.header') ? .04 : .022),
      width: spring(18, .42), height: spring(24, .42), press: spring(32, .68),
      lightX: spring(26, .85), lightY: spring(26, .85),
      x: 0, y: 0, hover: false, down: false, holdUntil: 0
    };
    el.classList.add('glass-motion');
    controls.set(el, c);
    return c;
  }

  function point(c, event) {
    const r = c.rect;
    c.x = clamp(2 * (event.clientX - r.left) / Math.max(1, r.width) - 1, -1, 1);
    c.y = clamp(2 * (event.clientY - r.top) / Math.max(1, r.height) - 1, -1, 1);
    wake(c);
  }

  function release(c) {
    c.down = c.hover = false;
    c.holdUntil = 0;
    wake(c);
  }

  function paint(c, live, renderer) {
    const style = c.el.style;
    const depth = live ? c.width.value : 0;
    const x = live ? c.lightX.value : 0;
    const y = live ? c.lightY.value : 0;
    if (live) {
      // The short axis responds first. Both settle at the same scale.
      const sx = 1 + c.gain * (depth - .74 * c.press.value);
      const sy = c.round ? sx : sx + c.gain * 1.45 * (c.height.value - depth);
      style.transform = 'scale(' + sx.toFixed(5) + ', ' + sy.toFixed(5) + ')';
      style.setProperty('--glass-depth', depth.toFixed(4));
      style.setProperty('--glass-x', (24 + 26 * depth + 42 * x).toFixed(2) + '%');
      style.setProperty('--glass-y', (-22 + 30 * depth + 31 * y).toFixed(2) + '%');
      if (c.pill) {
        // Match the round WebGL end caps and keep text proportions constant.
        style.setProperty('--glass-radius-x', (999 * sy / sx).toFixed(3) + 'px');
        style.setProperty('--glass-label-y', (sx / sy).toFixed(5));
      }
    } else {
      for (const prop of ['transform', '--glass-depth', '--glass-x', '--glass-y',
        '--glass-radius-x', '--glass-label-y']) style.removeProperty(prop);
    }

    const lens = renderer && renderer.lenses.find(l => l.el === c.el);
    if (!lens) return false;
    lens.lightX = x;
    lens.lightY = y;
    lens.swell = depth;
    return true;
  }

  function tick(now) {
    const dt = previous === null ? 1 / 60 : clamp((now - previous) / 1000, 0, .05);
    const renderer = window.__liquidGLRenderer__;
    let repaint = false;
    for (const c of moving) {
      const cancel = reduced.matches || !c.el.isConnected || c.el.disabled;
      const holding = now < c.holdUntil;
      const raised = c.hover || c.down || holding;
      let changing = holding;
      if (!cancel) {
        changing = c.width.step(+raised, dt) || changing;
        changing = c.height.step(+raised, dt) || changing;
        changing = c.press.step(+(c.hover && c.down), dt) || changing;
        changing = c.lightX.step(raised ? c.x : 0, dt) || changing;
        changing = c.lightY.step(raised ? c.y : 0, dt) || changing;
      }
      const live = !cancel && (raised || changing);
      repaint = paint(c, live, renderer) || repaint;
      if (!live) controls.delete(c.el);
      if (cancel || !changing) moving.delete(c);
    }
    // Read geometry only after all of this frame's style writes.
    if (repaint && renderer.texture) renderer.render();
    previous = moving.size ? now : null;
    frame = moving.size ? requestAnimationFrame(tick) : 0;
  }

  // Delegate events so controls created by the game and symbol filters work too.
  function pointer(event) {
    if (reduced.matches || event.isPrimary === false) return;
    const mouse = event.pointerType === 'mouse';
    if (!mouse && (event.type === 'pointerover' || event.type === 'pointerout')) return;
    const el = event.target.closest && event.target.closest(targets);
    if (!el || el.disabled) return;
    const c = controls.get(el);
    switch (event.type) {
      case 'pointerover':
        if (el.contains(event.relatedTarget)) return;
        const hovered = begin(el);
        hovered.hover = true;
        point(hovered, event);
        break;
      case 'pointerdown':
        if (event.button !== 0) return;
        const pressed = begin(el);
        pressed.down = true;
        pressed.hover = mouse;
        pressed.originX = event.clientX;
        pressed.originY = event.clientY;
        // Even down + up between two frames should give one visible pulse.
        pressed.holdUntil = mouse ? 0 : performance.now() + 105;
        point(pressed, event);
        break;
      case 'pointermove':
        if (mouse) {
          // A fixed header can remain under the cursor after scrolling.
          if (!c && event.buttons) return;
          const current = c || begin(el);
          if (!current.hover && c) current.rect = el.getBoundingClientRect();
          current.hover = true;
          point(current, event);
        } else if (c && c.down && Math.hypot(event.clientX - c.originX, event.clientY - c.originY) > 10) {
          release(c);
        }
        break;
      case 'pointerup':
        if (!c) return;
        c.down = false;
        wake(c);
        break;
      case 'pointerout':
        if (el.contains(event.relatedTarget)) return;
        if (c) release(c);
        break;
      case 'pointercancel':
        if (c) release(c);
        break;
    }
  }

  for (const type of ['pointerover', 'pointerout', 'pointermove', 'pointerdown', 'pointerup', 'pointercancel']) {
    document.addEventListener(type, pointer, { passive: true, capture: true });
  }
  document.addEventListener('keydown', event => {
    if (reduced.matches || event.repeat || !event.target.matches || !event.target.matches(targets)) return;
    if (event.key !== 'Enter' && !(event.key === ' ' && event.target.tagName === 'BUTTON')) return;
    const c = begin(event.target);
    c.holdUntil = performance.now() + 105;
    wake(c);
  });

  function reset() { controls.forEach(release); }
  window.addEventListener('scroll', reset, { passive: true });
  window.addEventListener('resize', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  if (reduced.addEventListener) reduced.addEventListener('change', reset);
})();
