(() => {
  const byId = id => document.getElementById(id);
  const player = byId('player');
  const video = byId('clip');
  const scenes = [...document.querySelectorAll('.scenes a')];
  const play = byId('play');
  const seek = byId('seek');
  const speed = byId('speed');
  const expand = byId('expand');
  const plot = new CameraPlot(byId('path-plot'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = byId('viewer');
  let count, frame, dragging = false;
  let visible = false;
  let resume = !motion.matches && !navigator.connection?.saveData;
  let pending = null;
  const number = n => String(n).padStart(3, '0');
  const clamp = n => Math.min(count - 1, Math.max(0, n));

  function label(button, text) {
    button.title = text;
    button.setAttribute('aria-label', text);
  }

  function show(index) {
    if (index === frame) return;
    frame = index;
    const t = frame / (count - 1);
    const progress = Math.round(100*t) + '%';
    let pose;
    if (plot.pan) {
      const angle = (30*t).toFixed(1);
      pose = 'Yaw ' + (frame ? (plot.sign === 1 ? '+' : '−') : '') + angle + '°';
    } else if (plot.path === 'return') {
      pose = frame === 0 ? 'Start' : t < 0.5 ? 'Pull back' : t === 0.5 ? 'Turnaround' : t < 1 ? 'Return' : 'Start pose';
    } else {
      pose = progress;
    }
    byId('pose').textContent = pose;
    byId('current').textContent = number(frame+1);
    seek.value = frame;
    seek.style.setProperty('--played', 100*t + '%');
    seek.setAttribute('aria-valuetext', 'Frame ' + (frame+1) + ' of ' + count + ', ' + pose);
    plot.update(t);
  }

  // Read presentation timestamps, including on loop and at fractional frame rates.
  function sync(time) {
    if (!video.seeking && !dragging && video.duration && pending === null) {
      show(clamp(Math.floor(time * count / video.duration + 0.001)));
    }
  }
  if (video.requestVideoFrameCallback) {
    const draw = (_, data) => {
      if (!video.paused) sync(data.mediaTime);
      video.requestVideoFrameCallback(draw);
    };
    video.requestVideoFrameCallback(draw);
  } else {
    const draw = () => {
      if (video.paused) return;
      sync(video.currentTime);
      requestAnimationFrame(draw);
    };
    video.addEventListener('playing', draw);
  }

  function seekTo(index) {
    resume = false;
    video.pause();
    show(clamp(index));
    if (video.duration) {
      // Land just inside the requested frame to avoid rounding to the prior frame.
      video.currentTime = (frame + 0.1) * video.duration / count;
    } else {
      pending = frame;
    }
  }
  video.addEventListener('loadedmetadata', () => {
    if (pending !== null) {
      const target = pending;
      pending = null;
      seekTo(target);
    }
  });
  video.addEventListener('ended', () => show(count - 1));
  seek.addEventListener('input', () => seekTo(Number(seek.value)));
  byId('backward').onclick = () => seekTo(frame-1);
  byId('forward').onclick = () => seekTo(frame+1);

  // Drag the camera illustration horizontally, or use the keyboard on the range.
  const canvas = plot.canvas;
  let returning;
  function drag(event) {
    const progress = plot.progressAt(event.clientX, returning);
    if (plot.path === 'return' && progress === 0.5) returning = true;
    seekTo(Math.round(progress * (count-1)));
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    canvas.setPointerCapture(event.pointerId);
    dragging = true;
    returning = plot.progress >= 0.5;
    drag(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (!dragging || !canvas.hasPointerCapture(event.pointerId)) return;
    drag(event);
  });
  canvas.addEventListener('lostpointercapture', () => { dragging = false; });
  canvas.title = 'Drag horizontally to move through the camera path';

  function start() {
    video.play().catch(() => { /* The play button remains available. */ });
  }
  function toggle() {
    resume = false;
    if (video.paused) start();
    else video.pause();
  }
  play.onclick = video.onclick = toggle;
  function playing() {
    play.classList.toggle('playing', !video.paused);
    label(play, video.paused ? 'Play' : 'Pause');
  }
  video.addEventListener('play', playing);
  video.addEventListener('pause', playing);
  speed.onclick = () => {
    const rates = [1, 0.5, 0.25];
    const rate = rates[(rates.indexOf(video.playbackRate) + 1) % rates.length];
    video.defaultPlaybackRate = video.playbackRate = rate;
    speed.textContent = rate + '×';
    label(speed, 'Playback speed, ' + speed.textContent);
  };
  player.addEventListener('keydown', event => {
    if (event.target === seek || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      seekTo(frame + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  // Fullscreen keeps the camera view and its video on the same timeline.
  function fullscreen() {
    const active = document.fullscreenElement === player || player.classList.contains('expanded');
    player.classList.toggle('is-full', active);
    document.documentElement.classList.toggle('player-open', active);
    label(expand, active ? 'Exit full screen' : 'Full screen');
  }
  expand.onclick = async () => {
    if (document.fullscreenElement === player) return document.exitFullscreen();
    if (!player.classList.contains('expanded') && document.fullscreenEnabled) {
      try { await player.requestFullscreen(); return; } catch {}
    }
    player.classList.toggle('expanded');
    fullscreen();
  };
  document.addEventListener('fullscreenchange', fullscreen);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && player.classList.contains('expanded')) expand.click();
  });

  function select(link) {
    pending = null;
    for (const other of scenes) other.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    const image = link.querySelector('img');
    const input = byId('source-image');
    input.src = video.poster = image.src;
    input.alt = image.alt;
    video.setAttribute('aria-label', link.dataset.description);
    const path = link.dataset.path;
    count = Number(link.dataset.frames);
    seek.max = count - 1;
    byId('total').textContent = number(count);
    const move = link.querySelector('span').textContent;
    byId('move').textContent = move;
    plot.select(path, move);
    frame = -1;
    show(0);
    if (video.src !== link.href) video.src = link.href;
    else if (video.currentTime) video.currentTime = 0;
  }
  for (const link of scenes) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(link);
      start();
    });
  }

  function update() {
    if (!visible || document.hidden || viewer.open) {
      if (!video.paused) {
        resume = !motion.matches;
        video.pause();
      }
    } else if (resume) {
      resume = false;
      start();
    }
  }
  select(scenes[0]);
  player.querySelectorAll('[hidden]').forEach(el => { el.hidden = false; });
  player.classList.add('ready');
  video.controls = false;
  video.loop = !motion.matches;
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.2;
    update();
  }, { threshold: 0.2 }).observe(video);
  viewer.addEventListener('toggle', update);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', () => {
    video.loop = !motion.matches;
    if (motion.matches) {
      resume = false;
      video.pause();
    }
  });
})();
