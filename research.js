const root = document.documentElement;
const theme = document.querySelector('.theme');
const surface = document.querySelector('.surface');
const links = [...document.querySelectorAll('.nav-link')];
const projects = document.getElementById('projects');
const dark = () => root.dataset.theme === 'dark';

function syncTheme() {
  const label = dark() ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', label);
  theme.title = label;
  document.querySelector('meta[name="theme-color"]').content = dark() ? '#0e1220' : '#f7f9fe';
  drawSurface();
}
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = dark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  syncTheme();
});

function trackSection() {
  const end = Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight - 1;
  const atProjects = window.scrollY > 1 && (end || projects.getBoundingClientRect().top < 160);
  const active = atProjects || (location.hash === '#projects' && root.scrollHeight <= window.innerHeight) ? 1 : 0;
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', trackSection, {passive:true});
window.addEventListener('resize', trackSection);
window.addEventListener('hashchange', trackSection);
trackSection();

// Each example uses the garment, original frames and output frames from one paper figure.
const samples = {
  floral: {item:'Green floral dress', before:'cream dress', after:'green dress with white flowers', figure:8},
  stripes: {item:'Striped skirt', before:'dark pleated skirt', after:'vertically striped skirt', figure:8},
  leopard: {item:'Leopard print dress', before:'gold dress', after:'leopard print dress', figure:7}
};
const dialog = document.getElementById('examples');
const openResults = document.querySelector('.results');
const choices = [...dialog.querySelectorAll('[data-example]')];
function showExample(key) {
  const sample = samples[key];
  const images = [
    ['garment', sample.item], ['input', 'Four frames with the original ' + sample.before],
    ['result', 'The same four poses wearing the ' + sample.after]
  ];
  dialog.querySelectorAll('figure img').forEach((img, i) => {
    img.alt = images[i][1];
    img.src = 'assets/textailor/' + key + '-' + images[i][0] + '.jpg';
  });
  choices.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.example === key)));
  const source = dialog.querySelector('.credit a');
  source.textContent = 'TexTailor, Figure ' + sample.figure;
  source.hash = 'A1.F' + sample.figure;
}
if (typeof dialog.showModal === 'function') {
  openResults.hidden = false;
  openResults.addEventListener('click', () => {
    showExample(choices.find(el => el.getAttribute('aria-pressed') === 'true').dataset.example);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  choices.forEach(el => el.addEventListener('click', () => showExample(el.dataset.example)));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}

// A static point surface, drawn only on resize and palette changes.
function drawSurface() {
  const ctx = surface.getContext('2d');
  if (!ctx) return;
  const {width, height} = surface.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  surface.width = Math.round(width * scale);
  surface.height = Math.round(height * scale);
  ctx.scale(surface.width / 500, surface.height / 304);

  const night = dark();
  const gradient = ctx.createLinearGradient(50, 245, 435, 50);
  const colors = night ? ['#7f81ff','#9f94ff','#619dff','#63e2ff'] : ['#6333ee','#5847eb','#2d77fb','#3cbfea'];
  colors.forEach((c,i) => gradient.addColorStop(i/3,c));
  const glow = ctx.createRadialGradient(273,152,6,273,152,150);
  glow.addColorStop(0, night ? '#3745aa28' : '#c7cfff55');
  glow.addColorStop(1,'#989bff00');

  const cols = width < 400 ? 92 : 108;
  const rows = width < 400 ? 58 : 68;
  const peak = (x,z,a,b,sx,sz) => Math.exp(-(((x-a)/sx)**2+((z-b)/sz)**2));
  function point(x,z) {
    const h = 126*peak(x,z,.57,.32,.176,.225)
            + 72*peak(x,z,.29,.61,.185,.205)
            + 55*peak(x,z,.84,.55,.16,.205)
            + 17*Math.sin(8*x+5*z+.6)*Math.sin(4*z+3*x-.4)
            + 8*Math.sin(8.5*z-6*x);
    return [25+346*x+109*z, 185-87*x+112*z-h, h];
  }
  // Recede from the rear corner toward the front, masking hidden points.
  const lines = [];
  for (let j=0; j<=rows; j++) {
    const row = [];
    for (let i=0; i<=cols; i++) row.push(point(i/cols, j/rows));
    lines.push(row);
  }
  ctx.lineWidth = .58;
  for (let j=0; j<=rows; j++) {
    const row = lines[j];
    const z = j/rows;
    ctx.beginPath();
    for (const [x,y] of row) ctx.lineTo(x,y);
    ctx.lineTo(row[cols][0],320);
    ctx.lineTo(row[0][0],320);
    ctx.closePath();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = .75;
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    if (j%3 === 0 || j===rows) {
      ctx.beginPath();
      for (const [x,y] of row) ctx.lineTo(x,y);
      ctx.strokeStyle=gradient;
      ctx.globalAlpha=.32;
      ctx.stroke();
    }
    ctx.fillStyle = gradient;
    for (let i=0; i<=cols; i++) {
      const [x,y,h] = row[i];
      const t = i / cols;
      const amp = Math.min(1, Math.max(0, h/105));
      const edge = Math.min(1,Math.min(z,1-z,t,1-t)*9+.18);
      if (i%6 === 0 && j>0) {
        ctx.beginPath();
        ctx.moveTo(lines[j-1][i][0],lines[j-1][i][1]);
        ctx.lineTo(x,y);
        ctx.strokeStyle=gradient;
        ctx.globalAlpha=.31*edge;
        ctx.stroke();
      }
      ctx.globalAlpha = (.7+.28*amp)*edge;
      ctx.beginPath();
      ctx.arc(x,y,.8+.44*amp+.19*z,0,2*Math.PI);
      ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='destination-over';
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,500,304);
}
syncTheme();
if ('ResizeObserver' in window) new ResizeObserver(drawSurface).observe(surface);
else window.addEventListener('resize', drawSurface);
