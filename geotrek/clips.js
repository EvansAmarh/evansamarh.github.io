(() => {
  const player = document.getElementById('clip');
  const scenes = document.querySelectorAll('.scenes a');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.getElementById('viewer');
  let inView = false;
  let resume = !motion.matches && !navigator.connection?.saveData;
  player.loop = !motion.matches;

  function play() {
    // Native controls remain available when a browser blocks autoplay.
    player.play().catch(() => {});
  }

  for (const scene of scenes) {
    scene.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (player.src !== scene.href) {
        for (const item of scenes) item.removeAttribute('aria-current');
        scene.setAttribute('aria-current', 'true');
        player.poster = scene.querySelector('img').src;
        player.setAttribute('aria-label', scene.dataset.description);
        player.src = scene.href;
      } else {
        player.currentTime = 0;
      }
      play();
    });
  }

  // Only resume playback that was interrupted by scrolling or opening a figure.
  function update() {
    if (!inView || document.hidden || viewer.open) {
      if (!player.paused) {
        resume = !motion.matches;
        player.pause();
      }
    } else if (resume) {
      resume = false;
      play();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.2;
    update();
  }, { threshold: 0.2 });
  observer.observe(player);
  viewer.addEventListener('toggle', update);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', () => {
    player.loop = !motion.matches;
    if (motion.matches) {
      resume = false;
      player.pause();
    }
  });
})();
