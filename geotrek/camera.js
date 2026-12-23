// Orthographic view of a camera and its image plane, with +z pointing forward.
// WorldScore's two pans and the return shot have linear, frame-indexed commands.
// The other scenes have no matching pose file. Only draw qualitative sketches.
class CameraPlot {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.progress = 0;
    const resize = new ResizeObserver(() => this.draw());
    resize.observe(canvas);
  }

  select(path, label) {
    this.path = path;
    this.pan = path === 'left' || path === 'right';
    this.sign = path === 'left' ? -1 : 1;
    const title = this.pan || path === 'return' ? 'Target path' : 'Path sketch';
    document.getElementById('path-label').textContent = title;
    this.canvas.setAttribute('aria-label', title + ' — ' + label);
    this.progress = 0;
  }

  update(progress) {
    this.progress = progress;
    this.draw();
  }

  // Horizontal position on the highlighted rail controls the selected pose.
  progressAt(clientX, returning) {
    const rect = this.canvas.getBoundingClientRect();
    const x = 320 * ((clientX - rect.left) / rect.width - 0.5);
    const unit = t => Math.min(1, Math.max(0, t));
    const angle = radius => Math.asin(Math.max(-1, Math.min(1, x / radius))) * 180 / Math.PI;
    if (this.pan) return unit(0.5 + this.sign * angle(196) / 30);
    if (this.path === 'orbit') return unit(0.5 + angle(105) / 146);
    if (this.path === 'pass') return unit((x + 108) / 174);
    const depth = unit((x + 102) / 162);
    if (this.path === 'return') return (1 + (returning ? depth : -depth)) / 2;
    return depth;
  }

  draw() {
    if (!this.path || !this.canvas.clientWidth) return;
    const ctx = this.ctx;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 3);
    const width = Math.round(w * ratio), height = Math.round(h * ratio);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    ctx.setTransform(width / 320, 0, 0, height / 180, 0, 0);
    ctx.clearRect(0, 0, 320, 180);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const {path, pan, sign, progress: t} = this;
    const rad = Math.PI / 180;
    const sin = Math.sin, cos = Math.cos;
    const amber = '#ffac72', gold = '#ffdbb1';
    const lift = 0.56;
    const origin = path === 'orbit' ? 87 : 152;
    const project = (x, z, y = 0) => [160 + x, origin - lift * z - 0.83 * y];
    if (w < 235) {
      ctx.translate(0, 18);
      ctx.scale(1, 0.89);
    }

    function line(points, stroke, weight = 1, fill = null) {
      ctx.beginPath();
      points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      if (fill) {
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight * (w < 235 ? 1.45 : 1);
      ctx.stroke();
    }
    function dot([x,y], r, color) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    }

    // The middle of the pan faces up the plot. The yaw readout is relative to frame one.
    function pose(u) {
      if (pan) return [0, 0, sign * (u - 0.5) * 30 * rad];
      if (path === 'orbit') {
        const a = (u - 0.5) * 146 * rad;
        return [105 * sin(a), -105 * cos(a), -a];
      }
      if (path === 'pass') return [-108 + 174 * u, 9 + 83 * u * u, (65 - 24 * u) * rad];
      const d = path === 'return' ? Math.abs(2 * u - 1) : u;
      return [-102 + 162 * d, 14 + 82 * d, Math.atan2(162, 82)];
    }
    const grid = ctx.createRadialGradient(160, 106, 10, 160, 106, 171);
    grid.addColorStop(0, '#d9e7ed2e');
    grid.addColorStop(1, '#d9e7ed00');
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 32, 320, 148);
    ctx.clip();
    for (let i = -8; i <= 8; i++) {
      const x = i * 26;
      line([[160+x-248,180],[160+x+23,28]], grid, 0.7);
      line([[160+x+248,180],[160+x-23,28]], grid, 0.7);
    }
    ctx.restore();

    // Project all four corners in the camera's local basis. Draw the viewing
    // direction and a body at the optical center so pans don't look like dollies.
    function camera(u, active) {
      const [x,z,a] = pose(u);
      const at = (f, r = 0, y = 0) => project(x + f*sin(a) + r*cos(a), z + f*cos(a) - r*sin(a), y);
      const depth = pan ? 111 : 68;
      const dx = depth * 0.512, dy = dx * 9 / 16;
      const corners = [at(depth,-dx,dy),at(depth,dx,dy),at(depth,dx,-dy),at(depth,-dx,-dy)];
      const edge = active ? amber : '#c8dbdb56';
      const center = at(0);
      if (active) {
        const light = ctx.createLinearGradient(...center, ...at(depth));
        light.addColorStop(0, '#ffb16652');
        light.addColorStop(1, '#ff91410c');
        line([center, corners[0], corners[1]], '#0000', 0, light);
      }
      for (const pt of corners) line([center, pt], active ? '#ffb279b5' : '#c8dbdb38', 0.95);
      line(corners, edge, active ? 1.4 : 0.85, active ? '#fb914432' : '#b9dadb06');
      if (!active) return;
      ctx.setLineDash([3,3]);
      line([center, at(depth)], '#ffce9aab', 1);
      ctx.setLineDash([]);
      line([at(depth, -5), at(depth, 5)], gold, 1.3);
      line([at(depth, 0,-5), at(depth, 0,5)], gold, 1.3);
      for (const pt of corners) dot(pt, 1.65, gold);
      // Lens and body, shown from behind.
      const side = a > 0 ? -10 : 10;
      line([at(0,-5,4),at(0,5,4),at(6,4,4),at(6,-4,4)], amber, 1, '#df7841');
      line([at(-10,side,-6),at(0,side,-6),at(0,side,6),at(-10,side,6)], amber, 1, '#da7337');
      line([at(-10,-10,6),at(-10,10,6),at(0,10,6),at(0,-10,6)], gold, 1, '#ffc38d');
      line([at(-10,-10,-6),at(-10,10,-6),at(-10,10,6),at(-10,-10,6)], gold, 1, '#f68c4d');
      line([at(-10,-7,-3),at(-10,3,-3),at(-10,3,3),at(-10,-7,3)], '#723e29', .7, '#432719');
      dot(at(-10,6,2), 1.4, '#fff1cb');
    }

    const track = u => {
      const [x,z,a] = pose(u);
      return pan ? project(196 * sin(a), 196 * cos(a)) : project(x,z);
    };
    const samples = u => Array.from({length: 41}, (_,i) => track(u*i/40));
    const extent = path === 'return' ? 0.5 : 1;
    const covered = path === 'return' && t > 0.5 ? 1 - t : t;
    if (path === 'orbit') dot(project(0,0), 3, '#e4e2cc');
    for (const u of (pan ? [0,1] : [0,extent/2,extent])) camera(u, false);
    line(samples(extent), '#fbd3a683', 1.4);
    line(samples(covered), amber, 2.25);
    for (let i=0; i<=8; i++) dot(track(extent*i/8), i%4 ? 1.3 : 2.3, '#ffddbd');
    const reversing = path === 'return' && t > 0.5;
    const [x,y] = track(reversing ? 1 : extent);
    const [bx,by] = track(reversing ? 0.98 : extent - 0.02);
    const theta = Math.atan2(y-by,x-bx);
    const wing = a => [x - 7*cos(theta+a), y - 7*sin(theta+a)];
    line([wing(-0.63),[x,y],wing(0.63)], gold, 1.7);
    camera(t, true);
    if (pan) {
      dot(track(t), 7, '#ffae6644');
      dot(track(t), 3.7, amber);
      dot(track(t), 1.7, '#fff3d8');
    }
  }
}
