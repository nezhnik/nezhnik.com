/* One short spring per interaction. No layout reads or frames while at rest. */
(function () {
  'use strict';

  var buttons = document.querySelectorAll('a.liquidGL, .header .w-button, .header .link-block');
  if (!buttons.length) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var active = new Set();
  var frame = 0;
  var lastTime = 0;

  function wake(control) {
    active.add(control);
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(time) {
    var dt = lastTime ? Math.min((time - lastTime) / 1000, .04) : 1 / 60;
    lastTime = time;
    var renderer = window.__liquidGLRenderer__;
    var repaint = false;

    active.forEach(function (c) {
      // Pointer, lift and compression settle together, including on an interrupted press.
      var moving = false;
      var steps = Math.max(1, Math.ceil(dt * 120));
      var h = dt / steps;
      c.value.forEach(function (value, i) {
        var velocity = c.velocity[i];
        var target = c.target[i];
        for (var n = 0; n < steps; n++) {
          velocity += ((target - value) * 650 - velocity * 32) * h;
          value += velocity * h;
        }
        if (Math.abs(value - target) < .001 && Math.abs(velocity) < .02) {
          value = target;
          velocity = 0;
        } else {
          moving = true;
        }
        c.value[i] = value;
        c.velocity[i] = velocity;
      });

      var x = c.value[0], y = c.value[1], lift = c.value[2], press = c.value[3];
      var style = c.el.style;
      if (x || y || lift || press) {
        var scale = 1 + .038 * lift - .067 * press;
        style.transform = 'translate3d(' + (x * 3).toFixed(2) + 'px,' +
          (y * 2 - lift).toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
        style.setProperty('--glass-x', (24 + lift * 26 + x * 42).toFixed(1) + '%');
        style.setProperty('--glass-y', (-22 + lift * 30 + y * 31).toFixed(1) + '%');
      } else {
        style.removeProperty('transform');
        style.removeProperty('--glass-x');
        style.removeProperty('--glass-y');
      }
      var lens = renderer && renderer.lenses.find(function (l) { return l.el === c.el; });
      if (lens) {
        lens.lightX = x;
        lens.lightY = y;
        repaint = true;
      }
      if (!moving) active.delete(c);
    });
    if (repaint && renderer.texture) renderer.render();
    frame = active.size ? requestAnimationFrame(tick) : 0;
    if (!frame) lastTime = 0;
  }

  buttons.forEach(function (el) {
    var c = { el: el, value: [0, 0, 0, 0], velocity: [0, 0, 0, 0], target: [0, 0, 0, 0] };
    var rect;
    el.classList.add('glass-motion');

    function follow(event) {
      if (reduced.matches || event.isPrimary === false) return;
      if (event.pointerType === 'touch' && event.type !== 'pointerdown') return;
      if (!rect) rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      c.target[0] = Math.max(-1, Math.min(1, (event.clientX - rect.left) * 2 / rect.width - 1));
      c.target[1] = Math.max(-1, Math.min(1, (event.clientY - rect.top) * 2 / rect.height - 1));
      c.target[2] = 1;
      c.target[3] = event.buttons & 1 ? 1 : 0;
      wake(c);
    }

    function reset() {
      rect = null;
      if (!active.has(c) && !c.target.some(Boolean)) return;
      c.target.fill(0);
      if (reduced.matches) {
        c.velocity.fill(0);
        c.value.fill(0);
      }
      wake(c);
    }

    el.addEventListener('pointerenter', follow);
    el.addEventListener('pointermove', follow);
    el.addEventListener('pointerdown', follow);
    el.addEventListener('pointerup', function (event) {
      if (event.pointerType === 'touch') reset();
      else follow(event);
    });
    el.addEventListener('pointerleave', reset);
    el.addEventListener('pointercancel', reset);
    el.addEventListener('keydown', function (event) {
      if (!reduced.matches && event.key === 'Enter' && !event.repeat) {
        c.target[3] = 1;
        wake(c);
      }
    });
    el.addEventListener('keyup', reset);
    el.addEventListener('blur', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('scroll', reset, { passive: true });
    window.addEventListener('resize', reset, { passive: true });
    if (reduced.addEventListener) reduced.addEventListener('change', reset);
  });
})();
