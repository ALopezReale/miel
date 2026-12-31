// ---------- Motor de planes ----------
// Unidad de lectura: [pista, capítulo global, versículo desde, versículo hasta, estado, día en que se leyó]
//   versículos en 0 = capítulo entero · estado: 0 pendiente, 1 leído, 2 salteado
const OFF = []; { let o = 0; for (const w of WV.W) { OFF.push(o); o += w.length; } OFF.push(o); }
const NCH = OFF[66];
const CB = new Array(NCH), CC = new Array(NCH), CW = new Array(NCH), CV = new Array(NCH);
WV.W.forEach((w, b) => w.forEach((x, c) => { const g = OFF[b] + c; CB[g] = b; CC[g] = c + 1; CW[g] = x; CV[g] = WV.V[b][c]; }));
const TOTAL_W = CW.reduce((a, b) => a + b, 0);
const BIDX = Object.fromEntries(BOOKS.map((b, i) => [b[0], i]));
const chapsOf = (b) => rng(OFF[b], OFF[b + 1] - 1);
const CRONO_CH = CRONO.split(' ').flatMap((s) => { const [b, r] = s.split(':'); const [a, z] = r.split('-').map(Number); return rng(OFF[BIDX[b]] + a - 1, OFF[BIDX[b]] + (z || a) - 1); });

// Lecturas fijas (plan de Ernesto): una sola lectura puede tener varios pasajes. Unidad: [pista, capítulo, -1, índice en FIX, estado…]
const ABBR = Object.fromEntries(BOOKS.map((b, i) => [b[2], i]));
const FIX = EDA.dias.flatMap((row) => row.map((txt) => {
  const parts = [], long = []; let b = 0;
  txt.replace('*', '').split(';').forEach((q) => {
    q = q.trim(); const m = q.match(/^((?:\d )?[A-Za-zÁÉÍÓÚáéíóú]+)(?: |$)(.*)$/); let ref = q;
    if (m) { b = ABBR[m[1]]; ref = m[2].trim(); }
    const many = b === 18 && txt.includes(';'); long.push((m ? (b === 18 ? (many ? 'Salmos' : 'Salmo') : BOOKS[b][1]) + (ref ? ' ' : '') : '') + ref);
    const x = (ref || '1').match(/^(\d+)(?:\.(\d+))?(?:[-–](?:(\d+)\.)?(\d+))?$/).slice(1).map((n) => +n || 0); let [c1, v1, c2, v2] = x;
    if (!v1) { c2 = v2 || c1; v2 = 0; } else if (!c2) { c2 = c1; v2 = v2 || v1; }
    for (let c = c1; c <= c2; c++) { const g = OFF[b] + c - 1; let lo = v1 && c === c1 ? v1 : 1, hi = v2 && c === c2 ? v2 : CV[g]; if (lo === 1 && hi === CV[g]) lo = hi = 0; parts.push([0, g, lo, hi]); }
  });
  return { txt, star: txt.includes('*'), long: long.join('; '), parts };
}));
const isFix = (u) => u[2] === -1;
const partsOf = (u) => (isFix(u) ? FIX[u[3]].parts : [u]);
const pW = (u) => (u[2] ? CW[u[1]] * (u[3] - u[2] + 1) / CV[u[1]] : CW[u[1]]);
const uW = (u) => (isFix(u) ? FIX[u[3]].w || (FIX[u[3]].w = FIX[u[3]].parts.reduce((a, p) => a + pW(p), 0)) : pW(u));
const uFrac = (u) => (u[2] ? (u[3] - u[2] + 1) / CV[u[1]] : 1);

// ---------- Fechas (siempre locales, AAAA-MM-DD) ----------
const p2 = (n) => String(n).padStart(2, '0');
const toYmd = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const fromYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => { const d = fromYmd(s); d.setDate(d.getDate() + n); return toYmd(d); };
const dow = (s) => fromYmd(s).getDay();
const dayNo = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const fromDayNo = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
const diffDays = (a, b) => dayNo(b) - dayNo(a);

function readingDates(start, end, days) {
  const out = []; const set = new Set(days);
  const n = Math.min(diffDays(start, end), 366 * 12);
  let w = dow(start); const s = dayNo(start);
  for (let i = 0; i <= n; i++, w = (w + 1) % 7) if (set.has(w)) out.push(fromDayNo(s + i));
  return out;
}

// ---------- Reparto parejo ----------
function halves(u, k) { // corta una unidad en k partes por versículos
  const g = u[1], a = u[2] || 1, z = u[3] || CV[g], n = z - a + 1;
  k = Math.min(k, n);
  if (k <= 1) return [u];
  return rng(0, k - 1).map((i) => [u[0], g, a + Math.floor((i * n) / k), a + Math.floor(((i + 1) * n) / k) - 1, 0]);
}
const nVerses = (u) => (u[2] ? u[3] - u[2] + 1 : CV[u[1]]);

function dp(pre, N, D, mean, band) {
  const lo = new Int32Array(D + 1), hi = new Int32Array(D + 1);
  let a = 0, b = 0;
  for (let d = 0; d <= D; d++) {
    const t = d * mean;
    while (a < N && pre[a] < t - band) a++;
    while (b < N && pre[b + 1] <= t + band) b++;
    // al menos un capítulo por día: d ≤ posición ≤ N - (D - d)
    lo[d] = Math.min(N - (D - d), Math.max(d, a)); hi[d] = Math.max(d, Math.min(N - (D - d), b));
  }
  lo[0] = hi[0] = 0; lo[D] = hi[D] = N;
  let prev = new Float64Array(N + 1).fill(Infinity); prev[0] = 0;
  const from = [];
  for (let d = 1; d <= D; d++) {
    const cur = new Float64Array(N + 1).fill(Infinity), fr = new Int32Array(Math.max(1, hi[d] - lo[d] + 1));
    for (let j = lo[d]; j <= hi[d]; j++) {
      for (let i = Math.min(j - 1, hi[d - 1]); i >= lo[d - 1]; i--) {
        if (prev[i] === Infinity) continue;
        const e = pre[j] - pre[i] - mean, c = prev[i] + e * e;
        if (c < cur[j]) { cur[j] = c; fr[j - lo[d]] = i; } else if (e > 2 * band) break;
      }
    }
    from.push(fr); prev = cur;
  }
  return prev[N] === Infinity ? null : { from, lo, hi };
}

// Reparte una lista ordenada de unidades en D días. Devuelve un arreglo de D listas.
function splitUnits(units, D, by = 'tiempo', cut = false) {
  if (D <= 0) return [];
  if (!units.length) return Array.from({ length: D }, () => []);
  const wt = by === 'cap' ? uFrac : uW;
  if (cut && units.length > D * 0.7) {
    const tgt = units.reduce((a, u) => a + wt(u), 0) / D;
    units = units.flatMap((u) => { const r = wt(u) / tgt; return r > 1.45 ? halves(u, Math.round(r)) : [u]; });
  }
  if (units.length < D) { // hay más días que capítulos: se cortan los más largos
    const parts = units.map(() => 1), max = units.map(nVerses);
    let total = units.length;
    const cap = max.reduce((a, b) => a + b, 0), goal = Math.min(D, cap);
    // punto de partida proporcional y después ajuste fino
    const W = units.reduce((a, u) => a + uW(u), 0);
    units.forEach((u, i) => { const k = Math.max(1, Math.min(max[i], Math.floor((uW(u) / W) * goal))); total += k - parts[i]; parts[i] = k; });
    while (total < goal) {
      let bi = -1, bw = -1;
      for (let i = 0; i < units.length; i++) if (parts[i] < max[i]) { const w = uW(units[i]) / parts[i]; if (w > bw) { bw = w; bi = i; } }
      if (bi < 0) break;
      parts[bi]++; total++;
    }
    while (total > goal) {
      let bi = -1, bw = Infinity;
      for (let i = 0; i < units.length; i++) if (parts[i] > 1) { const w = uW(units[i]) / (parts[i] - 1); if (w < bw) { bw = w; bi = i; } }
      if (bi < 0) break;
      parts[bi]--; total--;
    }
    units = units.flatMap((u, i) => halves(u, parts[i]));
  }
  const N = units.length;
  const out = Array.from({ length: D }, () => []);
  if (N <= D) { units.forEach((u, i) => out[Math.floor((i * D) / N)].push(u)); return out; }
  // Partición óptima (mínimos cuadrados) dentro de una banda alrededor del ritmo ideal
  const pre = new Float64Array(N + 1);
  let mx = 0;
  for (let i = 0; i < N; i++) { const w = wt(units[i]); pre[i + 1] = pre[i] + w; if (w > mx) mx = w; }
  const mean = pre[N] / D;
  let from = null, lo, hi;
  for (let k = 1; !from; k *= 2) { const r = dp(pre, N, D, mean, k * Math.max(2 * mx, 2.5 * mean)); if (r) ({ from, lo, hi } = r); }
  let j = N;
  for (let d = D; d >= 1; d--) { const i = from[d - 1][j - lo[d]]; out[d - 1] = units.slice(i, j); j = i; }
  return out;
}

// ---------- Configuración ----------
// Géneros en secuencia: cada lectura toca el género que sigue, caiga el día que caiga. c.seq = ['ley','his',…]
// Los planes creados antes de la 1.2 no tienen c.seq: siguen con su cuadro de días fijos (c.matrix), sin cambios.
const DEF_SEQ = () => GENRES.map((g) => g.id);
const seqFor = (c) => { const bs = cfgBooks(c); return GENRES.filter((g) => g.b.some((b) => bs.includes(b))).map((g) => g.id); };
function evenSeq(ids, n = 12) { // los géneros largos aparecen más seguido, bien intercalados
  const G = GENRES.filter((g) => ids.includes(g.id)), W = G.reduce((a, g) => a + gW(g), 0);
  return G.flatMap((g, i) => { const c = Math.max(1, Math.round((n * gW(g)) / W)); return rng(0, c - 1).map((j) => [(j + 0.5) / c, i, g.id]); }).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}
// Vuelta de géneros desde una posición, salteando los que no tienen nada para leer: [[género, posición], …]
const turns = (seq, has, off = 0) => (seq ? seq.map((_, i) => (i + off) % seq.length).map((i) => [seq[i], i]).filter((x) => has(x[0])) : []);
const defCfg = () => ({ name: '', scope: 'todo', books: ALLB.slice(), mode: 'libre', daily: {}, times: { AT: 1, NT: 1, SAL: 1, PRO: 1 }, order: 'trad', salMode: 'uno', proMode: 'dia', lanes: 0, days: TODOS.slice(), matrix: null, start: null, dur: { k: 'dias', n: 365 }, by: 'tiempo', cut: 0, dated: 1 });
const DEF_MATRIX = () => ({ ley: [0], his: [1], sal: [2], poe: [3], pro: [4], eva: [5], car: [6] });
function autoMatrix(days, genres) { // reparte los géneros elegidos en los días elegidos
  const m = {}; const ds = days.length ? days : TODOS;
  GENRES.forEach((g) => { m[g.id] = []; });
  const on = GENRES.filter((g) => genres.includes(g.id));
  on.forEach((g, i) => { m[g.id].push(ds[i % ds.length]); });
  if (on.length < ds.length && on.length) ds.slice(on.length).forEach((d, i) => { // días de más: a los géneros más largos
    const g = on.slice().sort((a, b) => gW(b) / m[b.id].length - gW(a) / m[a.id].length)[0]; m[g.id].push(d);
  });
  return m;
}
const gW = (g) => g.b.reduce((a, b) => a + WV.W[b].reduce((x, y) => x + y, 0), 0);
const cfgBooks = (c) => (c.scope === 'todo' ? ALLB : c.scope === 'nt' ? NTB : c.scope === 'at' ? ATB : c.books.slice().sort((a, b) => a - b));

function sortChaps(books, order) {
  const set = new Set(books);
  if (order === 'crono') return CRONO_CH.filter((g) => set.has(CB[g]));
  let seq = books.slice().sort((a, b) => a - b);
  if (order === 'tanaj') seq = [...TANAJ, ...NTB].filter((b) => set.has(b));
  if (order === 'escrito') seq = [...ATB, ...ESCRITO].filter((b) => set.has(b));
  if (order === 'reves') seq.reverse();
  return seq.flatMap(chapsOf);
}
const groupOf = (b) => (b === 18 ? 'SAL' : b === 19 ? 'PRO' : b >= 39 ? 'NT' : 'AT');
const GN = { AT: 'Antiguo Testamento', NT: 'Nuevo Testamento', SAL: 'Salmos', PRO: 'Proverbios' };

// Convierte la configuración en pistas de lectura
function buildTracks(c) {
  const books = cfgBooks(c), T = { AT: 1, NT: 1, SAL: 1, PRO: 1, ...c.times }, tr = [];
  const rep = (arr, n) => Array.from({ length: Math.max(1, n) }, () => arr).flat();
  const add = (n, chaps, o = {}) => { if (chaps.length) tr.push({ n, k: 'rep', chaps, days: null, ...o }); };
  const daily = c.daily || {};
  if (c.mode === 'fijo') return EDA.tracks.map((n) => ({ n, k: 'fijo', chaps: [], days: null }));
  if (c.mode === 'listas') {
    LISTAS.forEach(([n, bs]) => add(n, bs.flatMap(chapsOf), { k: 'ciclo' }));
    return tr;
  }
  const by = { AT: [], NT: [], SAL: [], PRO: [] };
  books.forEach((b) => by[groupOf(b)].push(b));
  if (daily.NT && !by.NT.length) by.NT = NTB.slice();
  if (daily.SAL) by.SAL = [18];
  if (daily.PRO) by.PRO = [19];
  const extra = () => {
    if (daily.SAL) add('Salmos', chapsOf(18), c.salMode === 'uno' ? { k: 'ciclo' } : { chaps: rep(chapsOf(18), T.SAL) });
    if (daily.PRO) add('Proverbios', chapsOf(19), c.proMode === 'dia' ? { k: 'mes' } : { chaps: rep(chapsOf(19), T.PRO) });
  };
  if (c.mode === 'genero') {
    const m = c.matrix || DEF_MATRIX();
    GENRES.forEach((g) => {
      let bs = g.b.filter((b) => books.includes(b));
      if (daily.SAL) bs = bs.filter((b) => b !== 18);
      if (daily.PRO) bs = bs.filter((b) => b !== 19);
      if (daily.NT) bs = bs.filter((b) => b < 39);
      if (!bs.length) return;
      add(g.n, rep(sortChaps(bs, c.order), T[g.g]), { days: c.seq ? null : (m[g.id] || []).slice(), g: g.id });
    });
    if (daily.NT) add('Nuevo Testamento', rep(sortChaps(by.NT, c.order), T.NT));
    extra();
    return tr;
  }
  const base = by.AT.length ? T.AT : by.NT.length ? T.NT : by.SAL.length ? T.SAL : T.PRO;
  const own = (g) => by[g].length && (daily[g] || T[g] !== base);
  const main = ['AT', 'SAL', 'PRO', 'NT'].filter((g) => by[g].length && !own(g));
  if (main.length) {
    const seq = sortChaps(main.flatMap((g) => by[g]), c.order);
    const nm = main.length === 1 ? GN[main[0]] : main.includes('AT') && main.includes('NT') ? 'Lectura principal' : main.includes('AT') ? 'Antiguo Testamento' : 'Lectura principal';
    if (c.lanes && main.includes('AT') && seq.length > 60) { // dos lecturas del Antiguo en paralelo
      const tot = seq.reduce((a, g) => a + CW[g], 0); let acc = 0, i = 0;
      while (i < seq.length && (acc < tot / 2 || CC[seq[i]] !== 1)) acc += CW[seq[i++]];
      add('Antiguo Testamento I', rep(seq.slice(0, i), base)); add('Antiguo Testamento II', rep(seq.slice(i), base));
    } else add(nm, rep(seq, base));
  }
  if (own('NT')) {
    const seq = sortChaps(by.NT, c.order);
    if (c.lanes && T.NT >= 2) { const cut = seq.findIndex((g) => CB[g] === 43); const s2 = cut > 0 ? [...seq.slice(cut), ...seq.slice(0, cut)] : seq; add('Nuevo Testamento I', seq); add('Nuevo Testamento II', rep(s2, T.NT - 1)); }
    else add('Nuevo Testamento', rep(seq, T.NT));
  }
  if (own('SAL')) add('Salmos', chapsOf(18), daily.SAL && c.salMode === 'uno' && T.SAL < 2 ? { k: 'ciclo' } : { chaps: rep(chapsOf(18), T.SAL) });
  if (own('PRO')) add('Proverbios', chapsOf(19), daily.PRO && c.proMode === 'dia' && T.PRO < 2 ? { k: 'mes' } : { chaps: rep(chapsOf(19), T.PRO) });
  return tr;
}
const trackDays = (t, days) => (t.days ? t.days : days);
const cfgDays = (c, tracks) => (c.mode === 'genero' ? [...new Set([...tracks.flatMap((t) => t.days || []), ...(tracks.some((t) => !t.days) ? c.days : [])])].sort() : c.days);
const unitsOf = (t, k) => t.chaps.map((g) => [k, g, 0, 0, 0]);
const cyc = (t, k, n) => [k, t.chaps[((n % t.chaps.length) + t.chaps.length) % t.chaps.length], 0, 0, 0];
const mes = (t, k, ymd) => { const d = fromYmd(ymd).getDate(); return [k, t.chaps[Math.min(d, t.chaps.length) - 1], 0, 0, 0]; };

function horizon(c, tracks, days, wpm) { // último día del plan
  const s = c.start, du = c.dur;
  if (du.k === 'fecha') return du.d > s ? du.d : s;
  if (du.k === 'dias') return addDays(s, Math.max(1, du.n) - 1);
  const rep = tracks.filter((t) => t.k === 'rep'), cy = tracks.filter((t) => t.k !== 'rep');
  let need;
  if (du.k === 'min') {
    const W = rep.reduce((a, t) => a + t.chaps.reduce((x, g) => x + CW[g], 0), 0);
    const cw = cy.reduce((a, t) => a + t.chaps.reduce((x, g) => x + CW[g], 0) / t.chaps.length, 0);
    need = Math.ceil(W / Math.max(wpm, du.n * wpm - cw));
  } else need = Math.ceil(rep.reduce((a, t) => a + t.chaps.length, 0) / Math.max(1, du.n - cy.length));
  if (!rep.length) need = 150;
  need = Math.max(1, need);
  const weeks = Math.floor(need / days.length), rem = need % days.length;
  let end = addDays(s, weeks * 7 - 1);
  if (rem) { let n = 0; while (n < rem) { end = addDays(end, 1); if (days.includes(dow(end))) n++; } }
  return end;
}

function buildPlan(c, wpm = 200) {
  if (c.mode === 'fijo') { // 365 días tal cual, sobre los días de lectura elegidos
    if (!c.days.length) return null;
    const ds = readingDates(c.start, addDays(c.start, Math.ceil(365 / c.days.length) * 7 + 7), c.days).slice(0, 365);
    return { tracks: EDA.tracks.map((n) => ({ n, k: 'fijo', days: null })), end: ds[364], days: ds.map((d, i) => ({ d, u: [0, 1, 2].map((k) => [k, FIX[i * 3 + k].parts[0][1], -1, i * 3 + k, 0]) })), missing: [] };
  }
  const tracks = buildTracks(c);
  const days = cfgDays(c, tracks);
  if (!tracks.length || !days.length) return null;
  const end = horizon(c, tracks, days, wpm);
  const dates = readingDates(c.start, end, days);
  if (!dates.length) return null;
  const map = new Map(dates.map((d) => [d, []])), sq = c.mode === 'genero' ? turns(c.seq, (g) => tracks.some((t) => t.g === g)) : [], none = [];
  if (c.mode === 'genero' && c.seq && !sq.length) return null;
  tracks.forEach((t, k) => {
    const set = new Set(trackDays(t, days)), ds = sq.length && t.g ? dates.filter((d, i) => sq[i % sq.length][0] === t.g) : dates.filter((d) => set.has(dow(d)));
    if (sq.length && t.g && !ds.length) { none.push(t.n); return; }
    if (t.k === 'rep') splitUnits(unitsOf(t, k), ds.length, c.by, !!c.cut).forEach((us, i) => map.get(ds[i]).push(...us));
    else ds.forEach((d, i) => map.get(d).push(t.k === 'mes' ? mes(t, k, d) : cyc(t, k, i)));
  });
  return {
    tracks: tracks.map((t) => ({ n: t.n, k: t.k, days: t.days, g: t.g })), end,
    days: dates.map((d, i) => (sq.length ? { d, u: map.get(d), s: sq[i % sq.length][1] } : { d, u: map.get(d) })).filter((x) => x.u.length),
    missing: [...none, ...tracks.filter((t) => t.days && !t.days.length).map((t) => t.n)],
  };
}

// ---------- Estado de un plan ----------
const dayDone = (d) => d.u.every((u) => u[4]) && d.u.some((u) => u[4] === 1);
const dayClosed = (d) => d.u.every((u) => u[4]);
const dayW = (d) => d.u.reduce((a, u) => a + uW(u), 0);
const pendW = (d) => d.u.reduce((a, u) => a + (u[4] ? 0 : uW(u)), 0);
function planStats(p, today) {
  let tw = 0, dw = 0, dd = 0, tu = 0, du = 0, late = 0, lateW = 0, lateU = 0;
  for (const d of p.days) {
    for (const u of d.u) { if (u[4] === 2) continue; const w = uW(u); tw += w; tu++; if (u[4] === 1) { dw += w; du++; } }
    if (dayDone(d)) dd++;
    else if (p.dated && d.d < today && !dayClosed(d)) { late++; lateW += pendW(d); lateU += d.u.filter((u) => !u[4]).length; }
  }
  return { tw, dw, dd, tu, du, pct: tw ? dw / tw : 0, late, lateW, lateU, days: p.days.length, end: p.days.reduce((a, d) => (d.d > a ? d.d : a), ''), done: du > 0 && du === tu };
}
// Índice del día que toca hoy (-1 si hoy es descanso o el plan no empezó)
function currentIdx(p, today) {
  if (!p.dated) { // a mi ritmo: el primero sin completar; si hoy ya terminaste uno, se queda en ese
    const n = dayNo(today);
    const i = p.days.findIndex((d) => !dayClosed(d));
    if (i > 0 && dayDone(p.days[i - 1]) && p.days[i - 1].f === n && !p.days[i].u.some((u) => u[4] === 1) && p.open !== i) return i - 1;
    return i;
  }
  return p.days.findIndex((d) => d.d === today);
}

function mergeParts(us) { // vuelve a unir partes consecutivas de un mismo capítulo
  const out = [];
  for (const u of us) {
    const l = out[out.length - 1];
    if (l && l[1] === u[1] && l[2] && u[2] && l[3] + 1 === u[2]) l[3] = u[3];
    else out.push([u[0], u[1], u[2], u[3], 0]);
  }
  return out.map((u) => (u[2] === 1 && u[3] === CV[u[1]] ? [u[0], u[1], 0, 0, 0] : u));
}

// Reacomoda lo que falta. mode: 'repartir' (misma fecha final), 'correr' (mismo ritmo), 'saltear'
function replan(p, today, mode, o = {}) {
  const q = JSON.parse(JSON.stringify(p));
  if (mode === 'saltear') {
    q.days.forEach((d) => { if (d.d < today) d.u.forEach((u) => { if (!u[4]) u[4] = 2; }); });
    return q;
  }
  const days = o.days || p.cfg.days;
  q.cfg.days = days;
  if (p.cfg.mode === 'fijo') { // plan fijo: nunca se mezclan ni se cortan las lecturas, solo se corren las fechas
    const busy = new Set(q.days.filter(dayClosed).map((d) => d.d)), pend = q.days.filter((d) => !dayClosed(d));
    const from = q.dated && q.days[0].d > today && !o.days ? q.days[0].d : today;
    const ds = readingDates(from, addDays(from, 366 * 12), days).filter((d) => !q.dated || !busy.has(d)); pend.forEach((d, i) => { d.d = ds[i]; });
    return q;
  }
  const seq0 = p.cfg.mode === 'genero' ? p.cfg.seq : null;
  if (seq0 && mode === 'correr' && !o.days && !o.seq && !o.matrix) { // en secuencia, correr es seguir por donde iba: cada día pasa entero a la próxima fecha
    const busy = new Set(q.days.filter(dayClosed).map((d) => d.d)), pend = q.days.filter((d) => !dayClosed(d)), S0 = buildTracks(q.cfg);
    const from = q.dated && q.days[0].d > today ? q.days[0].d : today, ds = readingDates(from, addDays(from, 366 * 12), days).filter((d) => !q.dated || !busy.has(d));
    pend.forEach((d, i) => { d.d = ds[i]; d.u = d.u.map((u) => (!u[4] && q.tracks[u[0]].k === 'mes' ? mes(S0[u[0]], u[0], d.d) : u)); });
    if (q.dated) q.days.sort((a, b) => (a.d < b.d ? -1 : 1)); delete q.open; return q;
  }
  if (o.seq) { q.cfg.seq = o.seq; q.cfg.matrix = null; q.tracks.forEach((t) => { if (t.g) t.days = null; }); }
  if (o.matrix) { q.cfg.seq = null; q.cfg.matrix = o.matrix; q.tracks.forEach((t) => { if (t.g) t.days = (o.matrix[t.g] || []).slice(); }); }
  const src = buildTracks({ ...q.cfg, matrix: q.cfg.matrix });
  const keep = [], pools = q.tracks.map(() => []), groups = q.tracks.map(() => []);
  for (const d of q.days) {
    const done = d.u.filter((u) => u[4]), rest = d.u.filter((u) => !u[4]);
    if (done.length) keep.push({ ...d, u: done });
    q.tracks.forEach((t, k) => { const r = rest.filter((u) => u[0] === k); if (r.length) { pools[k].push(...r); groups[k].push(r); } });
  }
  const last = q.days[q.days.length - 1].d;
  const allDays = q.cfg.mode === 'genero' ? [...new Set(q.tracks.flatMap((t) => trackDays(t, days)))] : days;
  // Hoy se usa salvo que ya esté completo
  const used = new Set(keep.filter((k) => { const od = q.days.find((x) => x.d === k.d); return q.dated && dayClosed(od); }).map((k) => k.d));
  let from = today;
  if (q.dated && q.days[0].d > today) from = q.days[0].d;
  if (o.start && o.start > from) from = o.start;
  const first = q.days.find((d) => !dayClosed(d)), seq = q.cfg.mode === 'genero' ? q.cfg.seq : null;
  const fg = first && first.u.map((u) => !u[4] && q.tracks[u[0]].g).find(Boolean); let off = 0;
  if (seq && first) off = !o.seq && first.s !== undefined ? first.s : Math.max(0, seq.indexOf(fg)); // la vuelta sigue desde el género que tocaba
  const tn = turns(seq, (g) => q.tracks.some((t, k) => t.g === g && pools[k].length), off), sAt = new Map();
  const slots = (t, ds) => { if (seq && t.g) return tn.length ? ds.filter((d, i) => tn[i % tn.length][0] === t.g) : []; const f = fits(t); return ds.filter((d) => f.has(dow(d))); };
  const nd = new Map(); const put = (d, u) => { if (!nd.has(d)) nd.set(d, []); nd.get(d).push(...u); };
  const lastDone = (k) => { let n = 0; q.days.forEach((d) => d.u.forEach((u) => { if (u[0] === k && u[4] === 1) n++; })); return n; };
  const fits = (t) => new Set(trackDays(t, days));
  let end = o.end || (mode === 'repartir' ? last : null);
  if (mode === 'repartir') {
    if (end <= from) end = addDays(from, 6);
    // que cada pista tenga al menos un día
    q.tracks.forEach((t, k) => { if (pools[k].length && seq && t.g) { let g = 0; while (!slots(t, readingDates(from, end, allDays).filter((d) => !used.has(d))).length && g++ < 200) end = addDays(end, 1); } else if (pools[k].length) { const f = fits(t); let g = 0; while (!readingDates(from, end, [...f]).some((d) => !used.has(d)) && f.size && g++ < 60) end = addDays(end, 1); } });
    const ds = readingDates(from, end, allDays).filter((d) => !used.has(d));
    if (tn.length) ds.forEach((d, i) => sAt.set(d, tn[i % tn.length][1]));
    q.tracks.forEach((t, k) => {
      if (t.k !== 'rep') return;
      const mine = slots(t, ds);
      splitUnits(mergeParts(pools[k]), mine.length, q.cfg.by, !!q.cfg.cut).forEach((us, i) => put(mine[i], us));
    });
  } else {
    const far = addDays(from, 366 * 12); let mx = from;
    q.tracks.forEach((t, k) => {
      if (t.k !== 'rep' || !groups[k].length) return;
      const mine = readingDates(from, far, [...fits(t)]).filter((d) => !used.has(d));
      groups[k].forEach((g, i) => { if (mine[i]) { put(mine[i], g); if (mine[i] > mx) mx = mine[i]; } });
    });
    if (!q.tracks.some((t) => t.k === 'rep')) { const c = Math.max(0, ...groups.map((g) => g.length)); const mine = readingDates(from, far, allDays).filter((d) => !used.has(d)); mx = mine[Math.max(0, c - 1)] || from; }
    end = mx;
  }
  const cds = readingDates(from, end, allDays).filter((d) => !used.has(d));
  q.tracks.forEach((t, k) => {
    if (t.k === 'rep' || !src[k]) return;
    const f = fits(t); const n0 = lastDone(k);
    const has = new Set(keep.filter((d) => d.u.some((u) => u[0] === k)).map((d) => d.d));
    cds.filter((d) => f.has(dow(d)) && !has.has(d)).forEach((d, i) => put(d, [t.k === 'mes' ? mes(src[k], k, d) : cyc(src[k], k, n0 + i)]));
  });
  const res = keep.map((d) => ({ ...d }));
  [...nd.keys()].sort().forEach((d) => {
    const us = nd.get(d).sort((a, b) => a[0] - b[0]); if (!us.length) return;
    const ex = q.dated ? res.find((x) => x.d === d) : null;
    if (ex) { ex.u.push(...us); ex.u.sort((a, b) => a[0] - b[0]); if (sAt.has(d)) ex.s = sAt.get(d); } else res.push(sAt.has(d) ? { d, u: us, s: sAt.get(d) } : { d, u: us });
  });
  if (q.dated) res.sort((a, b) => (a.d < b.d ? -1 : 1));
  q.days = res; delete q.open;
  return q;
}

// ---------- Textos de las lecturas ----------
const uName = (u, ab) => { if (isFix(u)) return ab ? FIX[u[3]].txt : FIX[u[3]].long + (FIX[u[3]].star ? '*' : ''); const b = CB[u[1]], one = OFF[b + 1] - OFF[b] === 1; const bn = ab ? BOOKS[b][2] : b === 18 ? 'Salmo' : BOOKS[b][1]; return `${bn}${one && !u[2] ? '' : ' ' + CC[u[1]]}${u[2] ? `:${u[2]}${u[3] > u[2] ? '-' + u[3] : ''}` : ''}`; };
// Para mensajes e imágenes: si son muchos pasajes, solo libro y capítulo ("Marcos 1, Lucas 3, Mateo 3")
const shortU = (u) => { const f = FIX[u[3]]; if (f.txt.split(';').length <= 3) return f.long; const m = new Map(); f.parts.forEach((p) => { const b = CB[p[1]]; if (!m.has(b)) m.set(b, []); if (!m.get(b).includes(CC[p[1]])) m.get(b).push(CC[p[1]]); }); return [...m].map(([b, c]) => `${BOOKS[b][1]} ${c.sort((p, q) => p - q).join(', ').replace(/, (\d+)$/, ' y $1')}`).join(', '); };
// Pasajes juntos o separados (Ajustes → Pasajes). Quien nunca eligió sigue viendo lo mismo de siempre.
const grp = () => (typeof S !== 'undefined' && S && S.prefs.grp) || '';
const span = (a, z) => (grp() === 'junto' ? `${a}${z === a + 1 ? ' y ' : ' al '}${z}` : `${a}-${z}`);
const nextTo = (a, b) => !isFix(a) && !isFix(b) && !a[2] && !b[2] && b[1] === a[1] + 1 && CB[b[1]] === CB[a[1]];
// Renglones de un día: [[0],[1,2,3]] si van juntos, [[0],[1],[2],[3]] si van separados
function rowsOf(us) { const out = []; us.forEach((u, i) => { const l = out[out.length - 1]; if (l && grp() === 'junto' && us[i - 1][0] === u[0] && nextTo(us[i - 1], u)) l.push(i); else out.push([i]); }); return out; }
function labels(us, ab, join) { // junta capítulos seguidos: "Génesis 1-3"
  const out = []; let i = 0; const sep = !ab && !join && grp() === 'sep';
  while (i < us.length) {
    if (isFix(us[i])) { out.push(ab ? FIX[us[i][3]].txt : shortU(us[i])); i++; continue; }
    let j = i;
    if (!us[i][2] && !sep) while (j + 1 < us.length && !us[j + 1][2] && us[j + 1][1] === us[j][1] + 1 && CB[us[j + 1][1]] === CB[us[i][1]]) j++;
    const b = CB[us[i][1]];
    if (j > i) { const all = CC[us[i][1]] === 1 && us[j][1] === OFF[b + 1] - 1 && !ab && b !== 18; out.push(all && j - i > 0 ? `${BOOKS[b][1]} ${span(1, CC[us[j][1]])}` : `${ab ? BOOKS[b][2] : b === 18 ? 'Salmos' : BOOKS[b][1]} ${ab ? `${CC[us[i][1]]}-${CC[us[j][1]]}` : span(CC[us[i][1]], CC[us[j][1]])}`); }
    else out.push(uName(us[i], ab));
    i = j + 1;
  }
  return out;
}
const dayLabel = (d, ab) => labels(d.u, ab).join(ab ? ' · ' : ', ');
const yvUrl = (u0, ver) => { const u = partsOf(u0)[0]; const v = VERSIONS.find((x) => x.id === ver) || VERSIONS[0]; return `https://www.bible.com/es/bible/${v.id}/${BOOKS[CB[u[1]]][0]}.${CC[u[1]]}${u[2] ? '.' + u[2] + (u[3] > u[2] ? '-' + u[3] : '') : ''}.${v.a}`; };

// Pasajes para abrir en YouVersion: junta los que se repiten y nombra cada uno
const passages = (u) => partsOf(u).map((p) => ({ p, n: `${CB[p[1]] === 18 ? 'Salmo' : BOOKS[CB[p[1]]][1]}${OFF[CB[p[1]] + 1] - OFF[CB[p[1]]] === 1 && !p[2] ? '' : ' ' + CC[p[1]]}${p[2] ? '.' + p[2] + (p[3] > p[2] ? '-' + p[3] : '') : ''}` }));
const secOf = (i) => { let s = null; for (const x of EDA.sec) if (x[0] <= i + 1) s = x; return s; };
const PROPIOS = { job: 'Job', éxodo: 'Éxodo', sinaí: 'Sinaí', samuel: 'Samuel', saúl: 'Saúl', david: 'David', salomón: 'Salomón', judá: 'Judá', jesús: 'Jesús' };
const secName = (x) => cap(x[1].toLowerCase().split(' ').map((w) => { const c = w.replace(',', ''); return PROPIOS[c] ? w.replace(c, PROPIOS[c]) : w; }).join(' '));
