// The phone at the top leans with the mouse, or with a real phone when it is tilted. Decoration only.
(function () {
  var stage = document.querySelector('.game:first-child .shot');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var x = 0, y = 0, waiting = false, rest = null;

  function lean(toX, toY) {
    x = Math.max(-1, Math.min(1, toX));
    y = Math.max(-1, Math.min(1, toY));
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () {
      waiting = false;
      stage.style.setProperty('--x', x.toFixed(3));
      stage.style.setProperty('--y', y.toFixed(3));
    });
  }

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', function (e) {
      lean(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    }, { passive: true });
  } else {
    addEventListener('deviceorientation', function (e) {
      if (e.gamma === null) return;
      rest = rest || { gamma: e.gamma, beta: e.beta };            // however the phone is being held
      lean((e.gamma - rest.gamma) / 25, (e.beta - rest.beta) / 25);
    });
  }
})();
