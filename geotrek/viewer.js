(() => {
  const figure = document.querySelector('figure');
  const panorama = document.querySelector('#panorama');
  const frame = panorama.querySelector('.viewfinder');
  const slider = document.querySelector('#position');
  const play = document.querySelector('#play');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let animation = null;
  let phase = 0; // 0 to 1 pans right, 1 to 2 returns to the arch.

  function show(percent) {
    figure.style.setProperty('--pan', percent + '%');
    const value = Math.round(percent);
    slider.value = value;
    const place = value < 25 ? 'Stone arch' : value > 75 ? 'Twin spires' : 'River bend';
    slider.setAttribute('aria-valuetext', place + ', ' + value + '%');
  }

  function stop() {
    cancelAnimationFrame(animation);
    animation = null;
    play.querySelector('span').textContent = 'Play path';
    play.querySelector('path').setAttribute('d', 'M6 4v16l13-8Z');
  }

  function seek(percent) {
    if (animation !== null) stop();
    const position = Math.min(100, Math.max(0, percent));
    phase = Math.acos(1 - position / 50) / Math.PI;
    show(position);
  }

  play.addEventListener('click', () => {
    if (animation !== null) return stop();
    play.querySelector('span').textContent = 'Pause';
    play.querySelector('path').setAttribute('d', 'M6 4h4v16H6ZM14 4h4v16h-4Z');
    const start = performance.now() - phase * 5000;
    function advance(now) {
      phase = Math.max(0, (now - start) / 5000);
      if (phase >= 2) return seek(0);
      // Hold three still views instead of sweeping when motion is reduced.
      const step = reducedMotion.matches ? Math.round(phase * 2) / 2 : phase;
      show(50 * (1 - Math.cos(Math.PI * step)));
      animation = requestAnimationFrame(advance);
    }
    animation = requestAnimationFrame(advance);
  });

  let offset = 0;
  function move(event) {
    const rect = panorama.getBoundingClientRect();
    // The frame center runs from 18% of the drawing to that same inset at right.
    const inset = frame.parentElement.getBoundingClientRect().width * .18;
    seek(100 * (event.clientX - offset - rect.left - inset) / (rect.width - 2 * inset));
  }
  panorama.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const box = frame.getBoundingClientRect();
    const center = box.left + box.width / 2;
    offset = frame.contains(event.target) ? event.clientX - center : 0;
    panorama.setPointerCapture(event.pointerId);
    move(event);
  });
  panorama.addEventListener('pointermove', event => {
    if (panorama.hasPointerCapture(event.pointerId)) move(event);
  });
  slider.addEventListener('input', () => seek(slider.valueAsNumber));
  document.querySelector('#reset').addEventListener('click', () => seek(0));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });

  panorama.classList.add('interactive');
  document.querySelector('.controls').hidden = false;
  document.querySelector('#hint').hidden = false;
  seek(0);
})();
