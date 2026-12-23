(() => {
  const viewer = document.getElementById('viewer');
  if (!viewer.showModal) return;

  const figures = [...document.querySelectorAll('figure')];
  const canvas = viewer.querySelector('.canvas');
  const image = canvas.querySelector('img');
  const zoom = document.getElementById('zoom');
  const phone = matchMedia('(max-width: 680px) and (orientation: portrait)');
  let current = 0;

  function setZoom(enlarged, x = 0.5, y = 0.5) {
    viewer.classList.toggle('zoomed', enlarged);
    zoom.title = enlarged ? 'Fit to screen' : 'Zoom in';
    zoom.setAttribute('aria-label', zoom.title);
    if (enlarged) {
      canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) * x;
      canvas.scrollTop = (canvas.scrollHeight - canvas.clientHeight) * y;
    }
  }

  function show(index) {
    current = (index + figures.length) % figures.length;
    const figure = figures[current];
    image.alt = figure.querySelector('img').alt;
    image.src = figure.querySelector('a').href;
    document.getElementById('figure-title').textContent = figure.querySelector('span').textContent;
    if (!viewer.open) viewer.showModal();
    setZoom(phone.matches, 0, 0);
  }

  figures.forEach((figure, index) => {
    const link = figure.querySelector('a');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
    });
  });

  document.getElementById('previous').onclick = () => show(current - 1);
  document.getElementById('next').onclick = () => show(current + 1);
  document.getElementById('close').onclick = () => viewer.close();
  zoom.onclick = () => setZoom(!viewer.classList.contains('zoomed'));
  image.onclick = event => {
    const rect = image.getBoundingClientRect();
    setZoom(!viewer.classList.contains('zoomed'),
      (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  };
  canvas.onclick = event => {
    if (event.target === canvas) viewer.close();
  };
  viewer.addEventListener('keydown', event => {
    if (viewer.classList.contains('zoomed')) return;
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
