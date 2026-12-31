// ---------- Estado ----------
const VERSION = '1.2.0', KEY = 'miel_state', DRAFT = 'miel_draft', TOUR = 'miel_tour', SITE = 'https://alopezreale.github.io/miel/';
const ENV = /claude|anthropic/.test(location.hostname) || self.claude ? 'claude' : location.protocol === 'https:' ? 'web' : 'local';
const app = document.getElementById('app');
let S = null;
const ui = { v: 'hoy', w: null, ptab: 'lista', cal: null, ver: null, msg: 'dia', showLate: false, jar: null };
const today = () => self.__hoy || toYmd(new Date());
const blank = () => ({
  v: 1, id: uid(), created: today(), upd: 0, name: '',
  prefs: { ver: 149, theme: 'dark', accent: 'naranja', sound: true, vibrate: true, motion: true, quotes: true, wpm: 200, hour: '07:00', cc: 'AR', grp: '', auto: false },
  plans: [], cur: null, act: {}, cv: {}, books: {}, xp: 0, jar: { n: 0, o: [], full: 0, shelf: [] }, shields: 0, sh: {}, rest: {}, seen: null, best: 0, ach: {}, friends: [], tr: null, goal: '', sent: 0, msgs: {}, gap: 0, bk: 0,
});
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const hydrate = (o) => { const b = blank(); if (!o.cv && Array.isArray(o.plans)) { o.cv = {}; o.plans.forEach((p) => p.days.forEach((d) => d.u.forEach((u) => { if (u[4] === 1) cover(o.cv, u, 1); }))); } delete o.ch; return { ...b, ...o, prefs: { ...b.prefs, ...(o.prefs || {}) }, jar: { ...b.jar, ...(o.jar || {}) } }; };
// Se guarda dos veces: en localStorage (al instante) y en IndexedDB (respaldo). Al abrir se usa la más nueva.
const DB = {
  p: null,
  open() { return this.p || (this.p = new Promise((ok, no) => { try { const r = indexedDB.open('miel', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloqueada')); } catch (e) { no(e); } })); },
  async get(ms = 1200, key = KEY) { try { const d = await Promise.race([this.open(), new Promise((_, no) => setTimeout(() => no(new Error('tarda')), ms))]); return await new Promise((ok, no) => { const q = d.transaction('kv').objectStore('kv').get(key); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); } catch (e) { return null; } },
  async set(v) { try { const d = await this.open(); await new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); if (v) t.objectStore('kv').put(v, KEY); else t.objectStore('kv').delete(KEY); t.oncomplete = ok; t.onerror = () => no(t.error); }); return true; } catch (e) { return false; } },
};
let warned = false, idbT = 0, swT = 0, quiet = 0;
const isEmpty = (s) => !s.plans.length && !s.xp && !s.name && !s.goal && !s.friends.length && !Object.keys(s.act).length;
function save(force) {
  if (quiet || (!force && isEmpty(S))) return; // nunca pisar un progreso con un estado vacío
  S.upd = Date.now(); const txt = JSON.stringify(S), ok = store.set(KEY, txt);
  clearTimeout(swT); swT = setTimeout(saveSw, 900);
  clearTimeout(idbT); idbT = setTimeout(async () => { const k = await DB.set(txt); if (!ok && !k && !warned) { warned = true; toast('Este navegador no deja guardar. Exportá una copia desde Ajustes.', 5000); } }, 0);
}
// Resumen chico para que el service worker sepa qué avisar con la app cerrada
async function saveSw() {
  const p = plan(), t = today(); if (ENV !== 'web' || !p) return;
  const nx = p.days.filter((d) => !dayClosed(d) && (!p.dated || d.d >= t)).slice(0, 21).map((d) => [d.d, dayLabel(d)]);
  const st = planStats(p, t); try { const d = await DB.open(); d.transaction('kv', 'readwrite').objectStore('kv').put(JSON.stringify({ hour: S.prefs.hour, on: !!S.prefs.push, dated: p.dated, wd: p.wd || p.cfg.days, last: lastAct(), late: st.late, next: nx, done: st.done, streak: streak(), saved: t }), 'sw'); } catch (e) {}
}
const plan = () => S.plans.find((p) => p.id === S.cur) || S.plans[0] || null;

// ---------- Utilidades ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (a, seed) => a[(seed === undefined ? Math.floor(Math.random() * a.length) : ((seed % a.length) + a.length) % a.length)];
const num = (n, d = 0) => n.toLocaleString('es-AR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pct = (x) => { const v = x * 100; return (v > 0 && v < 10 ? num(Math.max(0.1, Math.floor(v * 10) / 10), 1) : num(Math.floor(v + 1e-9))) + '%'; };
const mins = (w) => Math.max(1, Math.round(w / S.prefs.wpm));
const fmtMin = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`);
const D_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], D_S = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], D_1 = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], LMV = [1, 2, 3, 4, 5, 6, 0];
const M_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fLong = (y) => { const d = fromYmd(y); return cap(`${D_L[d.getDay()]} ${d.getDate()} de ${M_L[d.getMonth()]}`); };
const fShort = (y, yr) => { const d = fromYmd(y); return `${d.getDate()} ${M_L[d.getMonth()].slice(0, 3)}${yr ? ' ' + d.getFullYear() : ''}`; };
const fDay = (y) => { const d = fromYmd(y); return `${D_S[d.getDay()]} ${d.getDate()} ${M_L[d.getMonth()].slice(0, 3)}`; };
const plural = (n, a, b) => `${num(n)} ${n === 1 ? a : b || a + 's'}`;
const gcol = (u) => GENRES[GENRE_OF[CB[u[1]]]].c;

const I = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 3-5.5 6.5-5.500s6.5 1.9 6.5 5.500M16 4.800a3.5 3.5 0 010 6.500M18 14.800c2.2.700 3.5 2.5 3.5 5.2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.5 12h3M18.5 12h3M5.3 5.300l2.1 2.100M16.6 16.600l2.1 2.100M5.3 18.700l2.1-2.100M16.6 7.400l2.1-2.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 18l-6-6 6-6"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>', check: '<path d="M20 6L9 17l-5-5"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', down: '<path d="M6 9l6 6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', upload: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>', more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', share: '<path d="M4 12v8h16v-8M12 3v13M7 8l5-5 5 5"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>', print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 118.2 18.800z"/><path d="M9 9.200c0 3 2.8 5.8 5.8 5.800l.900-1.6-2-1-.900.800c-.900-.400-1.6-1.1-2-2l.800-.900-1-2z"/>', book: '<path d="M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zM4 19V5"/>', skip: '<path d="M5 4l10 8-10 8zM19 5v14"/>', wave: '<path d="M2 9c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5-1M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5-1"/>',
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)"/><rect x="19" y="11" width="26" height="7" rx="3" fill="#fff"/><path d="M21 22h22c5 3 6.5 6.5 6.5 11v11a9 9 0 01-9 9h-17a9 9 0 01-9-9V33c0-4.5 1.5-8 6.5-11z" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><path d="M19 38c4-3 8 3 13 0s9-1 13 0v6a4.5 4.5 0 01-4.5 4.500h-17A4.5 4.5 0 0119 44z" fill="#fff"/></svg>';

function toast(t, ms = 2600) { document.querySelectorAll('.toast').forEach((e) => e.remove()); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), ms); }
function popup(e, t, s) { let b = document.querySelector('.pops'); if (!b) { b = document.createElement('div'); b.className = 'pops'; b.setAttribute('role', 'status'); document.body.appendChild(b); } const d = document.createElement('div'); d.className = 'popi'; d.innerHTML = `<span class="e">${e}</span><span><b>${esc(t)}</b><small>${esc(s || '')}</small></span>`; b.appendChild(d); setTimeout(() => d.remove(), 3600); }

// ---------- Hojas ----------
function sheet(title, html, o = {}) {
  closeSheet(true);
  const w = document.createElement('div'); w.className = 'sheet-wrap'; w.innerHTML = `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grab"></div><div class="sheet-h"><h2>${esc(title)}</h2><button class="ibtn sm" data-a="closeSheet" aria-label="Cerrar">${ic('x')}</button></div><div class="sheet-c">${html}</div></div>`;
  w._close = o.onClose; w._re = o.re; document.body.appendChild(w); void w.offsetWidth; w.classList.add('open'); document.body.style.overflow = 'hidden';
  return w.querySelector('.sheet-c');
}
function closeSheet(now) { const w = document.querySelector('.sheet-wrap:not(.bye)'); if (!w) return; w.classList.remove('open'); w.classList.add('bye'); if (!document.querySelector('.cel')) document.body.style.overflow = ''; if (w._close) w._close(); if (now === true) w.remove(); else setTimeout(() => w.remove(), 230); }
function reSheet() { const w = document.querySelector('.sheet-wrap:not(.bye)'); if (w && w._re) w.querySelector('.sheet-c').innerHTML = w._re(); }
function ask(title, text, okT = 'Sí', danger) { return new Promise((res) => { let v = false; const c = sheet(title, `<p class="muted" style="margin-top:4px">${text}</p><div class="row2" style="margin-top:14px"><button class="btn" data-a="closeSheet">Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'}" id="askok">${esc(okT)}</button></div>`, { onClose: () => setTimeout(() => res(v)) }); c.querySelector('#askok').onclick = () => { v = true; closeSheet(); }; }); }

// ---------- Aspecto ----------
function applyLook() {
  const a = ACCENTS.find((x) => x.id === S.prefs.accent) || ACCENTS[0], r = document.documentElement;
  r.dataset.look = S.prefs.theme; r.style.setProperty('--accent', a.c); r.style.setProperty('--c2', a.c2); r.classList.toggle('calm', S.prefs.motion === false);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = S.prefs.theme === 'light' ? '#ffffff' : '#0e0e10';
  Jar.ac = Jar.ch = null;
}

// ---------- Progreso, racha y niveles ----------
const levelOf = (xp) => { let l = 1; while (xpForLevel(l + 1) <= xp) l++; return l; };
const titleOf = (l) => TITLES.filter((t) => t[0] <= l).pop()[1];
// Cobertura exacta: S.cv[capítulo] = { '' : veces entero, '1-21' : veces ese tramo }. Se suma y se resta sin redondeos.
function cover(cv, u, k) { for (const p of partsOf(u)) { const g = p[1], t = p[2] ? `${p[2]}-${p[3]}` : '', o = cv[g] || (cv[g] = {}); o[t] = (o[t] || 0) + k; if (o[t] <= 0) delete o[t]; if (!Object.keys(o).length) delete cv[g]; } }
function chFrac(g) {
  const o = S.cv[g]; if (!o) return 0; if (o['']) return 1;
  let n = 0, z = 0; Object.keys(o).map((t) => t.split('-').map(Number)).sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (b > z) { n += b - Math.max(a, z + 1) + 1; z = b; } });
  return Math.min(1, n / CV[g]);
}
const bibleW = () => { let w = 0; for (const g in S.cv) w += chFrac(+g) * CW[g]; return w; };
const chapCount = () => { let n = 0; for (const g in S.cv) for (const t in S.cv[g]) { const [a, b] = t.split('-').map(Number); n += S.cv[g][t] * (t ? (b - a + 1) / CV[g] : 1); } return n; };
const biblePct = () => { const x = bibleW() / TOTAL_W; return x > 0.999999 ? 1 : x; };
const bookPct = (b) => { let w = 0, t = 0; for (let g = OFF[b]; g < OFF[b + 1]; g++) { w += chFrac(g) * CW[g]; t += CW[g]; } return w / t; };
const bookDone = (b) => { for (let g = OFF[b]; g < OFF[b + 1]; g++) if (chFrac(g) < 0.9999) return false; return true; };
const lastDate = (p) => p.days.reduce((a, d) => (d.d > a ? d.d : a), '');
const isReadDay = (p, d) => !!p && (p.dated ? d >= p.days[0].d && d <= lastDate(p) : true) && (p.wd || p.cfg.days).includes(dow(d));
function streak() {
  let d = today(), n = 0, first = true, guard = 0; const a = S.act, p = plan();
  while (guard++ < 5000) {
    if (a[d] && a[d].n > 0) n++;
    else if (first) { /* hoy todavía no cuenta en contra */ } else if (S.rest[d] || S.sh[d]) { /* descanso o comodín */ } else break;
    first = false; d = addDays(d, -1);
    if (d < S.created && !a[d]) break;
  }
  return n;
}
// Al abrir en un día nuevo: marca descansos y usa comodines para cuidar la racha
function rollover() {
  const t = today(), p = plan(); let used = 0;
  if (S.seen && S.seen < t) {
    const miss = [];
    for (let d = S.seen, i = 0; d < t && i < 1500; d = addDays(d, 1), i++) {
      if (S.act[d] && S.act[d].n > 0) continue;
      if (!isReadDay(p, d)) S.rest[d] = 1; else miss.push(d);
    }
    if (miss.length && miss.length <= S.shields) { const y = streakAt(miss[0]); if (y > 0) { miss.forEach((d) => { S.sh[d] = 1; }); S.shields -= miss.length; used = miss.length; } }
  }
  S.seen = t; save(); return used;
}
function streakAt(before) { let n = 0, d = addDays(before, -1), g = 0; while (g++ < 5000) { if (S.act[d] && S.act[d].n > 0) n++; else if (!(S.rest[d] || S.sh[d])) break; d = addDays(d, -1); } return n; }
const lastAct = () => Object.keys(S.act).filter((d) => S.act[d].n > 0).sort().pop() || null;
// La semana de cada uno: el frasco se llena con los días de lectura que eligió en su plan (3, 5, 7…)
const jarCap = (p = plan()) => Math.min(7, Math.max(1, p ? (p.wd || p.cfg.days).length : 7));
const jarXp = (cap) => Math.round((cap * 100) / 35) * 5;
const jarLevel = (p) => { let f = 0; const i = p ? currentIdx(p, today()) : -1; if (i >= 0 && !p.days[i].b) { const d = p.days[i], w = dayW(d); f = w ? (w - pendW(d)) / w : 0; } return Math.min(1, (S.jar.n + f) / jarCap(p)); };

function grant(id, out) { if (S.ach[id]) return; S.ach[id] = Date.now(); S.xp += 50; out.push(ACHIEVEMENTS.find((a) => a.id === id)); }
function checkAch(out) {
  const st = streak(); S.best = Math.max(S.best || 0, st);
  const wk = jarCap(); for (const [n, need] of [[3, 3], [7, wk], [14, wk * 2], [30, Math.round((wk * 30) / 7)], [100, 100], [365, wk * 52]]) if (st >= need) grant('r' + n, out);
  for (const n of [1, 4, 12, 52]) if (S.jar.full >= n) grant('f' + n, out);
  const nb = Object.keys(S.books).length; for (const n of [1, 10, 33]) if (nb >= n) grant('lib' + n, out);
  const all = (bs) => bs.every((b) => S.books[b]);
  if (all(rng(0, 4))) grant('pent', out); if (all(rng(39, 42))) grant('evan', out); if (S.books[18]) grant('salm', out); if (all(NTB)) grant('nt', out); if (all(ATB)) grant('at', out);
  const b = biblePct(); for (const n of [10, 25, 50]) if (b * 100 >= n) grant('b' + n, out); if (nb === 66) grant('b100', out);
  if (S.friends.length) grant('amigo', out); if (S.sent >= 10) grant('avisa10', out);
  const l = levelOf(S.xp); for (const n of [5, 10, 20]) if (l >= n) grant('n' + n, out);
}

// ----- Marcar y desmarcar -----
// Todo lo ganado HOY se puede deshacer exacto: S.base guarda premios como estaban al empezar el día y, al desmarcar,
// se vuelve a ese punto y se rehacen (en orden) solo las lecturas que siguen marcadas.
const AW = ['xp', 'jar', 'shields', 'ach', 'books', 'best', 'gap'];
function takeBase() {
  S.base = { d: today(), t: Date.now() }; for (const k of AW) S.base[k] = JSON.parse(JSON.stringify(S[k] ?? 0));
  S.base.fin = Object.fromEntries(S.plans.map((p) => [p.id, p.fin || null]));
  S.plans.forEach((p) => p.days.forEach((d) => { if (d.b) d.b = 1; d.u.forEach((u) => { if (u.length > 6) u.length = 6; }); }));
}
const ensureBase = () => { if (!S.base || S.base.d !== today()) takeBase(); };
const extAch = (ids) => { ensureBase(); const out = []; ids.forEach((id) => { if (!S.ach[id]) { S.base.ach[id] = Date.now(); S.base.xp += 50; } }); checkAch(out); return out; }; // logros que no dependen de leer (amigos, avisos)

// Marca una lectura y devuelve todo lo que pasó
function mark(p, di, k, at) {
  const d = p.days[di], u = d.u[k], w = uW(u), t = today(), r = { xp: 0, ach: [], books: [], unit: u };
  const L0 = levelOf(S.xp), wasLate = planStats(p, t).late;
  r.pct0 = planStats(p, t).pct; r.bib0 = biblePct();
  u.length = 4; u.push(1, dayNo(t), at);
  const a = S.act[t] || (S.act[t] = { n: 0, w: 0, x: 0, d: 0 }), nc = Math.max(1, new Set(partsOf(u).map((q) => q[1])).size); a.n++; a.w += w; a.c = (a.c || 0) + nc;
  cover(S.cv, u, 1);
  r.xp = xpOf(u); r.count = a.n;
  if (S.gap >= 4) { r.back = S.gap; S.gap = 0; r.xp += 50; grant('volver', r.ach); }
  for (const b of new Set(partsOf(u).map((q) => CB[q[1]]))) if (!S.books[b] && bookDone(b)) { S.books[b] = Date.now(); r.books.push(b); r.xp += 25; }
  grant('primera', r.ach);
  if (dayDone(d)) {
    d.f = dayNo(t);
    if (!d.b) {
      d.b = 2; r.day = true; const st = streak(); r.bonus = 20 + Math.min(20, st); r.xp += r.bonus; a.d++;
      S.jar.n++; S.jar.o.push(gcol(d.u[(di + S.jar.full) % d.u.length])); r.jarFrom = S.jar.n - 1; r.orb = S.jar.o[S.jar.o.length - 1]; r.orbs = S.jar.o.slice(0, -1);
      r.cap = jarCap(p);
      if (S.jar.n >= r.cap) { r.full = true; r.jx = jarXp(r.cap); r.xp += r.jx; S.jar.full++; S.jar.shelf.push({ d: t, c: S.jar.o.slice(), x: r.jx }); if (S.jar.shelf.length > 120) S.jar.shelf.shift(); S.jar.n = 0; S.jar.o = []; if (S.shields < 3) { S.shields++; r.shield = true; } }
      grant('dia1', r.ach); const h = new Date(at).getHours(); if (h < 7 && h >= 3) grant('temprano', r.ach); if (h >= 22) grant('noche', r.ach);
    }
  }
  const s2 = planStats(p, t);
  if (wasLate && !s2.late) { r.caught = true; r.xp += 50; grant('aldia', r.ach); ui.showLate = false; }
  if (s2.done && !p.fin) { p.fin = t; r.plan = true; r.xp += 200; grant('plan', r.ach); }
  if ((a.c || 0) >= 10) grant('maraton', r.ach);
  S.xp += r.xp; checkAch(r.ach); r.pct1 = s2.pct; r.bib1 = biblePct();
  const L1 = levelOf(S.xp); if (L1 > L0) { r.level = L1; r.unlock = ACCENTS.filter((q) => q.lvl > L0 && q.lvl <= L1); }
  return r;
}
const xpOf = (u) => Math.max(2, Math.round(uW(u) / 100));
function clearUnit(d, u) { // saca la lectura de la actividad y de la cobertura
  const w = uW(u), dt = u[5] ? fromDayNo(u[5]) : today(), a = S.act[dt];
  if (a) { a.n = Math.max(0, a.n - 1); a.w = Math.max(0, a.w - w); a.c = Math.max(0, (a.c || 0) - Math.max(1, new Set(partsOf(u).map((q) => q[1])).size)); if (!a.n) delete S.act[dt]; }
  cover(S.cv, u, -1); u.length = 4; u.push(0); if (!dayDone(d)) delete d.f;
}
function unmark(p, di, k) {
  ensureBase(); const u = p.days[di].u[k], d0 = p.days[di]; if (u[4] !== 1) { u.length = 4; u.push(0); save(); return; }
  const was = u.length > 6, T = [];
  S.plans.forEach((q) => q.days.forEach((d, i) => d.u.forEach((x, j) => { if (x[4] === 1 && x.length > 6 && x !== u) T.push([x[6], q, i, j]); })));
  T.sort((a, b) => a[0] - b[0]);
  quiet = 1;
  try {
    T.forEach(([, q, i, j]) => clearUnit(q.days[i], q.days[i].u[j]));
    const wasDone = dayDone(d0), prev = d0.b; clearUnit(d0, u);
    S.plans.forEach((q) => q.days.forEach((d) => { if (d.b === 2) delete d.b; }));
    for (const x of AW) S[x] = JSON.parse(JSON.stringify(S.base[x]));
    S.plans.forEach((q) => { q.fin = S.base.fin[q.id] || null; });
    if (S.act[today()]) S.act[today()].d = 0;
    if (!was) { // era de otro día: se descuenta de lo ya consolidado
      S.xp = Math.max(0, S.xp - xpOf(u));
      if (wasDone && prev === 1) {
        delete d0.b; S.xp = Math.max(0, S.xp - 20);
        if (S.jar.n > 0) { S.jar.n--; S.jar.o.pop(); }
        else if (S.jar.full > 0) { S.jar.full--; const s = S.jar.shelf.pop(); S.jar.o = s ? s.c.slice(0, -1) : []; S.jar.n = S.jar.o.length; S.xp = Math.max(0, S.xp - (s && s.x || 100)); S.shields = Math.max(0, S.shields - 1); }
      }
      for (const b in S.books) if (!bookDone(+b)) { delete S.books[b]; S.xp = Math.max(0, S.xp - 25); }
      if (p.fin && !planStats(p, today()).done) { p.fin = null; S.xp = Math.max(0, S.xp - 200); }
      dropAch(); const t0 = S.base.t; for (const x of AW) S.base[x] = JSON.parse(JSON.stringify(S[x])); S.base.t = t0; S.base.fin[p.id] = p.fin || null;
    }
    T.forEach(([at, q, i, j]) => mark(q, i, j, at));
    checkAch([]);
  } finally { quiet = 0; }
  save();
}
// Logros de avance que dejaron de cumplirse
function dropAch() {
  const nb = Object.keys(S.books).length, b = biblePct() * 100, all = (bs) => bs.every((x) => S.books[x]);
  const T = { f1: S.jar.full >= 1, f4: S.jar.full >= 4, f12: S.jar.full >= 12, f52: S.jar.full >= 52, lib1: nb >= 1, lib10: nb >= 10, lib33: nb >= 33, pent: all(rng(0, 4)), evan: all(rng(39, 42)), salm: S.books[18], nt: all(NTB), at: all(ATB), b10: b >= 10, b25: b >= 25, b50: b >= 50, b100: nb === 66, plan: S.plans.some((q) => q.fin), primera: S.plans.some((q) => q.days.some((d) => d.u.some((u) => u[4] === 1))) || !!nb, dia1: S.jar.n || S.jar.full };
  for (const id in T) if (S.ach[id] && !T[id]) { delete S.ach[id]; S.xp = Math.max(0, S.xp - 50); }
}
function setUnit(p, di, k, on) {
  if (on === (p.days[di].u[k][4] === 1)) return { xp: 0, ach: [], books: [], unit: p.days[di].u[k] };
  if (!on) { const x0 = S.xp, l0 = levelOf(x0); unmark(p, di, k); return { off: true, lost: x0 - S.xp, down: levelOf(S.xp) < l0, unit: p.days[di].u[k] }; }
  ensureBase(); let at = Date.now(); if (S.lastT && at <= S.lastT) at = S.lastT + 1; S.lastT = at;
  const r = mark(p, di, k, at); save(); return r;
}

// ---------- Copias y códigos ----------
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const ub64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function pack(kind, obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (self.CompressionStream) { const r = new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))); return `MIEL1${kind}z${b64(new Uint8Array(await r.arrayBuffer()))}`; }
  return `MIEL1${kind}j${b64(raw)}`;
}
async function unpack(txt) {
  txt = String(txt || '').trim();
  if (txt.startsWith('{')) { const o = JSON.parse(txt); return { kind: 'B', obj: o.miel || o.mana || o }; }
  const m = txt.replace(/\s+/g, '').match(/(?:MIEL|MANA)1([BP])([zj])([\w-]+)/); if (!m) throw new Error('no');
  let u = ub64(m[3]);
  if (m[2] === 'z') { const r = new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))); u = new Uint8Array(await r.arrayBuffer()); }
  return { kind: m[1], obj: JSON.parse(new TextDecoder().decode(u)) };
}
const validState = (o) => o && Array.isArray(o.plans) && o.prefs && typeof o.xp === 'number' && o.plans.every((p) => p.cfg && Array.isArray(p.days) && p.days.length && Array.isArray(p.tracks) && p.days.every((d) => /^\d{4}-\d\d-\d\d$/.test(d.d) && Array.isArray(d.u) && d.u.every((u) => Array.isArray(u) && u[1] >= 0 && u[1] < NCH)));
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function copyText(t, okMsg = 'Copiado') {
  try { await navigator.clipboard.writeText(t); toast(okMsg); return true; } catch (e) {}
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); toast(ok ? okMsg : 'No se pudo copiar: mantené apretado el texto y copialo'); return ok;
}

// ---------- WhatsApp ----------
function waNumber(raw, cc) {
  let s = String(raw || '').trim(); const plus = s.startsWith('+') || s.startsWith('00'); s = s.replace(/\D/g, '').replace(/^00/, '');
  if (!s) return '';
  const code = (COUNTRIES.find((c) => c[0] === cc) || ['', '', ''])[2];
  let n = s;
  if (plus || cc === 'XX') n = s; else { n = s.replace(/^0+/, ''); if (code && n.startsWith(code) && n.length > 10) n = n.slice(code.length); n = code + n; }
  if (n.startsWith('54')) { // Argentina: 54 9 + área + número, sin 0 ni 15
    let r = n.slice(2).replace(/^9(?=\d{10,})/, '').replace(/^0/, '');
    if (r.length === 12) { const m = r.match(/^(11|[23]\d{2}|[23]\d{3})15(\d{6,8})$/); if (m && (m[1] + m[2]).length === 10) r = m[1] + m[2]; }
    n = '549' + r;
  }
  if (n.startsWith('521') && n.length === 13) n = '52' + n.slice(3);
  return n;
}
const waUrl = (num_, txt) => `https://wa.me/${num_ || ''}?text=${encodeURIComponent(txt)}`;
const lastDay = (p) => { let bi = -1, bf = -1; p.days.forEach((d, i) => { if (dayDone(d) && (d.f || 0) >= bf) { bf = d.f || 0; bi = i; } }); return bi; };
// Link con miniatura: cada día del plan de Ernesto y cada porcentaje tienen su propia página con imagen
function progUrl(p, i, st) {
  const q = new URLSearchParams(); q.set('d', i + 1); const r = streak(); if (r) q.set('r', r); if (S.name) q.set('n', S.name.split(' ')[0].slice(0, 20));
  return `${SITE}${p.cfg.mode === 'fijo' ? 'e/' + (i + 1) : 'v/' + Math.min(100, Math.floor(st.pct * 100 + 1e-9))}/#${q}`;
}
function msgVars(p, friend) {
  const st = planStats(p, today()); let i = lastDay(p); if (i < 0) i = Math.max(0, currentIdx(p, today())); const d = p.days[i] || p.days[0];
  return { amigo: friend ? friend.n.split(' ')[0] : '', dia: String(i + 1), lectura: dayLabel(d), pct_plan: pct(st.pct), pct_biblia: pct(biblePct()), racha: plural(streak(), 'día'), plan: p.name, objetivo: S.goal || '', progreso: progUrl(p, i, st), app: SITE, nombre: S.name || '' };
}
// Al compartir nunca va el link a la app de la Biblia: si alguien lo tenía en su mensaje propio, se saca al vuelo
const noYv = (t) => t.split('\n').filter((l) => { if (!l.includes('{link}')) return true; const r = l.replace(/\{link\}/g, ''); return r.includes('{') || r.replace(/[^\p{L}\d]/gu, '').length > 22; }).join('\n').replace(/[ \t]*\{link\}/g, '').replace(/\n+$/, '');
const tplText = (id) => noYv(S.msgs[id] || MSG.find((m) => m.id === id).t);
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)).replace(/Hola ,/g, 'Hola,').replace(/[ \t]+\n/g, '\n').trim();
function message(p, id, fr) {
  const i = lastDay(p);
  if (i < 0 && !S.msgs[id]) return fill(`Hola {amigo}, arranco un plan de lectura de la Biblia: {plan}. ${S.goal ? ' Mi objetivo: {objetivo}.' : ''} ¿Me ayudás a ser constante? 🙌`, msgVars(p, fr));
  let t = tplText(id); if (i >= 0 && p.days[i].f !== dayNo(today())) t = t.replace(/Hoy (leí|completé)/g, (m, v) => cap(v)); // si no leyó hoy, no dice "hoy"
  return fill(t, msgVars(p, fr));
}

// ---------- Turnos de amigos ----------
// Uno por día y en orden: el primero al que le avisás hoy cuenta como el de hoy; mañana le toca al siguiente.
function lastTurn() { if (S.tr) return S.tr; const f = S.friends.reduce((a, x) => (x.last && (!a || x.last > a.last) ? x : a), null); return f ? { id: f.id, i: S.friends.indexOf(f), d: f.last } : null; }
function nextFriend() { const n = S.friends.length, t = lastTurn(); if (!n) return null; if (!t) return S.friends[0]; const i = S.friends.findIndex((f) => f.id === t.id); return S.friends[(i >= 0 ? i + 1 : t.i || 0) % n]; }
const toldToday = () => { const t = lastTurn(); return !!t && t.d === today(); };
function told(f) { const t = today(); if (!toldToday()) S.tr = { id: f.id, i: S.friends.indexOf(f), d: t }; f.last = t; }

// ---------- Calendario y recordatorios ----------
const BYD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function gcalUrl(p) {
  const t = today(), h = S.prefs.hour.replace(':', '') + '00', wd = p.wd || p.cfg.days; let s = p.dated && p.days[0].d > t ? p.days[0].d : t; while (!wd.includes(dow(s))) s = addDays(s, 1);
  const e = new Date(`${s}T${S.prefs.hour}:00`); e.setMinutes(e.getMinutes() + 15); const f = (y) => y.replace(/-/g, '');
  const until = p.dated ? `;UNTIL=${f(p.days[p.days.length - 1].d)}T235959Z` : '';
  const q = new URLSearchParams({ action: 'TEMPLATE', text: '📖 Mi lectura de hoy', details: `🍯 ${p.name}${p.cfg.mode === 'fijo' ? ' · ' + EDA.autor : ''}\n\n👉 Abrí tu lectura de hoy en Miel:\n${SITE}\n\nLeé y marcala para seguir tu racha.${p.cfg.mode === 'fijo' ? `\n\nCanal del plan: ${EDA.canal}` : ''}`, location: SITE, dates: `${f(s)}T${h}/${f(toYmd(e))}T${p2(e.getHours())}${p2(e.getMinutes())}00`, recur: `RRULE:FREQ=WEEKLY;BYDAY=${wd.map((d) => BYD[d]).join(',')}${until}`, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  return `https://calendar.google.com/calendar/render?${q}`;
}
function icsText(p) {
  const f = (y) => y.replace(/-/g, ''), h = S.prefs.hour.replace(':', '') + '00', E = (s) => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const fold = (l) => { const o = []; let c = '', n = 0; for (const x of l) { const z = new TextEncoder().encode(x).length; if (n + z > 73) { o.push(c); c = ' '; n = 1; } c += x; n += z; } o.push(c); return o.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Miel//Plan de lectura//ES', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${E(p.name)}`], st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  p.days.forEach((d, i) => { if (dayClosed(d)) return; L.push('BEGIN:VEVENT', `UID:${p.id}-${i}@miel`, `DTSTAMP:${st}`, `DTSTART:${f(d.d)}T${h}`, `DURATION:PT${Math.max(10, mins(dayW(d)))}M`, `SUMMARY:${E(`📖 Día ${i + 1}: ${dayLabel(d)}`)}`, `DESCRIPTION:${E((isFix(d.u[0]) ? d.u.map((u) => uName(u)) : labels(d.u)).join('\n') + `\n\n🍯 Marcala en Miel: ${SITE}`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${E('Tu lectura de hoy: ' + dayLabel(d))}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'); });
  L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
}
const csvText = (p) => '\ufeff' + [['Día', 'Fecha', 'Lectura', 'Minutos', 'Leído'], ...p.days.map((d, i) => [i + 1, p.dated ? d.d : '', dayLabel(d), mins(dayW(d)), dayDone(d) ? 'sí' : ''])].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\r\n');

// ---------- Imagen para compartir (1080×1080) ----------
function wrapT(x, t, w, max) { const out = []; let c = ''; for (const s of t.split(/[ \n]+/)) { const n = c ? c + ' ' + s : s; if (x.measureText(n).width <= w || !c) c = n; else { out.push(c); c = s; } } if (c) out.push(c); if (out.length > max) { out.length = max; let l = out[max - 1]; while (x.measureText(l + '…').width > w) l = l.slice(0, -1); out[max - 1] = l + '…'; } return out; }
const FF = (w, s) => `${w} ${s}px Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
const honey = (x, y0, y1, a) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a.c); g.addColorStop(0.55, a.c2); g.addColorStop(1, '#ffd27a'); return g; };
// Miel que chorrea desde el borde de arriba. L = [[posición 0-1, ancho, largo], …]
function drips(x, W, h, L, a) {
  const mx = Math.max(...L.map((d) => d[2])); x.fillStyle = honey(x, 0, h + mx, a); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, h);
  L.slice().sort((p, q) => q[0] - p[0]).forEach(([p, w, l]) => { const cx = p * W, r = w / 2; x.quadraticCurveTo(cx + r * 2.2, h, cx + r, h + r * 1.1); x.lineTo(cx + r * 0.82, h + l - r); x.arc(cx, h + l - r, r, 0.35, Math.PI - 0.35); x.lineTo(cx - r, h + r * 1.1); x.quadraticCurveTo(cx - r * 1.2, h, cx - r * 2.6, h); });
  x.lineTo(0, h); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.45)'; L.forEach(([p, w, l]) => { x.beginPath(); x.ellipse(p * W - w * 0.2, h + l - w * 0.75, w * 0.09, w * 0.24, 0.1, 0, 7); x.fill(); });
}
function combs(x, W, H, s, cells, a) { // celdas de panal apenas marcadas
  x.lineWidth = s * 0.045; for (const [q, r, f] of cells) { const cx = W + (q * 1.5) * s, cy = (r + (q % 2 ? 0.5 : 0)) * s * 1.732; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(cx + s * 0.93 * Math.cos(i * Math.PI / 3), cy + s * 0.93 * Math.sin(i * Math.PI / 3)); x.closePath(); x.globalAlpha = f ? 0.2 : 0.13; if (f) { x.fillStyle = a.c2; x.fill(); } x.strokeStyle = a.c2; x.globalAlpha = 0.22; x.stroke(); } x.globalAlpha = 1;
}
function logoAt(x, X, Y, s, a) { x.save(); x.translate(X, Y); x.scale(s / 64, s / 64); x.fillStyle = a.c; x.beginPath(); x.roundRect(0, 0, 64, 64, 16); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(19, 11, 26, 7, 3); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 4.5; x.stroke(new Path2D('M21 22h22c5 3 6.5 6.5 6.5 11v11a9 9 0 01-9 9h-17a9 9 0 01-9-9V33c0-4.5 1.5-8 6.5-11z')); x.fill(new Path2D('M19 38c4-3 8 3 13 0s9-1 13 0v6a4.5 4.5 0 01-4.5 4.5h-17A4.5 4.5 0 0119 44z')); x.restore(); }
function jarAt(x, X, Y, w, level, orbs) { const h = w * 1.42, jc = document.createElement('canvas'); Object.defineProperty(jc, 'clientWidth', { value: w }); Object.defineProperty(jc, 'clientHeight', { value: h }); const j = new Jar(jc, { level, orbs }); j.stop(); j.dk = 1; j.lv = level; j.t = 2.2; for (let i = 0; i < j.n; i++) j.h[i] = Math.sin(i * 0.42) * w * 0.012; for (let i = 0; i < 40; i++) j.draw(); x.drawImage(jc, X, Y, w, h); return h; }
function glow(x, X, Y, r, col, al) { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, col + al); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); }
const accNow = () => ACCENTS.find((q) => q.id === S.prefs.accent) || ACCENTS[0];
function fitT(x, t, w, max, fs, min, wt = 800) { let L; do { x.font = FF(wt, fs); L = wrapT(x, t, w, 99); fs -= 4; } while ((L.length > max || L.some((l) => x.measureText(l).width > w)) && fs > min); if (L.length > max) L = wrapT(x, t, w, max); return { L, fs: fs + 4 }; }
function barAt(x, X, y, W, lb, v, col, s = 1) { x.textAlign = 'left'; x.fillStyle = '#c9c9cf'; x.font = FF(600, 34 * s); x.fillText(lb, X, y); x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = FF(800, 44 * s); x.fillText(pct(v), X + W, y); x.textAlign = 'left'; const h = 26 * s; x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(X, y + 20 * s, W, h, h / 2); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect(X, y + 20 * s, Math.max(h, W * Math.min(1, v)), h, h / 2); x.fill(); }

// Vertical 1080×1920: estado de WhatsApp o historia de Instagram
function storyImage(o) {
  const W = 1080, H = 1920, P = 90, a = accNow(), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#0e0e10'; x.fillRect(0, 0, W, H); glow(x, W / 2, 800, 900, a.c, '77'); glow(x, W / 2, 0, 900, a.c, '55');
  combs(x, W, H, 74, [[0, 4], [-1, 3, 1], [-1, 4], [0, 5, 1], [-2, 4], [0, 3]], a); x.save(); x.translate(0, 0); combs(x, 0, H, 74, [[0, 8], [1, 8, 1], [1, 7], [0, 9], [0, 7, 1], [2, 8]], a); x.restore();
  drips(x, W, 54, [[0.09, 58, 210], [0.2, 40, 96], [0.36, 50, 128], [0.61, 42, 84], [0.76, 62, 178], [0.9, 48, 300]], a);
  x.textAlign = 'center'; x.fillStyle = a.c2; x.font = FF(700, 46); x.fillText(o.top || '', W / 2, 350);
  const T = fitT(x, o.title, W - P * 2, 2, o.title.length < 8 ? 190 : 128, 70); x.fillStyle = '#fff'; let y = 350 + T.fs * 0.98; x.font = FF(800, T.fs); T.L.forEach((l) => { x.fillText(l, W / 2, y); y += T.fs * 1.02; });
  const jw = T.L.length > 1 ? 380 : 430, jy = y - T.fs * 0.55; glow(x, W / 2, jy + jw * 0.85, jw * 1.05, '#f2c94c', '40'); const jh = jarAt(x, (W - jw) / 2, jy, jw, o.level, o.orbs);
  if (o.emoji) { x.font = `150px sans-serif`; x.fillText(o.emoji, W / 2 + jw * 0.52, jy + jh * 0.98); }
  y = jy + jh + 74; const B = fitT(x, o.sub, W - P * 2, 3, 50, 34, 700); x.fillStyle = '#fff'; x.font = FF(700, B.fs); B.L.forEach((l) => { x.fillText(l, W / 2, y); y += B.fs * 1.28; });
  const by = Math.max(y + 34, 1450); barAt(x, P, by, W - P * 2, 'De mi plan', o.plan, a.c2); barAt(x, P, by + 112, W - P * 2, 'De toda la Biblia', o.bible, '#f2c94c');
  x.textAlign = 'center'; const s = `🔥 ${plural(o.streak, 'día')} de racha`; x.font = FF(800, 42); const sw = x.measureText(s).width + 64; x.fillStyle = a.c + '55'; x.beginPath(); x.roundRect((W - sw) / 2, by + 190, sw, 82, 41); x.fill(); x.fillStyle = '#fff'; x.fillText(s, W / 2, by + 245);
  x.font = FF(700, 34); const f = 'alopezreale.github.io/miel', fw = x.measureText(f).width + 76, fy = H - 104; logoAt(x, (W - fw) / 2, fy - 41, 58, a); x.textAlign = 'left'; x.fillStyle = '#d9d9de'; x.fillText(f, (W - fw) / 2 + 76, fy); x.textAlign = 'center';
  if (o.by) { x.font = FF(500, 28); x.fillStyle = '#a9a9b1'; x.fillText(o.by, W / 2, H - 38); }
  return cv;
}
// Cuadrada 1080×1080: chats y grupos
function shareImage(o) {
  const W = 1080, P = 84, a = accNow(), cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d');
  x.fillStyle = '#0e0e10'; x.fillRect(0, 0, W, W); glow(x, W * 0.85, 250, 1000, a.c, '88'); combs(x, W, W, 62, [[0, 4], [-1, 4, 1], [0, 5], [-1, 5], [0, 6, 1]], a);
  drips(x, W, 30, [[0.52, 34, 74], [0.62, 44, 128], [0.93, 48, 150]], a);
  logoAt(x, P, 76, 66, a); x.fillStyle = '#c9c9cf'; x.font = FF(700, 29); x.fillText('Miel', P + 86, 119);
  const jw = 290; jarAt(x, W - P - jw + 24, 196, jw, o.level, o.orbs); if (o.emoji) { x.font = '104px sans-serif'; x.fillText(o.emoji, W - P - jw - 36, 590); }
  const tw = W - P * 2 - jw - 6; x.fillStyle = a.c2; x.font = FF(700, 38); x.fillText(o.top || '', P, 248);
  const T = fitT(x, o.title, tw, 3, 136, 54); x.fillStyle = '#fff'; x.font = FF(800, T.fs); let y = 254 + T.fs * 0.95; T.L.forEach((l) => { x.fillText(l, P, y); y += T.fs * 1.02; });
  const B = fitT(x, o.sub, tw, Math.max(2, Math.floor((640 - y + T.fs * 1.02 - 72) / 50) + 1), 40, 30, 600); x.fillStyle = '#ececef'; x.font = FF(600, B.fs); y += 72 - T.fs * 1.02; B.L.forEach((l) => { x.fillText(l, P, y); y += B.fs * 1.28; });
  barAt(x, P, 706, W - P * 2, 'De mi plan', o.plan, a.c2, 0.95); barAt(x, P, 812, W - P * 2, 'De toda la Biblia', o.bible, '#f2c94c', 0.95);
  x.font = FF(800, 38); const s = `🔥 ${plural(o.streak, 'día')} de racha`, sw = x.measureText(s).width + 56; x.fillStyle = a.c + '55'; x.beginPath(); x.roundRect(P, 912, sw, 74, 37); x.fill(); x.fillStyle = '#fff'; x.fillText(s, P + 28, 962);
  x.textAlign = 'right'; x.fillStyle = '#c9c9cf'; x.font = FF(600, 28); x.fillText('alopezreale.github.io/miel', W - P, o.by ? 944 : 960); if (o.by) { x.font = FF(500, 24); x.fillStyle = '#a9a9b1'; x.fillText(o.by, W - P, 980); }
  return cv;
}
