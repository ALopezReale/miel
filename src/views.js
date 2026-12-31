// ---------- Pantallas ----------
const TABS = [['hoy', 'home', 'Hoy'], ['plan', 'list', 'Plan'], ['logros', 'trophy', 'Logros'], ['amigos', 'users', 'Amigos']];
const topBar = (t, back) => {
  const st = streak();
  return `<header class="top">${back ? `<button class="ibtn" data-a="${back}" aria-label="Volver">${ic('back')}</button>` : `<button class="brand" data-a="go" data-v="hoy" aria-label="Inicio">${LOGO}</button>`}<h1 class="ttl">${esc(t)}</h1>${S.plans.length && ui.v !== 'nuevo' ? `<button class="spill ${st ? '' : 'off'}" data-a="go" data-v="logros" aria-label="Racha: ${plural(st, 'día')}"><span>🔥</span>${st}</button>` : ''}${ui.v !== 'ajustes' ? `<button class="ibtn" data-a="go" data-v="ajustes" aria-label="Ajustes">${ic('gear')}</button>` : ''}</header>`;
};
const tabBar = () => `<nav class="tabs">${TABS.map(([v, i, n]) => `<a href="#" role="button" data-a="go" data-v="${v}" class="${ui.v === v ? 'on' : ''}" ${ui.v === v ? 'aria-current="page"' : ''}>${ic(i)}${n}</a>`).join('')}</nav>`;

function render(keep) {
  const y = scrollY; if (ui.jar) { ui.jar.stop(); ui.jar = null; }
  const p = plan(); if (!p && !['nuevo', 'ajustes', 'tour'].includes(ui.v)) ui.v = 'nuevo';
  const V = { hoy: vHoy, plan: vPlan, logros: vLogros, amigos: vAmigos, ajustes: vAjustes, nuevo: vNuevo, tour: vTour }[ui.v];
  app.innerHTML = V(p);
  if (ui.v === 'hoy') mountJar(p);
  scrollTo(0, keep ? y : 0);
}
function mountJar(p) { const c = app.querySelector('#jar'); if (c) ui.jar = new Jar(c, { level: jarLevel(p), orbs: S.jar.o, cap: jarCap(p) }); }

// ----- Hoy -----
function unitRow(p, di, ks) { // ks: una lectura, o varias seguidas si los pasajes van juntos
  ks = [].concat(ks); const us = ks.map((k) => p.days[di].u[k]), u = us[0], k = ks[0], on = us.every((x) => x[4] === 1), sk = !on && us.every((x) => x[4]), t = p.tracks[u[0]], n = ks.length > 1 ? labels(us)[0] : uName(u), ps = isFix(u) || ks.length > 1 ? us.flatMap(passages) : null, multi = !!ps && ps.length > 1, key = di + '-' + k, op = multi && ui.pas === key, w = us.reduce((a, x) => a + uW(x), 0);
  return `<div class="ur ${on ? 'done' : sk ? 'skip' : ''} ${n.length > 60 ? 'long' : ''}" data-k="${key}"><button class="tap" data-a="tg" data-d="${di}" data-u="${ks.join()}" aria-pressed="${on}" aria-label="${esc(n)}: ${on ? 'leído' : 'marcar como leído'}"><span class="ok">${ic(sk ? 'skip' : 'check')}</span><span class="meta"><b>${esc(n)}</b><small><i class="dot" style="background:${gcol(u)}"></i>${esc(p.tracks.length > 1 ? t.n : GENRES[GENRE_OF[CB[u[1]]]].n)} · ${mins(w)} min</small></span></button>${multi ? `<button class="btn" data-a="pas" data-k="${key}" aria-expanded="${op}" aria-label="Pasajes de ${esc(isFix(u) ? t.n : n)}">Leer</button>` : `<a class="btn" href="${esc(yvUrl(u, S.prefs.ver))}" target="_blank" rel="noopener" aria-label="Leer ${esc(n)} en YouVersion">Leer</a>`}${op ? `<div class="pas"><small>Tocá cada pasaje para abrirlo en YouVersion:</small><div>${ps.map((x) => `<a class="chip" href="${esc(yvUrl(x.p, S.prefs.ver))}" target="_blank" rel="noopener">${x.n}</a>`).join('')}</div></div>` : ''}</div>`;
}
const dayUnits = (p, di) => `<div class="list">${rowsOf(p.days[di].u).map((ks) => unitRow(p, di, ks)).join('')}</div>`;
function heroInfo(p) {
  const st = planStats(p, today()), i = currentIdx(p, today()), d = p.days[i], t = today();
  let eye, h, sub;
  if (st.done) { eye = 'Plan cumplido'; h = '¡Lo terminaste!'; sub = p.name; }
  else if (d) { eye = `Día ${i + 1} de ${p.days.length}`; if (p.cfg.mode === 'fijo') eye += `<br>${secName(secOf(i))}`; h = p.dated ? fLong(t) : 'Tu próxima lectura'; const w = pendW(d); sub = w ? `${plural(rowsOf(d.u).filter((r) => r.some((k) => !d.u[k][4])).length, 'lectura')} · ${mins(w)} min` : 'Todo leído por hoy'; }
  else if (t < p.days[0].d) { eye = 'Falta poco'; h = `Empieza el ${fDay(p.days[0].d)}`; sub = `${p.days.length} días de lectura`; }
  else { eye = 'Día libre'; h = fLong(t); sub = 'Hoy no hay lectura programada'; }
  return `<span class="eyebrow">${eye}</span><h2>${esc(h)}</h2><p>${esc(sub)}</p><div class="pl"><span>Plan</span><b>${pct(st.pct)}</b></div><div class="bar-xp"><i style="width:${st.pct * 100}%"></i></div><div class="pl"><span>Frasco</span><b>${Math.min(S.jar.n, jarCap(p))}/${jarCap(p)}</b></div><div class="sevens" style="margin-top:5px" aria-hidden="true">${rng(1, jarCap(p)).map((n) => `<i class="${n <= S.jar.n ? 'on' : ''}"></i>`).join('')}</div>`;
}
function weekRow(p) {
  const t = today(), m = addDays(t, -((dow(t) + 6) % 7));
  return `<div class="week">${rng(0, 6).map((i) => { const d = addDays(m, i), on = S.act[d] && S.act[d].n > 0, sh = S.sh[d], rest = !on && (S.rest[d] || (d >= t && !isReadDay(p, d))); return `<span class="${on ? 'done' : sh ? 'shield' : rest ? 'rest' : d < t ? 'miss' : ''} ${d === t ? 'today' : ''}"><i>${on ? '✓' : sh ? '🛡️' : ''}</i>${D_1[dow(d)]}</span>`; }).join('')}</div>`;
}
function hoyBody(p) {
  const t = today(), i = currentIdx(p, t), d = p.days[i], st = planStats(p, t); let h = '';
  if (st.late) {
    h += `<div class="late"><b>Te ${st.late === 1 ? 'quedó 1 día' : `quedaron ${st.late} días`} atrás</b><p>${esc(pick(PHRASES.atraso, dayNo(t)))} Son ${fmtMin(mins(st.lateW))} de lectura.</p><div class="row2"><button class="btn sm" style="min-height:44px" data-a="showLate">${ui.showLate ? 'Ocultar lista' : 'Ver qué falta'}</button><button class="btn sm primary" style="min-height:44px" data-a="catchup">Ponerme al día</button></div></div>`;
    if (ui.showLate) p.days.forEach((x, k) => { if (x.d < t && !dayClosed(x)) h += `<h2 class="h2">Día ${k + 1} · ${fDay(x.d)}</h2>${dayUnits(p, k)}`; });
  }
  const nx = p.days.findIndex((x, k) => !dayClosed(x) && (p.dated ? x.d > t : k > i));
  if (st.done) h += `<div class="card done-card"><div style="font-size:52px">🏆</div><h3>Terminaste “${esc(p.name)}”</h3><p>${plural(st.du, 'lectura')} de punta a punta.</p><div class="row2" style="margin-top:14px"><button class="btn" data-a="share" data-t="plan">Compartir</button><button class="btn primary" data-a="nuevo">Otro plan</button></div></div>`;
  else if (d) {
    h += `<h2 class="h2">${ic('book')} ${p.dated ? 'Lecturas de hoy' : `Día ${i + 1}`}</h2>${dayUnits(p, i)}`;
    if (dayClosed(d)) h += `<div class="card done-card" style="margin-top:10px"><h3>Día completo 🎉</h3><p>${esc(pick(PHRASES.dia, i))}</p><div class="row2" style="margin-top:14px"><button class="btn primary" data-a="share" data-t="dia">${ic('share')} Compartir</button>${nx >= 0 ? `<button class="btn" data-a="day" data-d="${nx}">Adelantar día ${nx + 1}</button>` : `<button class="btn" data-a="go" data-v="logros">Mis logros</button>`}</div></div>`;
    else if (rowsOf(d.u).filter((r) => r.some((k) => !d.u[k][4])).length > 1) h += `<button class="btn primary block lg" data-a="allDay" data-d="${i}">${ic('check')} Leí todo lo de hoy</button>`;
  } else {
    const before = t < p.days[0].d;
    h += `<div class="card done-card" style="background:var(--surface);border-color:var(--line)"><h3>${before ? 'Tu plan está listo' : 'Hoy descansás'}</h3><p>${before ? `Arranca el ${fLong(p.days[0].d).toLowerCase()}.` : 'Tu racha no se corta en los días libres.'}</p><div class="${before && st.du === 0 ? 'row2' : ''}" style="margin-top:14px">${before && st.du === 0 ? '<button class="btn primary" data-a="startNow">Empezar hoy</button>' : ''}${nx >= 0 ? `<button class="btn" data-a="day" data-d="${nx}">Adelantar día ${nx + 1}</button>` : ''}</div></div>`;
  }
  return h;
}
function vHoy(p) {
  const st = streak(), t = today(), v = pick(VERSES.filter((x) => x[2] === 'hoy' || x[2] === 'dia'), dayNo(t));
  let h = topBar('Miel') + '<main class="view has-tabs">';
  const hr = new Date().getHours(); h += `<p class="hello">${hr < 6 || hr >= 20 ? 'Buenas noches' : hr < 13 ? 'Buen día' : 'Buenas tardes'}${S.name ? ', <b>' + esc(S.name) + '</b>' : ''}. ${esc(pick(PHRASES.hola, dayNo(t)))}</p>${S.goal ? `<button class="goal" data-a="goal" aria-label="Mi objetivo: ${esc(S.goal)}. Cambiarlo">🎯 <span>${esc(S.goal)}</span></button>` : ''}`;
  if (!tourDone()) h += `<div class="card news"><button class="ibtn sm" data-a="tourNo" aria-label="Cerrar">${ic('x')}</button><b>Terminá de configurar Miel</b><p>Poné tu objetivo, sumá amigos y elegí cómo ver los pasajes. Tu plan y tu progreso quedan igual.</p><button class="btn sm primary" style="min-height:44px" data-a="tour">Configurar</button></div>`;
  if (S.plans.length > 1) h += `<div class="chips">${S.plans.map((x) => `<button class="chip ${x.id === p.id ? 'on' : ''}" data-a="cur" data-id="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
  h += `<section class="card hero"><canvas class="jar" id="jar" data-a="jar" role="img" aria-label="Frasco de miel: ${S.jar.n} de ${jarCap(p)} días"></canvas><div id="hinfo">${heroInfo(p)}</div></section>`;
  h += `<div id="body" style="margin-top:12px">${hoyBody(p)}</div>`;
  if (p.cfg.mode === 'fijo') h += edaCard();
  h += `<h2 class="h2">🔥 Racha</h2><section class="card" id="stk">${streakCard(p, st)}</section>`;
  h += `<h2 class="h2">🍯 Miel para hoy</h2><section class="card"><blockquote class="verse"><p>“${esc(v[0])}”</p><cite>${esc(v[1])} <small>· RV1909</small></cite></blockquote></section>`;
  return h + '</main>' + tabBar();
}
const streakCard = (p, st) => `<div class="streak"><span class="flame ${st ? '' : 'off'}">🔥</span><div style="flex:1"><h3>${plural(st, 'día')} de racha</h3><small class="muted">${S.shields ? `🛡️ ${plural(S.shields, 'comodín', 'comodines')} para cuidarla` : 'Llená un frasco y ganás un comodín para no perderla'}</small></div></div>${weekRow(p)}${jarCap(p) < 7 ? `<p class="note">Tu semana es de ${plural(jarCap(p), 'día')}: con eso ya está completa. Los días libres no cortan la racha.</p>` : ''}`;
function refreshHoy() {
  const p = plan(), q = (s) => app.querySelector(s); if (ui.v !== 'hoy' || !q('#body')) return;
  q('#hinfo').innerHTML = heroInfo(p); q('#body').innerHTML = hoyBody(p); q('#stk').innerHTML = streakCard(p, streak());
  const s = q('.spill'), n = streak(); if (s) { s.className = 'spill ' + (n ? '' : 'off'); s.innerHTML = `<span>🔥</span>${n}`; }
}

// Crédito del autor y canal para seguir el plan
const edaCard = () => `<section class="card eda"><p class="m0"><b>Plan de ${EDA.autor}</b><br><small class="muted">${EDA.nombre}, ordenado cronológicamente</small></p><div class="row2" style="margin-top:12px"><button class="btn" data-a="edaInfo">Cómo es el plan</button><a class="btn wa" href="${EDA.canal}" target="_blank" rel="noopener">${ic('wa')} Seguir el canal</a></div></section>`;
const edaText = () => EDA.texto.map(([h, ps]) => { let o = `<h3>${h}</h3>`, l = []; const fl = () => { if (l.length) o += `<ul>${l.map((x) => `<li>${esc(x).replace(/^([^:.]{4,18}): /, '<b>$1:</b> ')}</li>`).join('')}</ul>`; l = []; }; ps.forEach((t) => { if (t[0] === '•') l.push(t.slice(1)); else { fl(); o += t[0] === '»' ? `<p class="tip">${esc(t.slice(1))}</p>` : `<p>${esc(t)}</p>`; } }); fl(); return o; }).join('');
const edaFoot = () => `<p class="note">© 2026 ${EDA.autor}. Se comparte tal como lo publicó, con licencia <a href="${EDA.lic}" target="_blank" rel="noopener" style="text-decoration:underline">CC BY-NC-ND 4.0</a>: gratis, citando al autor y sin cambios.</p>`;

// ----- Plan -----
function vPlan(p) {
  const st = planStats(p, today());
  let h = topBar('Plan') + `<main class="view has-tabs"><section class="card"><div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1;min-width:0"><span class="eyebrow">${p.dated ? `${fShort(p.days[0].d, 1)} al ${fShort(st.end, 1)}` : 'A mi ritmo'}</span><h2 style="margin:0;font-size:22px;letter-spacing:-.015em;line-height:1.2">${esc(p.name)}</h2></div><button class="ibtn" data-a="planMenu" aria-label="Opciones del plan">${ic('more')}</button></div><div class="bar-xp" style="margin-top:12px"><i style="width:${st.pct * 100}%"></i></div><div class="pl" style="margin-top:4px"><span>${st.dd} de ${p.days.length} días</span><b>${pct(st.pct)}</b></div></section>`;
  if (p.cfg.mode === 'fijo') h += `<div style="margin-top:10px">${edaCard()}</div>`;
  h += `<div class="seg top-seg" style="margin-top:12px" role="tablist">${[['lista', 'Lista'], ['cal', 'Calendario'], ['libros', 'Libros']].map(([k, n]) => `<button role="tab" aria-selected="${ui.ptab === k}" class="${ui.ptab === k ? 'on' : ''}" data-a="ptab" data-k="${k}">${n}</button>`).join('')}</div>`;
  h += ui.ptab === 'lista' ? planList(p) : ui.ptab === 'cal' ? planCal(p) : bibleMap();
  return h + `<button class="btn block" data-a="nuevo">${ic('plus')} Crear otro plan</button></main>` + tabBar();
}
const dayCls = (p, d) => { const t = today(); return (dayDone(d) ? 'done' : dayClosed(d) ? 'skip' : (p.dated && d.d < t ? 'late' : '') + (d.u.some((u) => u[4] === 1) ? ' part' : '')) + (p.dated && d.d === t ? ' today' : ''); };
const groupKey = (p, i) => (p.cfg.mode === 'fijo' ? 'E' + secOf(i)[0] : p.dated ? p.days[i].d.slice(0, 7) : 'S' + Math.floor(i / 28));
function planList(p) {
  const t = today(), g = []; let cur = currentIdx(p, t); if (cur < 0) cur = p.days.findIndex((d) => !dayClosed(d));
  p.days.forEach((d, i) => { const k = groupKey(p, i); if (!g.length || g[g.length - 1].k !== k) g.push({ k, it: [] }); g[g.length - 1].it.push(i); });
  return g.map((m) => {
    const open = m.it.includes(cur), dn = m.it.filter((i) => dayDone(p.days[i])).length, y = m.k.slice(0, 4);
    const fx = p.cfg.mode === 'fijo' && secOf(m.it[0]), nm = fx ? `<div>${secName(fx)}<small>${fx[2]}</small></div>` : p.dated ? `${cap(M_L[+m.k.slice(5) - 1])} ${y}` : `Días ${m.it[0] + 1} a ${m.it[m.it.length - 1] + 1}`;
    return `<details class="mon" ${open ? 'open' : ''} data-m="${m.k}"><summary>${ic('down')}${nm}<span>${dn}/${m.it.length}</span></summary><div class="ml">${open ? m.it.map((i) => dayRow(p, i)).join('') : ''}</div></details>`;
  }).join('');
}
const dayRow = (p, i) => { const d = p.days[i], dt = fromYmd(d.d), fx = p.cfg.mode === 'fijo'; return `<button class="dr ${dayCls(p, d)}" data-a="day" data-d="${i}"><span class="dd">${p.dated ? `${D_S[dt.getDay()]}<b>${dt.getDate()}</b>` : `día<b>${i + 1}</b>`}</span><span class="tx">${esc(fx ? FIX[d.u[0][3]].txt : dayLabel(d))}<small>${fx ? `${FIX[d.u[1][3]].txt} · ${FIX[d.u[2][3]].txt} · ` : ''}${p.dated ? `Día ${i + 1} · ` : ''}${mins(dayW(d))} min</small></span><span class="st">${ic('check')}</span></button>`; };
function planCal(p) {
  if (!p.dated) return `<div class="empty"><span class="big">🍃</span>Este plan es a tu ritmo, sin fechas.<br>Mirá la lista para ver qué sigue.</div>`;
  const t = today(), first = p.days[0].d.slice(0, 7), last = lastDate(p).slice(0, 7); let m = ui.cal || t.slice(0, 7); if (m < first) m = first; if (m > last) m = last; ui.cal = m;
  const [y, mo] = m.split('-').map(Number), n = new Date(y, mo, 0).getDate(), lead = (new Date(y, mo - 1, 1).getDay() + 6) % 7, ix = new Map(p.days.map((d, i) => [d.d, i]));
  let h = `<div class="calh"><button class="ibtn" data-a="calm" data-n="-1" aria-label="Mes anterior" ${m <= first ? 'disabled style="opacity:.3"' : ''}>${ic('back')}</button><b>${M_L[mo - 1]} ${y}</b><button class="ibtn" data-a="calm" data-n="1" aria-label="Mes siguiente" ${m >= last ? 'disabled style="opacity:.3"' : ''}>${ic('right')}</button></div><div class="cal">${LMV.map((d) => `<div class="hd">${D_1[d]}</div>`).join('')}${'<div></div>'.repeat(lead)}`;
  for (let i = 1; i <= n; i++) { const d = `${m}-${p2(i)}`, k = ix.get(d); if (k === undefined) { h += `<div class="no">${i}</div>`; continue; } const x = p.days[k], cols = [...new Set(x.u.map(gcol))]; h += `<button class="${dayCls(p, x)}" data-a="day" data-d="${k}" aria-label="${esc(fLong(d))}: ${esc(dayLabel(x))}">${i}<span class="ds">${cols.slice(0, 5).map((c) => `<i style="background:${c}"></i>`).join('')}</span><small>${labels(x.u, 1).slice(0, 2).map((l) => esc(l.split(';')[0])).join('<br>')}</small></button>`; }
  h += `</div><div class="pills" style="margin-top:12px">${GENRES.map((g) => `<span class="pill"><i class="dot" style="background:${g.c}"></i> ${g.n}</span>`).join('')}</div>`;
  return h;
}
function bibleMap() {
  return SECTIONS.map((s) => `<h2 class="h2">${s.n}</h2><div class="bks">${s.b.map((b) => { const v = bookPct(b), f = !!S.books[b]; return `<button class="${f ? 'full' : ''}" style="--g:${GENRES[GENRE_OF[b]].c};--p:${v * 100}%" data-a="book" data-b="${b}" aria-label="${BOOKS[b][1]}: ${pct(v)} leído">${BOOKS[b][2]}<small>${f ? '✓' : v ? pct(v) : OFF[b + 1] - OFF[b] + ' cap'}</small></button>`; }).join('')}</div>`).join('');
}

// ----- Logros -----
function vLogros(p) {
  const L = levelOf(S.xp), a = xpForLevel(L), b = xpForLevel(L + 1), k = (S.xp - a) / (b - a), st = streak(), bp = biblePct(), t = today();
  const ds = Object.keys(S.act), caps = chapCount(), w = Object.values(S.act).reduce((x, y) => x + y.w, 0);
  const ring = (r, v, c, wd) => `<circle cx="${wd / 2}" cy="${wd / 2}" r="${r}" stroke="var(--surface-2)"/><circle cx="${wd / 2}" cy="${wd / 2}" r="${r}" stroke="${c}" stroke-dasharray="${2 * Math.PI * r}" stroke-dashoffset="${2 * Math.PI * r * (1 - v)}" ${v ? '' : 'style="opacity:0"'}/>`;
  let h = topBar('Logros') + `<main class="view has-tabs"><section class="card lvl"><div class="badge"><svg viewBox="0 0 64 64">${ring(28, k, 'var(--accent)', 64)}</svg><b>${L}</b></div><div class="lvl-info"><p class="eyebrow">Nivel ${L}</p><h3>${titleOf(L)}</h3><div class="bar-xp"><i style="width:${k * 100}%"></i></div><small class="muted num-t">${num(S.xp - a)} / ${num(b - a)} XP para el nivel ${L + 1}</small></div></section>`;
  h += `<div class="stats" style="margin-top:10px"><div class="stat"><b>${st}</b><small>racha actual</small></div><div class="stat"><b>${Math.max(S.best || 0, st)}</b><small>mejor racha</small></div><div class="stat"><b>${S.shields}/3</b><small>comodines</small></div><div class="stat"><b>${num(ds.length)}</b><small>días leídos</small></div><div class="stat"><b>${num(Math.round(caps))}</b><small>capítulos</small></div><div class="stat"><b>${w / S.prefs.wpm >= 60 ? num(w / S.prefs.wpm / 60, 1) + ' h' : Math.round(w / S.prefs.wpm) + ' min'}</b><small>con la Palabra</small></div></div>`;
  h += `<h2 class="h2">📖 Toda la Biblia</h2><section class="card ring2"><div class="rg"><svg viewBox="0 0 104 104">${ring(46, bp, 'var(--gold)', 104)}</svg><b>${pct(bp)}</b></div><div><h3>${plural(Object.keys(S.books).length, 'libro')} de 66</h3><p>${bp >= 1 ? '¡La leíste entera!' : bp ? `Te faltan unas ${num(Math.ceil((TOTAL_W - bibleW()) / S.prefs.wpm / 60))} horas de lectura para terminarla.` : 'Se va llenando con cada capítulo que marcás.'}</p><button class="btn sm" style="margin-top:8px" data-a="map">Ver el mapa</button></div></section>`;
  const sh = S.jar.shelf.slice(-24), mini = (c) => `<svg viewBox="0 0 34 46" aria-hidden="true"><rect x="8" y="1" width="18" height="5" rx="2" fill="var(--accent)"/><path d="M9 8h16c4 2 6 5 6 9v20a7 7 0 01-7 7H10a7 7 0 01-7-7V17c0-4 2-7 6-9z" fill="var(--gold)" fill-opacity=".85" stroke="var(--muted)" stroke-width="1.5"/>${c.slice(0, 7).map((q, i) => `<circle cx="${9 + (i % 3) * 8}" cy="${38 - Math.floor(i / 3) * 8}" r="3.2" fill="${q}" stroke="#fff" stroke-opacity=".6"/>`).join('')}</svg>`;
  h += `<h2 class="h2">🫙 Alacena (${S.jar.full} ${S.jar.full === 1 ? 'frasco' : 'frascos'})</h2><section class="card"><div class="shelf">${sh.length ? sh.map((x) => mini(x.c)).join('') : `<p class="muted small" style="margin:0 0 14px">Cada vez que completás tu semana de ${plural(jarCap(p), 'día')} llenás un frasco y queda guardado acá.</p>`}</div></section>`;
  const start = addDays(t, -((dow(t) + 6) % 7) - 7 * 17);
  h += `<h2 class="h2">📅 Últimas 18 semanas</h2><section class="card"><div class="heat" role="img" aria-label="Días leídos en las últimas 18 semanas">${rng(0, 125).map((i) => { const d = addDays(start, i), q = S.act[d]; return `<i class="${d > t ? 'fut' : q && q.n ? (q.d ? 'l2' : 'l1') : ''}"></i>`; }).join('')}</div></section>`;
  const n = ACHIEVEMENTS.filter((x) => S.ach[x.id]).length;
  h += `<h2 class="h2">🏅 Medallas (${n}/${ACHIEVEMENTS.length})</h2><div class="ach-grid">${ACHIEVEMENTS.slice().sort((x, y) => (S.ach[y.id] ? 1 : 0) - (S.ach[x.id] ? 1 : 0)).map((x) => `<${S.ach[x.id] ? `button data-a="share" data-t="ach" data-id="${x.id}" style="text-align:left"` : 'div'} class="ach ${S.ach[x.id] ? '' : 'lock'}"><span class="e">${x.e}</span><b>${x.n}</b><small>${x.d}</small></${S.ach[x.id] ? 'button' : 'div'}>`).join('')}</div>`;
  h += `<h2 class="h2">🎨 Colores</h2><div class="swatches">${ACCENTS.map((c) => { const ok = c.lvl <= L; return `<button class="sw ${S.prefs.accent === c.id ? 'on' : ''} ${ok ? '' : 'lock'}" data-a="accent" data-id="${c.id}" ${ok ? '' : 'aria-disabled="true"'}><i style="background:${c.c}"></i><span>${c.n}${ok ? '' : `<br><small class="muted">Nivel ${c.lvl}</small>`}</span></button>`; }).join('')}</div>`;
  return h + '</main>' + tabBar();
}

// ----- Amigos -----
function vAmigos(p) {
  const v = pick(VERSES.filter((x) => x[2] === 'amigo'), dayNo(today())), t = today(), nx = nextFriend();
  let h = topBar('Amigos') + `<main class="view has-tabs"><blockquote class="verse card"><p>“${v[0]}”</p><cite>${v[1]}</cite></blockquote><h2 class="h2">🤝 A quién le rindo cuentas</h2>`;
  h += S.friends.length ? `<div class="list">${S.friends.map((f) => `<div class="fr"><span class="av">${esc(f.n.trim().charAt(0).toUpperCase())}</span><button class="meta" style="background:none;border:0;padding:0;text-align:left" data-a="friend" data-id="${f.id}"><b>${esc(f.n)}</b><small>${f.last === t ? 'Le avisaste hoy' : S.prefs.auto && S.friends.length > 1 && f === nx ? (toldToday() ? 'La próxima le toca' : 'Hoy le toca') : f.last ? `Último aviso: ${fDay(f.last)}` : '+' + esc(f.p)}</small></button><a class="btn sm ${f.last === t ? 'sent' : 'wa'}" style="min-height:44px" href="${esc(waUrl(f.p, message(p, 'cuentas', f)))}" target="_blank" rel="noopener" data-a="sent" data-id="${f.id}">${ic('wa')} Avisar</a></div>`).join('')}</div>` : '<div class="empty card"><span class="big">🤝</span>Sumá a alguien de confianza y avisale por WhatsApp con un toque cuando termines de leer.</div>';
  h += `<button class="btn block ${S.friends.length ? '' : 'primary'}" data-a="friend">${ic('plus')} Agregar amigo</button>`;
  if (S.friends.length) h += `<section class="card" style="padding:4px 16px;margin-top:10px">${autoCtl()}</section>`;
  h += `<h2 class="h2">🖼️ Compartir</h2><div class="list"><button class="row" data-a="share" data-t="dia"><span class="ico">📣</span><span class="meta"><b>Mi progreso, con imagen</b><small>Para un grupo, un estado o quien quieras</small></span><span class="go">${ic('right')}</span></button><button class="row" data-a="invite"><span class="ico">💌</span><span class="meta"><b>Invitar a mi plan</b><small>Que otra persona lea lo mismo que vos</small></span><span class="go">${ic('right')}</span></button></div>`;
  h += `<h2 class="h2">✍️ Mis mensajes</h2><div class="chips">${MSG.map((m) => `<button class="chip ${ui.msg === m.id ? 'on' : ''}" data-a="msgt" data-id="${m.id}">${m.n}</button>`).join('')}</div><section class="card"><label for="msgtx">Texto del mensaje<textarea id="msgtx" rows="6" data-i="msg">${esc(tplText(ui.msg))}</textarea></label><p class="note">Tocá para insertar un dato que se completa solo:</p><div class="pills" style="margin:8px 0 14px">${[['amigo', 'Nombre del amigo'], ['dia', 'Día'], ['lectura', 'Lectura'], ['pct_plan', '% del plan'], ['pct_biblia', '% de la Biblia'], ['racha', 'Racha'], ['progreso', 'Link con mi progreso'], ...(S.goal ? [['objetivo', 'Mi objetivo']] : [])].map(([k, n]) => `<button class="pill acc" style="border:0;min-height:36px" data-a="ins" data-k="${k}">${n}</button>`).join('')}</div><p class="note" style="margin-bottom:6px">Así lo va a ver tu amigo:</p><div class="bubble" id="msgpv">${esc(message(p, ui.msg, S.friends[0] || { n: 'Amigo' }))}</div><button class="btn sm ghost" id="msgrs" style="margin-top:10px;min-height:44px" data-a="msgreset" ${S.msgs[ui.msg] ? '' : 'hidden'}>Volver al texto original</button></section>`;
  return h + '</main>' + tabBar();
}

// ----- Ajustes -----
const canPush = () => ENV === 'web' && 'Notification' in self && 'serviceWorker' in navigator && 'periodicSync' in (self.ServiceWorkerRegistration || {}).prototype;
const verOptions = () => VERSIONS.map((v) => `<option value="${v.id}" ${S.prefs.ver === v.id ? 'selected' : ''}>${v.a} · ${v.n}</option>`).join('');
function vAjustes(p) {
  const P = S.prefs, chk = (f, n, s) => `<label class="ctl" style="flex-direction:row;color:var(--text);font-size:16px"><span>${n}${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" id="c_${f}" data-i="chk" data-f="${f}" ${P[f] ? 'checked' : ''} style="width:26px;height:26px;min-height:0;accent-color:var(--accent);flex:none"></label>`;
  let h = topBar('Ajustes', 'back') + `<main class="view" style="padding-bottom:calc(60px + var(--sb))"><div class="form"><label for="nm">Tu nombre<input id="nm" data-i="name" value="${esc(S.name)}" placeholder="¿Cómo te llamás?" autocomplete="given-name" maxlength="40"></label><label for="gl">Mi objetivo<input id="gl" data-i="goal" value="${esc(S.goal)}" placeholder="Por ejemplo: leer toda la Biblia" autocomplete="off" maxlength="80"></label><label for="ver">Biblia para abrir en YouVersion<select id="ver" data-i="ver">${verOptions()}</select></label></div>`;
  h += `<h2 class="h2">📖 Pasajes</h2>${grpHtml()}<h2 class="h2">🤝 Rendir cuentas</h2><section class="card" style="padding:4px 16px">${autoCtl()}</section>${S.friends.length ? '' : `<button class="btn block" data-a="friend">${ic('plus')} Agregar amigo</button>`}`;
  h += `<h2 class="h2">⏱️ Mi ritmo de lectura</h2><div class="seg">${[[150, 'Tranquilo'], [200, 'Normal'], [260, 'Rápido']].map(([w, n]) => `<button class="${P.wpm === w ? 'on' : ''}" data-a="wpm" data-n="${w}">${n}</button>`).join('')}</div><p class="note">Se usa para calcular los minutos de cada lectura.</p>`;
  if (p) h += `<h2 class="h2">🔔 Recordatorio</h2><section class="card"><label for="hour">Hora para leer<input type="time" id="hour" data-i="hour" value="${P.hour}"></label><a class="btn block primary" href="${esc(gcalUrl(p))}" target="_blank" rel="noopener" id="gcal">${ic('bell')} Agregar a Google Calendar</a>${ENV === 'claude' ? '' : `<button class="btn block" data-a="ics">${ic('cal')} Descargar para otro calendario (.ics)</button>`}<p class="note">El aviso te lo manda tu calendario, así suena aunque Miel esté cerrada.${ENV === 'claude' ? '' : ' El archivo .ics trae cada día con su lectura.'}</p>${canPush() ? `<button class="btn block" data-a="push">${ic('bell')} ${S.prefs.push ? 'Desactivar avisos del teléfono' : 'Avisarme si me atraso'}</button><p class="note">Con la app instalada en Android. El teléfono elige el momento, no es una hora exacta.</p>` : ''}</section>`;
  h += `<h2 class="h2">🎛️ Aplicación</h2><section class="card" style="padding:4px 16px"><div class="ctl"><span>Tema</span><div class="seg" style="width:180px"><button class="${P.theme === 'dark' ? 'on' : ''}" data-a="theme" data-k="dark">Oscuro</button><button class="${P.theme === 'light' ? 'on' : ''}" data-a="theme" data-k="light">Claro</button></div></div>${chk('sound', 'Sonidos')}${chk('vibrate', 'Vibración')}${chk('motion', 'Animaciones')}${chk('quotes', 'Versículo al abrir')}</section>`;
  h += `<h2 class="h2">💾 Mi progreso</h2><section class="card"><p class="m0 small muted">Todo se guarda solo en este dispositivo. ${S.bk ? `Última copia: ${fDay(toYmd(new Date(S.bk)))}.` : 'Todavía no hiciste ninguna copia.'}</p>${ENV === 'claude' ? '' : `<button class="btn block primary" data-a="bkFile">${ic('download')} Guardar copia</button>`}${ENV === 'local' ? `<button class="btn block" data-a="bkHtml">${ic('share')} App con mi progreso adentro (.html)</button>` : ''}<button class="btn block ${ENV === 'claude' ? 'primary' : ''}" data-a="bkCode">${ic('copy')} Copiar como texto</button><button class="btn block" data-a="import">${ic('upload')} Traer una copia</button>${ui.old ? `<button class="btn block" data-a="undoUp">${ic('back')} Volver a la copia automática del ${fDay(toYmd(new Date(ui.old.t)))}</button>` : ''}<p class="note">Para pasar a otro celular: copiá el texto, mandátelo por WhatsApp y pegalo en “Traer una copia”.</p></section>`;
  h += `<button class="btn block" style="margin-top:26px" data-a="tour">Ver la guía de configuración</button><button class="btn block danger ghost" data-a="wipe">${ic('trash')} Borrar todo y empezar de cero</button><p class="muted small center" style="margin-top:18px">Miel ${VERSION} · funciona sin conexión<br>«Dulces más que miel, y que la que destila del panal». Salmo 19:10<br>Versículos en la app: Reina-Valera 1909 (dominio público)</p>`;
  return h + '</main>';
}

// ----- Piezas que se usan en Ajustes, Amigos y la guía -----
const ckb = 'width:26px;height:26px;min-height:0;accent-color:var(--accent);flex:none';
const autoCtl = () => `<label class="ctl" style="flex-direction:row;color:var(--text);font-size:16px"><span>Abrir su chat al terminar el día<small>Se abre WhatsApp con el mensaje listo y vos tocás enviar.${S.friends.length > 1 ? ' Se turnan: hoy uno, mañana el siguiente.' : ''}</small></span><input type="checkbox" id="c_auto" data-i="chk" data-f="auto" ${S.prefs.auto ? 'checked' : ''} style="${ckb}"></label>`;
const grpHtml = () => `<div class="list" role="radiogroup">${optB('grp', S.prefs.grp !== 'junto', ic('list'), 'Separados', 'Génesis 1, Génesis 2, Génesis 3. Marcás cada capítulo', 'data-k="sep"')}${optB('grp', S.prefs.grp === 'junto', ic('book'), 'Juntos', 'Génesis 1 al 3. Marcás todo de una vez', 'data-k="junto"')}</div>`;
function seqHtml(q, books, a, lock) { // orden de los géneros, con repetidos si se quiere
  const G = (id) => GENRES.find((g) => g.id === id), has = seqFor({ scope: 'partes', books });
  return `<div class="list sq">${q.map((id, i) => { const g = G(id), keep = q.length < 2 || (lock && q.filter((x) => x === id).length < 2); return `<div class="sqi ${has.includes(id) ? '' : 'off'}" style="--g:${g.c}"><i>${i + 1}</i><b>${g.e} ${g.n}</b><button class="ibtn sm" data-a="${a}" data-k="up" data-n="${i}" aria-label="Subir ${g.n}" ${i ? '' : 'disabled'}><span style="transform:rotate(180deg);display:grid">${ic('down')}</span></button><button class="ibtn sm" data-a="${a}" data-k="dn" data-n="${i}" aria-label="Bajar ${g.n}" ${i < q.length - 1 ? '' : 'disabled'}>${ic('down')}</button><button class="ibtn sm" data-a="${a}" data-k="rm" data-n="${i}" aria-label="Sacar ${g.n}" ${keep ? 'disabled' : ''}>${ic('x')}</button></div>`; }).join('')}</div>${q.length < 16 ? `<p class="q2s" style="margin-top:12px">Sumar otra vez:</p><div class="chips wrap">${GENRES.filter((g) => has.includes(g.id)).map((g) => `<button class="chip" data-a="${a}" data-k="add" data-g="${g.id}">+ ${g.n}</button>`).join('')}</div>` : ''}`;
}

// ----- Guía inicial -----
const tourDone = () => store.get(TOUR) === '1';
function vTour() {
  const n = ui.t.s, N = ['Vos', 'Objetivo', 'Amigos', 'Pasajes'], own = S.goal && !GOALS.some((g) => g.n === S.goal);
  let h = `<header class="top"><span class="brand">${LOGO}</span><h1 class="ttl">Miel</h1><button class="btn sm ghost" style="min-height:44px" data-a="tourEnd" data-k="skip">Saltar</button></header><main class="view has-wbar"><div class="steps">${N.map((x, i) => `<button class="${i + 1 === n ? 'on' : i + 1 < n ? 'past' : ''}" data-a="tourGo" data-n="${i + 1}" ${i + 1 === n ? 'aria-current="step"' : ''}>${x}</button>`).join('')}</div>`;
  if (n === 1) h += `<div class="welcome">${LOGO}<h1>${S.plans.length ? 'Configurá Miel' : 'Te damos la bienvenida'}</h1><p>Son cuatro pasos cortos. Podés saltarlos y cambiar todo después en Ajustes.</p></div><div class="form"><label for="t_n">¿Cómo te llamás?<input id="t_n" data-i="name" value="${esc(S.name)}" placeholder="Tu nombre" autocomplete="given-name" maxlength="40"></label></div>${S.plans.length ? '' : `<button class="btn block ghost" style="margin-top:16px" data-a="import">${ic('upload')} Ya uso Miel: traer mi progreso</button>`}`;
  if (n === 2) h += `<h2 class="q">¿Cuál es tu objetivo${S.name ? ', ' + esc(S.name.split(' ')[0]) : ''}?</h2><p class="qs">Lo vas a ver en la pantalla de hoy, para no perderlo de vista.</p><div class="list" role="radiogroup">${GOALS.map((g) => optB('goalSet', S.goal === g.n, g.e, g.n, g.d, `data-id="${g.id}"`)).join('')}</div><label for="t_g" style="margin-top:16px">O escribilo con tus palabras<input id="t_g" data-i="goal" value="${own ? esc(S.goal) : ''}" placeholder="Mi objetivo es…" autocomplete="off" maxlength="80"></label>`;
  if (n === 3) h += `<h2 class="q">¿A quién le vas a rendir cuentas?</h2><p class="qs">Elegí a una o más personas de confianza. Cuando termines de leer, les avisás por WhatsApp.</p>${S.friends.length ? `<div class="list">${S.friends.map((f) => `<div class="fr"><span class="av">${esc(f.n.trim().charAt(0).toUpperCase())}</span><span class="meta"><b>${esc(f.n)}</b><small>+${esc(f.p)}</small></span><button class="btn sm" style="min-height:44px" data-a="friend" data-id="${f.id}">Editar</button></div>`).join('')}</div>` : ''}<button class="btn block ${S.friends.length ? '' : 'primary'} lg" data-a="friend">${ic('plus')} Agregar ${S.friends.length ? 'otra persona' : 'a alguien'}</button>${S.friends.length ? `<section class="card" style="padding:4px 16px;margin-top:14px">${autoCtl()}</section>` : ''}`;
  if (n === 4) h += `<h2 class="q">¿Cómo querés ver los pasajes?</h2><p class="qs">Cuando toca leer varios capítulos seguidos.</p>${grpHtml()}`;
  return h + `</main><div class="wbar"><div><button class="btn lg" data-a="tourGo" data-n="${n - 1}" ${n > 1 ? '' : 'hidden'}>Atrás</button><button class="btn primary lg" style="flex:1" data-a="${n < 4 ? 'tourGo' : 'tourEnd'}" data-n="${n + 1}">${n < 4 ? 'Seguir' : S.plans.length ? 'Listo' : 'Elegir mi plan'}</button></div></div>`;
}

// ----- Crear plan -----
function vNuevo() {
  const w = ui.w;
  if (!w) {
    const first = !S.plans.length;
    return topBar(first ? 'Miel' : 'Nuevo plan', first ? '' : 'back') + `<main class="view" style="padding-bottom:calc(50px + var(--sb))">${first ? `<div class="welcome">${LOGO}<h1>Tu plan de lectura,<br>a tu medida</h1><p>Elegí uno ya armado o hacé el tuyo en cuatro pasos. Después lo seguís desde acá, día por día.</p><p class="sweet">“Dulces más que miel, y que la que destila del panal.”<br><b>Salmo 19:10</b></p></div>` : ''}<button class="opt hl" data-a="tpl" data-id=""><span class="e">🛠️</span><span class="meta"><b>Armar el mío</b><small>Elegí qué leer, cada cuánto y en cuánto tiempo</small></span>${ic('right')}</button><h2 class="h2">Planes listos</h2><div class="list">${TEMPLATES.map((t) => { const gl = GOALS.find((x) => x.n === S.goal), fit = gl && gl.t.includes(t.id); return `<button class="opt ${t.by ? 'hl' : ''}" data-a="tpl" data-id="${t.id}"><span class="e">${t.e}</span><span class="meta">${t.by || fit ? `<span class="eyebrow" style="margin:0 0 2px">${t.by ? 'Recomendado' : ''}${t.by && fit ? ' · ' : ''}${fit ? 'Va con tu objetivo' : ''}</span>` : ''}<b>${t.n}</b><small>${t.d}</small>${t.by ? `<small class="by">Por ${t.by}</small>` : ''}</span></button>`; }).join('')}</div><button class="btn block ghost" style="margin-top:16px" data-a="import">${ic('upload')} Traer mi progreso o una invitación</button></main>`;
  }
  const c = w.c, st = w.step, pv = preview(c);
  if (c.mode === 'fijo') return vFijo(c, pv);
  const N = ['Qué', 'Cómo', 'Cuándo', 'Listo'];
  let h = topBar('Nuevo plan', 'wback') + `<main class="view has-wbar"><div class="steps">${N.map((n, i) => `<button class="${i + 1 === st ? 'on' : i + 1 < st ? 'past' : ''}" data-a="wstep" data-n="${i + 1}" ${i + 1 === st ? 'aria-current="step"' : ''}>${n}</button>`).join('')}</div>`;
  h += [wQue, wComo, wCuando, wListo][st - 1](c, pv);
  h += `</main><div class="wbar"><div><span class="live" id="live">${liveTxt(pv)}</span><button class="btn primary lg" data-a="${st < 4 ? 'wnext' : 'wmake'}" ${pv ? '' : 'disabled'}>${st < 4 ? 'Seguir' : 'Crear plan'}</button></div></div>`;
  return h;
}
function preview(c) {
  try { const p = buildPlan(c, S.prefs.wpm); if (!p) return null; const w = p.days.map(dayW), t = w.reduce((a, b) => a + b, 0); return { p, avg: t / w.length, max: Math.max(...w), min: Math.min(...w), n: p.days.length, end: p.days[p.days.length - 1].d, tot: t, ch: p.days.reduce((a, d) => a + d.u.length, 0) / p.days.length }; } catch (e) { console.error(e); return null; }
}
const liveTxt = (v) => (v ? `<b>≈ ${fmtMin(mins(v.avg))} por día</b><small>${plural(v.n, 'día')} de lectura · termina ${fShort(v.end, 1)}</small>` : '<b>Falta elegir</b><small>Marcá al menos un libro y un día</small>');
const optB = (a, on, e, n, d, x = '') => `<button class="opt ${on ? 'on' : ''}" data-a="${a}" ${x} role="radio" aria-checked="${on}"><span class="e">${e}</span><span class="meta"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><span class="rad">${ic('check')}</span></button>`;
const swB = (a, on, e, n, d, x = '') => optB(a, on, e, n, d, x).replace('role="radio" aria-checked', 'aria-pressed').replace('class="rad"', 'class="rad" style="border-radius:8px"');
const stepper = (a, v, x = '') => `<div class="stepper"><button class="btn" data-a="${a}" data-n="-1" ${x} aria-label="Menos">−</button><b>${v}</b><button class="btn" data-a="${a}" data-n="1" ${x} aria-label="Más">+</button></div>`;

function vFijo(c, v) {
  const t = today(), nextMon = addDays(t, ((8 - dow(t)) % 7) || 7), ny = `${+t.slice(0, 4) + 1}-01-01`, d1 = v && v.p.days[0];
  const st = [[t, 'Hoy'], [addDays(t, 1), 'Mañana'], [nextMon, 'El lunes'], [ny, '1 de enero']].filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i);
  let h = topBar('Nuevo plan', 'wback') + `<main class="view has-wbar"><h2 class="q">Lectura cronológica con Salmos y Sapienciales todos los días</h2><p class="qs">${EDA.nombre}, por <b style="color:var(--text)">${EDA.autor}</b></p>`;
  h += `<div class="list">${[['📜', 'Historia bíblica', 'El relato que avanza día a día, desde la creación hasta el Apocalipsis'], ['🎵', 'Salmos', 'Una porción breve para orar'], ['💡', 'Sapienciales', 'Uno o dos consejos de Proverbios, Eclesiastés o Cantares para meditar durante la jornada']].map((x) => `<div class="row"><span class="ico">${x[0]}</span><span class="meta wr"><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div>`;
  h += `<div class="row2" style="margin-top:10px"><button class="btn" data-a="edaInfo">Leer la explicación</button><a class="btn wa" href="${EDA.canal}" target="_blank" rel="noopener">${ic('wa')} Canal del plan</a></div>`;
  h += `<h3 class="q2">¿Con fechas o a tu ritmo?</h3><div class="list" style="margin-top:8px" role="radiogroup">${optB('dated', !c.dated, '🍃', 'A mi ritmo', 'Así lo propone el autor: numerado por días. Si un día no podés, retomás donde lo dejaste', 'data-k="0"')}${optB('dated', !!c.dated, '📅', 'Con fechas', 'Cada día queda en el calendario y te aviso si te atrasás', 'data-k="1"')}</div>`;
  h += `<h3 class="q2">¿Qué días vas a leer?</h3><p class="q2s">Los días libres no cortan la racha.</p>${dayToggle(c.days, 'wd')}`;
  h += `<h3 class="q2">¿Desde cuándo?</h3><div class="chips wrap" style="margin-top:8px">${st.map(([d, n]) => `<button class="chip ${c.start === d ? 'on' : ''}" data-a="wst" data-d="${d}">${n}</button>`).join('')}</div><input type="date" id="w_start" aria-label="Fecha de inicio" data-i="wstart" value="${c.start}">`;
  if (v) h += `<h2 class="h2">Primeros días</h2><section class="card" style="padding:4px 16px"><ul class="pv">${v.p.days.slice(0, 6).map((d, i) => `<li><span>Día ${i + 1}</span><b>${d.u.map((u) => esc(FIX[u[3]].txt)).join('<br>')}</b><small>${mins(dayW(d))} min</small></li>`).join('')}</ul></section>`;
  h += `<label for="w_ver" style="margin-top:20px">Biblia para abrir en YouVersion<select id="w_ver" data-i="ver">${verOptions()}</select></label>${edaFoot()}`;
  return h + `</main><div class="wbar"><div><span class="live" id="live">${v ? `<b>≈ ${fmtMin(mins(v.avg))} por día</b><small>365 días${c.dated ? ` · termina ${fShort(v.end, 1)}` : ' · a tu ritmo'}</small>` : liveTxt(v)}</span><button class="btn primary lg" data-a="wmake" ${v ? '' : 'disabled'}>Empezar</button></div></div>`;
}
function wQue(c) {
  const bs = new Set(c.books), sc = (k) => c.scope === k;
  let h = `<h2 class="q">¿Qué querés leer?</h2><p class="qs">Podés elegir todo o solo algunas partes.</p><div class="list" role="radiogroup">${optB('scope', sc('todo'), '📖', 'Toda la Biblia', '66 libros, 1.189 capítulos', 'data-k="todo"')}${optB('scope', sc('nt'), '✝️', 'Solo el Nuevo Testamento', 'De Mateo a Apocalipsis', 'data-k="nt"')}${optB('scope', sc('at'), '📜', 'Solo el Antiguo Testamento', 'De Génesis a Malaquías', 'data-k="at"')}${optB('scope', sc('partes'), '🧩', 'Elegir las partes', 'Secciones o libros sueltos', 'data-k="partes"')}</div>`;
  if (sc('partes')) {
    h += `<h3 class="q2">Tocá lo que quieras incluir</h3><p class="q2s">Con la flecha elegís libro por libro.</p><div class="list">${SECTIONS.map((s) => { const n = s.b.filter((b) => bs.has(b)).length, op = w_open(s.id); return `<div><div class="secb ${n === s.b.length ? 'on' : n ? 'some' : ''}"><button class="opt" data-a="sec" data-id="${s.id}" aria-pressed="${n === s.b.length}"><span class="meta"><b>${s.n}</b><small>${n && n < s.b.length ? `${n} de ${s.b.length} libros` : s.b.length > 1 ? s.b.length + ' libros' : (OFF[s.b[0] + 1] - OFF[s.b[0]]) + ' capítulos'}</small></span></button>${s.b.length > 1 ? `<button class="ibtn" data-a="secop" data-id="${s.id}" aria-label="Ver libros de ${s.n}" aria-expanded="${op}" style="${op ? 'transform:rotate(180deg)' : ''}">${ic('down')}</button>` : ''}</div>${op ? `<div class="chips wrap">${s.b.map((b) => `<button class="chip ${bs.has(b) ? 'on' : ''}" data-a="bk" data-b="${b}" aria-pressed="${bs.has(b)}">${BOOKS[b][1]}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`;
  }
  const gs = [...new Set(cfgBooks(c).map(groupOf))], ord = ['AT', 'NT', 'SAL', 'PRO'].filter((g) => gs.includes(g));
  if (ord.length && c.mode !== 'listas') h += `<h3 class="q2">¿Cuántas veces?</h3><p class="q2s">Por ejemplo, la Biblia entera una vez y el Nuevo Testamento dos.</p><section class="card" style="padding:4px 14px">${ord.map((g) => `<div class="ctl"><span>${g === 'AT' ? 'Antiguo Testamento' : GN[g]}</span>${stepper('times', c.times[g], `data-g="${g}"`)}</div>`).join('')}</section>`;
  return h;
}
const w_open = (id) => !!(ui.w.open || {})[id];
const dayToggle = (days, a) => `<div class="days">${LMV.map((d) => `<button class="${days.includes(d) ? 'on' : ''}" data-a="${a}" data-n="${d}" aria-pressed="${days.includes(d)}" aria-label="${D_L[d]}">${D_1[d]}</button>`).join('')}</div>`;
function matrixHtml(m, books, a = 'mx') {
  const gs = GENRES.filter((g) => g.b.some((b) => books.includes(b)));
  return `<table class="mx"><thead><tr>${LMV.map((d) => `<th scope="col">${D_1[d]}</th>`).join('')}</tr></thead><tbody>${gs.map((g) => `<tr class="gr"><th colspan="7">${g.e} ${g.n}</th></tr><tr style="--g:${g.c}">${LMV.map((d) => { const on = (m[g.id] || []).includes(d); return `<td><button class="${on ? 'on' : ''}" data-a="${a}" data-g="${g.id}" data-n="${d}" aria-pressed="${on}" aria-label="${g.n} el ${D_L[d]}">${on ? '✓' : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}
function wComo(c, pv) {
  const D = c.daily, hasAT = cfgBooks(c).some((b) => b < 39); let h = '';
  if (c.mode === 'listas') return `<h2 class="q">Diez listas a la vez</h2><p class="qs">Un capítulo por día de cada lista. Cuando una termina, vuelve a empezar, así cada día cruza partes distintas de la Biblia.</p><div class="list">${LISTAS.map(([n, b]) => `<div class="row"><span class="meta"><b>${n}</b><small>${b.reduce((a, x) => a + OFF[x + 1] - OFF[x], 0)} capítulos</small></span></div>`).join('')}</div><button class="btn block" data-a="mode" data-k="libre">Prefiero armarlo de otra forma</button>`;
  h += `<h2 class="q">¿Cómo lo querés recorrer?</h2><p class="qs">El orden cambia mucho la experiencia.</p><div class="list" role="radiogroup">${optB('mode', c.mode === 'libre', '➡️', 'Libro por libro', 'Avanzás en orden, un poco cada día', 'data-k="libre"')}${optB('mode', c.mode === 'genero', '🎨', 'Un género por vez', 'Ley, historia, salmos, evangelios… cada lectura, un tipo de libro distinto', 'data-k="genero"')}</div>`;
  if (c.mode === 'genero') {
    const miss = pv ? pv.p.missing : [];
    h += `<div class="seg" style="margin-top:14px"><button class="${c.seq ? 'on' : ''}" data-a="gm" data-k="seq">En secuencia</button><button class="${c.seq ? '' : 'on'}" data-a="gm" data-k="fijo">Día fijo</button></div>`;
    if (c.seq) h += `<h3 class="q2">¿En qué orden?</h3><p class="q2s">Cada lectura toca el que sigue, sea el día que sea. Si un día no leés, nada se junta: la próxima vez retomás donde ibas.</p>${miss.length ? `<p class="warn">Sin lugar en la secuencia: ${miss.join(', ')}. Si lo dejás así, no se incluye.</p>` : ''}${seqHtml(c.seq, cfgBooks(c), 'sq')}<div class="row2" style="margin-top:10px"><button class="btn sm" style="min-height:44px" data-a="sqAuto" data-k="1">Uno de cada uno</button><button class="btn sm" style="min-height:44px" data-a="sqAuto" data-k="12">Emparejar minutos</button></div>`;
    else h += `<h3 class="q2">¿Qué día leés cada género?</h3><p class="q2s">Marcá los días que quieras. Un género puede ir más de un día, y un día puede tener más de uno.</p>${miss.length ? `<p class="warn">Sin día todavía: ${miss.join(', ')}. Si lo dejás así, no se incluye.</p>` : ''}<section class="card" style="padding:12px 10px">${matrixHtml(c.matrix, cfgBooks(c))}</section><div class="row2" style="margin-top:10px"><button class="btn sm" style="min-height:44px" data-a="mxauto" data-k="7">Repartir en 7 días</button><button class="btn sm" style="min-height:44px" data-a="mxauto" data-k="5">De lunes a viernes</button></div>`;
    if (pv) { const mm = GENRES.map((g) => { const k = pv.p.tracks.findIndex((t) => t.g === g.id); if (k < 0) return null; const q = pv.p.days.filter((d) => d.u.some((u) => u[0] === k)); return q.length ? [g, q.reduce((a, d) => a + d.u.filter((u) => u[0] === k).reduce((x, u) => x + uW(u), 0), 0) / q.length] : null; }).filter(Boolean); const top = Math.max(...mm.map((x) => x[1])); h += `<h3 class="q2">Minutos por día de cada género</h3><p class="q2s">${c.seq ? 'Si alguno queda muy largo, repetilo en la secuencia o tocá “Emparejar minutos”.' : 'Si alguno queda muy largo, sumale un día.'}</p><section class="card">${mm.map(([g, v]) => `<div class="pl" style="margin-top:8px"><span>${g.n}</span><b>${mins(v)} min</b></div><div class="bar-xp" style="margin:4px 0 0"><i style="width:${(v / top) * 100}%;background:${g.c}"></i></div>`).join('')}</section>`; }
  } else {
    const O = [['trad', 'El de la Biblia'], ['crono', 'Cronológico'], ...(hasAT ? [['tanaj', 'Hebreo (Tanaj)']] : []), ['escrito', 'Como se escribió el NT'], ['reves', 'Del final al principio']];
    const X = { trad: 'Como aparecen los libros en tu Biblia.', crono: 'En el orden aproximado en que pasaron los hechos.', tanaj: 'Ley, Profetas y Escritos: así ordena los libros la Biblia hebrea.', escrito: 'Las cartas y evangelios en el orden aproximado en que se escribieron.', reves: 'Empezás por el último libro y vas hacia atrás.' };
    h += `<h3 class="q2">¿En qué orden?</h3><div class="chips wrap" style="margin-top:8px">${O.map(([k, n]) => `<button class="chip ${c.order === k ? 'on' : ''}" data-a="order" data-k="${k}" aria-pressed="${c.order === k}">${n}</button>`).join('')}</div><p class="note" style="margin-top:0">${X[c.order]}</p>`;
  }
  h += `<h3 class="q2">Además, todos los días quiero algo de…</h3><p class="q2s">Se suma a tu lectura principal.</p><div class="list">`;
  if (c.scope !== 'nt') h += swB('daily', !!D.NT, '✝️', 'Nuevo Testamento', 'Un poco cada día, repartido en todo el plan', 'data-g="NT"');
  h += swB('daily', !!D.SAL, '🎵', 'Salmos', '', 'data-g="SAL"');
  if (D.SAL && c.times.SAL < 2) h += `<div class="sub"><div class="seg"><button class="${c.salMode === 'uno' ? 'on' : ''}" data-a="salm" data-k="uno">Un salmo por día</button><button class="${c.salMode !== 'uno' ? 'on' : ''}" data-a="salm" data-k="rep">Repartidos</button></div><p class="note">${c.salMode === 'uno' ? 'Al terminar los 150 vuelven a empezar.' : 'Una sola vuelta, en porciones cortas hasta el final del plan.'}</p></div>`;
  h += swB('daily', !!D.PRO, '💡', 'Proverbios', '', 'data-g="PRO"');
  if (D.PRO && c.times.PRO < 2) h += `<div class="sub"><div class="seg"><button class="${c.proMode === 'dia' ? 'on' : ''}" data-a="prom" data-k="dia">El de la fecha</button><button class="${c.proMode !== 'dia' ? 'on' : ''}" data-a="prom" data-k="rep">Repartidos</button></div><p class="note">${c.proMode === 'dia' ? 'El día 14, Proverbios 14. Da una vuelta por mes.' : 'Unos versículos por día, una sola vuelta en todo el plan.'}</p></div>`;
  h += `</div><details class="mon" style="margin-top:22px" ${ui.w.adv ? 'open' : ''} data-adv><summary>${ic('down')}Más opciones</summary><section class="card" style="margin-top:8px;padding:4px 14px"><div class="ctl"><span>Repartir por<small>Tiempo parejo o misma cantidad de capítulos</small></span><div class="seg" style="width:172px;flex:none"><button class="${c.by === 'tiempo' ? 'on' : ''}" data-a="by" data-k="tiempo">Tiempo</button><button class="${c.by === 'cap' ? 'on' : ''}" data-a="by" data-k="cap">Capítulos</button></div></div><label class="ctl" style="flex-direction:row;color:var(--text);font-size:16px"><span>Cortar capítulos muy largos<small>Por ejemplo, el Salmo 119 en varios días</small></span><input type="checkbox" id="w_cut" data-i="wchk" data-f="cut" ${c.cut ? 'checked' : ''} style="width:26px;height:26px;min-height:0;accent-color:var(--accent);flex:none"></label>${hasAT && c.mode === 'libre' ? `<label class="ctl" style="flex-direction:row;color:var(--text);font-size:16px"><span>Dos lecturas del Antiguo por día<small>Una desde Génesis y otra desde la mitad</small></span><input type="checkbox" id="w_lanes" data-i="wchk" data-f="lanes" ${c.lanes ? 'checked' : ''} style="width:26px;height:26px;min-height:0;accent-color:var(--accent);flex:none"></label>` : ''}</section></details>`;
  return h;
}
const DURS = [[30, '30 días'], [90, '90 días'], [182, '6 meses'], [365, '1 año'], [730, '2 años'], [1095, '3 años']];
function wCuando(c) {
  const t = today(), du = c.dur, pace = du.k === 'min' || du.k === 'cap', nextMon = addDays(t, ((8 - dow(t)) % 7) || 7), ny = `${+t.slice(0, 4) + 1}-01-01`;
  const st = [[t, 'Hoy'], [addDays(t, 1), 'Mañana'], [nextMon, 'El lunes'], [ny, '1 de enero']].filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i);
  let h = `<h2 class="q">¿Cuándo vas a leer?</h2><p class="qs">Los días libres no cortan la racha.</p>`;
  if (c.mode === 'genero' && !c.seq) h += `<div class="card"><b>${LMV.filter((d) => cfgDays(c, buildTracks(c)).includes(d)).map((d) => D_S[d]).join(', ') || 'Ningún día'}</b><p class="small muted m0">Los días salen del cuadro de géneros.</p><button class="btn sm" style="margin-top:10px;min-height:44px" data-a="wstep" data-n="2">Cambiar el cuadro</button></div>`;
  else h += `${dayToggle(c.days, 'wd')}<div class="chips wrap" style="margin-top:10px"><button class="chip ${c.days.length === 7 ? 'on' : ''}" data-a="wdq" data-k="7">Todos los días</button><button class="chip ${c.days.length === 5 && !c.days.includes(0) && !c.days.includes(6) ? 'on' : ''}" data-a="wdq" data-k="5">Sin fines de semana</button><button class="chip ${c.days.length === 6 && !c.days.includes(0) ? 'on' : ''}" data-a="wdq" data-k="6">Domingo libre</button></div>`;
  h += `<h3 class="q2">¿Desde cuándo?</h3><div class="chips wrap" style="margin-top:8px">${st.map(([d, n]) => `<button class="chip ${c.start === d ? 'on' : ''}" data-a="wst" data-d="${d}">${n}</button>`).join('')}</div><input type="date" id="w_start" aria-label="Fecha de inicio" data-i="wstart" value="${c.start}">`;
  h += `<h3 class="q2">¿Cuánto querés que dure?</h3><div class="seg top-seg" style="margin-top:8px"><button class="${!pace ? 'on' : ''}" data-a="durk" data-k="dias">En cuánto tiempo</button><button class="${pace ? 'on' : ''}" data-a="durk" data-k="min">Cuánto por día</button></div>`;
  if (!pace) h += `<div class="chips wrap">${DURS.map(([n, l]) => `<button class="chip ${du.k === 'dias' && (du.n === n || (n === 365 && du.n === 364)) ? 'on' : ''}" data-a="dur" data-n="${n}">${l}</button>`).join('')}<button class="chip ${du.k === 'fecha' ? 'on' : ''}" data-a="durf">Hasta una fecha</button></div>${du.k === 'fecha' ? `<label for="w_end">Fecha de cierre<input type="date" id="w_end" data-i="wend" value="${du.d}" min="${c.start}"></label>` : `<label for="w_n">Cantidad de días<input type="number" inputmode="numeric" id="w_n" data-i="wn" min="1" max="3650" value="${du.n}"></label>`}`;
  else { const cp = du.k === 'cap'; h += `<div class="chips wrap"><button class="chip ${cp ? '' : 'on'}" data-a="durk" data-k="min">Minutos</button><button class="chip ${cp ? 'on' : ''}" data-a="durk" data-k="cap">Capítulos</button></div><section class="card"><div class="ctl" style="padding:0;border:0"><span>${cp ? 'Capítulos por día' : 'Minutos por día'}</span>${stepper('pace', du.n)}</div><input type="range" id="w_r" aria-label="Por día" data-i="wrange" min="${cp ? 1 : 3}" max="${cp ? 20 : 60}" value="${du.n}"></section><p class="note">Con eso calculo solo la fecha en que terminás.</p>`; }
  h += `<h3 class="q2">¿Con fechas o a tu ritmo?</h3><div class="list" style="margin-top:8px" role="radiogroup">${optB('dated', !!c.dated, '📅', 'Con fechas', 'Cada día tiene su lectura y te aviso si te atrasás', 'data-k="1"')}${optB('dated', !c.dated, '🍃', 'A mi ritmo', 'Sin fechas: nunca quedás atrasado', 'data-k="0"')}</div>`;
  return h;
}
function autoName(c) {
  if (c.tn) return c.tn; const S_ = { todo: 'La Biblia', nt: 'Nuevo Testamento', at: 'Antiguo Testamento' }; let n = S_[c.scope];
  if (!n) { const b = cfgBooks(c), s = SECTIONS.find((q) => q.b.length === b.length && q.b.every((x) => b.includes(x))); n = s ? s.n : b.length <= 2 ? b.map((x) => BOOKS[x][1]).join(' y ') : `${b.length} libros`; }
  const d = c.dur.k === 'dias' && DURS.find((x) => x[0] === c.dur.n); if (c.mode === 'genero') n += ' por géneros'; else if (c.order === 'crono') n += ' cronológica'; if (d) n += ` en ${d[1]}`; return n;
}
function wListo(c, v) {
  if (!v) return `<h2 class="q">Falta un dato</h2><p class="qs">Elegí al menos un libro y un día de lectura.</p>`;
  const tr = v.p.tracks, q = [], T = c.times, m = mins(v.avg);
  const what = c.scope === 'partes' ? (cfgBooks(c).length <= 4 ? cfgBooks(c).map((b) => BOOKS[b][1]).join(', ') : cfgBooks(c).length + ' libros') : { todo: 'Toda la Biblia', nt: 'Nuevo Testamento', at: 'Antiguo Testamento' }[c.scope];
  ['AT', 'NT', 'SAL', 'PRO'].forEach((g) => { if (T[g] > 1) q.push(`${GN[g]} ${T[g]} veces`); });
  const how = c.mode === 'genero' ? (c.seq ? 'Un género por vez, en secuencia' : 'Un género por día') : c.mode === 'listas' ? 'Diez listas a la vez' : { trad: 'Orden de la Biblia', crono: 'Orden cronológico', tanaj: 'Orden hebreo', escrito: 'Orden en que se escribió', reves: 'Del final al principio' }[c.order];
  const ex = ['NT', 'SAL', 'PRO'].filter((g) => c.daily[g]).map((g) => GN[g]);
  const wd = cfgDays(c, buildTracks(c)), wt = wd.length === 7 ? 'Todos los días' : LMV.filter((d) => wd.includes(d)).map((d) => D_S[d]).join(', ');
  let h = `<h2 class="q">Así queda tu plan</h2><p class="qs">Tocá cualquier punto para cambiarlo.</p><label for="w_name">Nombre del plan<input id="w_name" data-i="wname" maxlength="60" value="${esc(c.name || autoName(c))}"></label>`;
  h += `<div class="stats" style="margin-top:12px"><div class="stat"><b>${m} min</b><small>por día</small></div><div class="stat"><b>${num(v.ch, 1)}</b><small>${v.p.days[0].u.some((u) => u[2]) ? 'lecturas' : 'capítulos'} por día</small></div><div class="stat"><b>${num(v.n)}</b><small>días de lectura</small></div></div>`;
  if (m > 45) h += `<p class="warn" style="margin-top:10px">Son ${fmtMin(m)} por día. Es posible, pero cuesta sostenerlo: con más tiempo queda más liviano.</p>`;
  else if (v.max > v.avg * 1.9 && c.mode === 'genero') h += `<p class="warn" style="margin-top:10px">Hay días de hasta ${mins(v.max)} min y otros de ${mins(v.min)}. Para emparejar, ${c.seq ? 'tocá “Cómo” y después “Emparejar minutos”' : 'dale otro día a los géneros más largos'}.</p>`;
  h += `<section class="card" style="margin-top:12px;padding:2px 16px">${[[1, 'Qué leo', [what, ...q].join(' · ')], [2, 'Cómo', [how, ...(ex.length ? ['con ' + ex.join(', ') + ' todos los días'] : [])].join(', ')], [3, 'Cuándo', `${wt}${c.dated ? `, del ${fShort(v.p.days[0].d, 1)} al ${fShort(v.end, 1)}` : ', a mi ritmo'}`]].map(([n, k, t]) => `<button class="kv" data-a="wstep" data-n="${n}"><span class="meta"><small>${k}</small><b>${esc(t)}</b></span><em>Cambiar</em></button>`).join('')}</section>`;
  if (tr.length > 1 && c.mode !== 'genero' && c.mode !== 'listas') h += `<p class="note">Cada día trae ${tr.length} lecturas: ${tr.map((t) => t.n).join(', ')}.</p>`;
  h += `<h2 class="h2">Primeros días</h2><section class="card" style="padding:4px 16px"><ul class="pv">${v.p.days.slice(0, 7).map((d, i) => `<li><span>${c.dated ? fDay(d.d) : 'Día ' + (i + 1)}</span><b>${esc(dayLabel(d))}</b><small>${mins(dayW(d))} min</small></li>`).join('')}</ul></section>`;
  h += `<label for="w_ver" style="margin-top:20px">Biblia para abrir en YouVersion<select id="w_ver" data-i="ver">${verOptions()}</select></label>`;
  return h;
}
