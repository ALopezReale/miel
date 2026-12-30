// ---------- Animaciones y sonido ----------
const RM = () => (self.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (S && S.prefs.motion === false);
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rnd = (a, b) => a + Math.random() * (b - a);

// Capa de partículas a pantalla completa
const FX = {
  c: null, x: null, ps: [], raf: 0, last: 0,
  init() {
    if (this.c) return;
    this.c = document.createElement('canvas'); this.c.className = 'fx'; this.c.setAttribute('aria-hidden', 'true'); document.body.appendChild(this.c);
    this.x = this.c.getContext('2d'); this.size(); addEventListener('resize', () => this.size());
  },
  size() { const r = Math.min(2, devicePixelRatio || 1); this.c.width = innerWidth * r; this.c.height = innerHeight * r; this.x.setTransform(r, 0, 0, r, 0, 0); },
  go() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.tick(t)); } },
  tick(t) {
    const dt = Math.min(0.034, Math.max(0, (t - this.last) / 1000)); this.last = t; const x = this.x;
    x.clearRect(0, 0, innerWidth, innerHeight);
    this.ps = this.ps.filter((p) => (p.t += dt) < p.life);
    for (const p of this.ps) {
      if (p.t < 0) continue;
      const k = p.t / p.life;
      if (p.kind === 'fly') { // vuela por una curva hasta el frasco
        const e = k * k * (3 - 2 * k), i = 1 - e;
        const X = i * i * p.x + 2 * i * e * p.cx + e * e * p.tx, Y = i * i * p.y + 2 * i * e * p.cy + e * e * p.ty;
        x.globalAlpha = 1; x.fillStyle = p.c; x.shadowColor = p.c; x.shadowBlur = 12;
        x.beginPath(); x.arc(X, Y, p.r * (1 - 0.35 * k), 0, 7); x.fill(); x.shadowBlur = 0;
        if (k > 0.96 && !p.hit) { p.hit = 1; p.done && p.done(); }
        continue;
      }
      if (p.kind === 'ring') { x.globalAlpha = (1 - k) * 0.8; x.strokeStyle = p.c; x.lineWidth = 8 * (1 - k) + 1; x.beginPath(); x.arc(p.x, p.y, p.r + (p.R - p.r) * (1 - (1 - k) ** 3), 0, 7); x.stroke(); continue; }
      p.vy += p.g * dt; p.vx *= p.d; p.vy *= p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      x.globalAlpha = Math.min(1, (1 - k) * 2.2); x.fillStyle = p.c;
      if (p.kind === 'conf') { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(p.a * 1.7)); x.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); x.restore(); }
      else { x.beginPath(); x.arc(p.x, p.y, p.r * (1 - k * 0.6), 0, 7); x.fill(); }
    }
    x.globalAlpha = 1;
    this.raf = this.ps.length ? requestAnimationFrame((n) => this.tick(n)) : 0;
    if (!this.raf) x.clearRect(0, 0, innerWidth, innerHeight);
  },
  burst(x, y, cols, n = 26, pw = 1) {
    if (RM()) return; this.init();
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(90, 460) * pw; this.ps.push({ kind: i % 3 ? 'dot' : 'conf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * pw, g: 760, d: 0.985, r: rnd(2.5, 6), c: cols[i % cols.length], a: rnd(0, 6), va: rnd(-9, 9), t: 0, life: rnd(0.6, 1.5) }); }
    this.go();
  },
  ring(x, y, c, R = 220) { if (RM()) return; this.init(); this.ps.push({ kind: 'ring', x, y, r: 12, R, c, t: 0, life: 0.7 }); this.go(); },
  rain(cols, n = 110) {
    if (RM()) return; this.init();
    for (let i = 0; i < n; i++) this.ps.push({ kind: 'conf', x: rnd(0, innerWidth), y: rnd(-80, -10), vx: rnd(-40, 40), vy: rnd(60, 260), g: 190, d: 0.992, r: rnd(4, 7), c: cols[i % cols.length], a: rnd(0, 6), va: rnd(-8, 8), t: -rnd(0, 0.9), life: rnd(2.2, 3.6) });
    this.go();
  },
  fly(x, y, tx, ty, c, n, onHit) {
    if (RM()) { onHit && onHit(0); return; } this.init();
    for (let i = 0; i < n; i++) this.ps.push({ kind: 'fly', x: x + rnd(-6, 6), y: y + rnd(-6, 6), tx: tx + rnd(-6, 6), ty, cx: (x + tx) / 2 + rnd(-90, 90), cy: Math.min(y, ty) - rnd(30, 130), r: rnd(4, 7), c, t: -i * 0.045, life: rnd(0.5, 0.68), done: () => onHit && onHit(i) });
    this.go();
  },
};

// Texto flotante ("+12 XP")
function floatText(x, y, txt) {
  const e = document.createElement('div'); e.className = 'float'; e.textContent = txt; e.style.left = Math.min(innerWidth - 70, Math.max(8, x)) + 'px'; e.style.top = y + 'px';
  document.body.appendChild(e); setTimeout(() => e.remove(), 1100);
}

// Frasco de miel: líquido con olas, granos por cada día completo y explosión al llenarse
class Jar {
  constructor(cv, { level = 0, orbs = [], big = false, cap = 7 } = {}) {
    this.cap = cap;
    this.cv = cv; this.out = cv.getContext('2d'); this.buf = document.createElement('canvas'); this.x = this.buf.getContext('2d'); this.big = big; this.lv = level; this.to = level; this.n = 34;
    this.h = new Float32Array(this.n); this.v = new Float32Array(this.n);
    this.orbs = orbs.map((c, i) => this.orb(c, i)); this.drops = []; this.bub = []; this.shake = 0; this.dt = 0.016; this.lt = 0; this.lid = { y: 0, v: 0, a: 0, off: false }; this.t = 0; this.glow = 0; this.idle = 0;
    this.fit(); this.kick(2); this.go();
  }
  orb(c, i) { return { c, i, x: 0.24 + ((i * 0.31) % 0.56), p: rnd(0, 6), dy: rnd(0.02, 0.1), y: null, s: 1 }; }
  fit() { const r = Math.min(2.5, devicePixelRatio || 1), w = this.cv.clientWidth || 130, h = this.cv.clientHeight || 180; this.w = w; this.H = h; this.r = r; this.cv.width = this.buf.width = w * r; this.cv.height = this.buf.height = h * r; }
  geo() { const { w, H } = this, p = w * 0.07; return { l: p, r: w - p, t: H * 0.2, b: H - H * 0.035, nl: w * 0.24, nr: w * 0.76, nt: H * 0.115 }; }
  path(x) {
    const g = this.geo(), R = this.w * 0.2;
    x.beginPath(); x.moveTo(g.nl, g.nt); x.lineTo(g.nl, g.t - 4);
    x.quadraticCurveTo(g.l, g.t + 2, g.l, g.t + R); x.lineTo(g.l, g.b - R); x.quadraticCurveTo(g.l, g.b, g.l + R, g.b);
    x.lineTo(g.r - R, g.b); x.quadraticCurveTo(g.r, g.b, g.r, g.b - R); x.lineTo(g.r, g.t + R);
    x.quadraticCurveTo(g.r, g.t + 2, g.nr, g.t - 4); x.lineTo(g.nr, g.nt); x.closePath();
  }
  kick(k) { for (let i = 0; i < this.n; i++) this.v[i] += rnd(-k, k) * 6; }
  splash(fx, k) { const c = Math.round(fx * (this.n - 1)); for (let i = -3; i <= 3; i++) if (this.v[c + i] !== undefined) this.v[c + i] += k * (1 - Math.abs(i) / 4); this.wake(); }
  wake() { this.idle = 0; this.go(); }
  go() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame((t) => this.tick(t)); }
  stop() { this.dead = true; cancelAnimationFrame(this.raf); }
  mouth() { const r = this.cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.12]; }
  set(level) { this.to = level; this.wake(); }
  // vuelve a dejar el frasco igual al progreso guardado (al desmarcar)
  sync(level, cols) { this.drops = []; this.orbs = cols.map((c, i) => ({ ...(this.orbs[i] && !this.orbs[i].fall ? this.orbs[i] : this.orb(c, i)), c })); this.set(level); this.kick(3); }
  drop(c) { this.drops.push({ x: rnd(0.4, 0.6), y: -0.02, v: 0.3, c, r: this.w * 0.035 }); this.wake(); }
  addOrb(c) { this.orbs.push({ ...this.orb(c, this.orbs.length), y: -0.05, vy: 0.2, fall: 1, s: 1 }); this.wake(); }
  pop() { this.shake = 1; this.lid.off = true; this.lid.v = -this.H * 3.2; this.wake(); }
  tick(t) {
    // tiempo entre un cuadro y el anterior, los dos medidos con el mismo reloj; nunca negativo
    const gap = this.lt ? (t - this.lt) / 1000 : 0.016, dt = this.dt = gap > 0 ? Math.min(0.033, gap) : 0.016;
    this.lt = t; this.t += dt; this.raf = 0;
    if (!this.cv.isConnected) return;
    this.lv += (this.to - this.lv) * Math.min(1, dt * 3.2);
    const { h, v, n } = this;
    for (let i = 0; i < n; i++) { v[i] += (-h[i] * 70 - v[i] * 2.1) * dt; h[i] += v[i] * dt; }
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { if (i) v[i - 1] += (h[i] - h[i - 1]) * 0.09; if (i < n - 1) v[i + 1] += (h[i] - h[i + 1]) * 0.09; }
    this.shake = Math.max(0, this.shake - dt * 1.4); this.glow = Math.max(0, this.glow - dt * 0.8);
    if (this.lid.off) { this.lid.v += this.H * 7 * dt; this.lid.y += this.lid.v * dt; this.lid.a += dt * 9; }
    try { this.draw(); } catch (e) { if (!this.bad) { this.bad = 1; console.error(e); } }
    this.idle += dt;
    if (this.idle < (RM() ? 0.1 : 40)) this.go(); else this.lt = 0;
  }
  surf(g) { return g.b - (g.b - g.t - this.H * 0.02) * Math.min(1, Math.max(0, this.lv)); }
  // cada cuadro se arma aparte y se muestra ya terminado, de una sola vez
  draw() { this.paint(); const o = this.out; o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'copy'; o.drawImage(this.buf, 0, 0); }
  paint() {
    const x = this.x, g = this.geo(), { w, H, n, h } = this, ac = Jar.ac || (Jar.ac = cssv('--accent')), ch = Jar.ch || (Jar.ch = cssv('--chord'));
    const light = !this.dk && document.documentElement.dataset.look === 'light';
    // cada cuadro arranca de cero: si algo interrumpió el anterior, no se corre ni se ensucia el dibujo
    if (x.reset) x.reset(); else { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height); }
    x.setTransform(this.r, 0, 0, this.r, 0, 0); x.save();
    if (this.shake) x.translate(Math.sin(this.t * 70) * 7 * this.shake, Math.cos(this.t * 61) * 4 * this.shake);
    // vidrio
    this.path(x); x.fillStyle = light ? 'rgba(20,20,22,.05)' : 'rgba(255,255,255,.055)'; x.fill();
    x.save(); this.path(x); x.clip();
    const sy = this.surf(g), slow = Math.sin(this.t * 1.3) * 1.4;
    if (this.lv > 0.004) {
      const lg = x.createLinearGradient(0, sy, 0, g.b); lg.addColorStop(0, '#ffd27a'); lg.addColorStop(0.35, ch); lg.addColorStop(1, ac);
      for (const back of [1, 0]) {
        x.beginPath(); x.moveTo(0, H);
        for (let i = 0; i < n; i++) { const X = (i / (n - 1)) * w; x.lineTo(X, sy + h[back ? n - 1 - i : i] * 0.5 + Math.sin(i * 0.5 + this.t * (back ? -1.6 : 2)) * 1.5 + slow * (back ? -1 : 1) - (back ? 3 : 0)); }
        x.lineTo(w, H); x.closePath(); x.globalAlpha = back ? 0.45 : 0.95; x.fillStyle = lg; x.fill();
      }
      x.globalAlpha = 1;
      if (Math.random() < 0.05 + this.glow * 0.3 && this.bub.length < 16) this.bub.push({ x: rnd(g.l + 8, g.r - 8), y: g.b - 3, r: rnd(1, 3), v: rnd(14, 34) });
      this.bub = this.bub.filter((b) => (b.y -= b.v * this.dt) > sy + 3);
      x.fillStyle = 'rgba(255,255,255,.5)'; for (const b of this.bub) { x.beginPath(); x.arc(b.x + Math.sin(this.t * 3 + b.v) * 1.5, b.y, b.r, 0, 7); x.fill(); }
    }
    // granos: uno por día completo
    const R = w * 0.075;
    this.orbs.forEach((o, i) => {
      const X = g.l + (g.r - g.l) * o.x; let ty = Math.min(g.b - R - 2, sy + R * 0.4 + (i % 3) * R * 1.5 + Math.sin(this.t * 1.5 + o.p) * 2);
      if (this.lv < 0.02) ty = g.b - R - 1;
      if (o.fall) { o.vy += 2.4 * this.dt; o.y += o.vy * this.dt; if (o.y * H >= ty) { o.fall = 0; o.yy = ty; this.splash(o.x, 130); this.glow = 1; } }
      o.yy = o.fall ? o.y * H : (o.yy === undefined ? ty : o.yy + (ty - o.yy) * 0.12);
      const gr = x.createRadialGradient(X - R * 0.35, o.yy - R * 0.4, R * 0.1, X, o.yy, R); gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, o.c); gr.addColorStop(1, o.c);
      x.shadowColor = o.c; x.shadowBlur = 8; x.fillStyle = gr; x.beginPath(); x.arc(X, o.yy, R, 0, 7); x.fill(); x.shadowBlur = 0;
    });
    // gotas
    this.drops = this.drops.filter((d) => { d.v += 4 * this.dt; d.y += d.v * this.dt; if (d.y * H > sy || d.y > 0.95) { this.splash(d.x, 70); this.glow = Math.max(this.glow, 0.6); return false; } x.fillStyle = d.c; x.beginPath(); x.arc(d.x * w, d.y * H, d.r, 0, 7); x.fill(); return true; });
    if (this.glow) { x.globalAlpha = this.glow * 0.35; x.fillStyle = '#fff3d0'; x.fillRect(0, 0, w, H); x.globalAlpha = 1; }
    x.restore();
    // borde, brillo y marcas de los 7 días
    this.path(x); x.lineWidth = 2.5; x.strokeStyle = light ? 'rgba(20,20,22,.32)' : 'rgba(255,255,255,.38)'; x.stroke();
    x.strokeStyle = light ? 'rgba(20,20,22,.22)' : 'rgba(255,255,255,.28)'; x.lineWidth = 1.5;
    for (let i = 1; i < this.cap; i++) { const y = g.b - (g.b - g.t - H * 0.02) * (i / this.cap); x.beginPath(); x.moveTo(g.r - 2, y); x.lineTo(g.r - w * 0.09, y); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = w * 0.03; x.lineCap = 'round'; x.beginPath(); x.moveTo(g.l + w * 0.1, g.t + H * 0.13); x.lineTo(g.l + w * 0.1, g.t + H * 0.34); x.stroke();
    // tapa
    x.save(); x.translate(w / 2, g.nt - H * 0.02 + this.lid.y); x.rotate(this.lid.a); x.fillStyle = ac; x.beginPath(); x.roundRect(-w * 0.31, -H * 0.045, w * 0.62, H * 0.075, 6); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(-w * 0.31 + 4, -H * 0.033, w * 0.62 - 8, 3); x.restore();
    x.restore();
  }
}

// Sonidos generados (sin archivos)
let actx = null;
function unlockAudio() { if (!S || !S.prefs.sound) return; try { actx = actx || new (self.AudioContext || self.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} }
function note(f, at, dur = 0.22, vol = 0.12, type = 'triangle') {
  if (!actx || !S.prefs.sound) return;
  try {
    const t = actx.currentTime + at, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.03);
  } catch (e) {}
}
function boom() {
  if (!actx || !S.prefs.sound) return;
  try {
    const n = actx.sampleRate * 0.5, b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = actx.createBufferSource(), g = actx.createGain(), f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.3; s.buffer = b; s.connect(f).connect(g).connect(actx.destination); s.start();
  } catch (e) {}
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760];
const SFX = {
  check: (i) => { const f = SCALE[Math.min(i, SCALE.length - 1)]; note(f, 0, 0.25); note(f * 2, 0.04, 0.16, 0.05, 'sine'); },
  un: () => note(330, 0, 0.12, 0.07),
  day: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, 0.09 * i, 0.4, 0.13)); note(1318.5, 0.4, 0.7, 0.1); note(523.25, 0.4, 0.8, 0.08, 'sine'); },
  jar: () => { boom(); [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => note(f, 0.12 + 0.08 * i, 0.5, 0.12)); note(1046.5, 0.8, 1.1, 0.12); note(1318.5, 0.8, 1.1, 0.09); },
  lvl: () => [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => note(f, 0.07 * i, 0.35, 0.1)),
};
const buzz = (p) => { if (S.prefs.vibrate && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
