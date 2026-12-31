// ---------- Festejo ----------
const COLS = () => [cssv('--accent'), cssv('--chord'), '#f2c94c', '#3ccf8e', '#5c9dff', '#a98bff', '#ffffff'];
function countUp(el, a, b, f, ms = 900, delay = 0) { if (!el) return; if (RM()) { el.textContent = f(b); return; } el.textContent = f(a); const t0 = performance.now() + delay; const step = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 3; el.textContent = f(a + (b - a) * e); if (k < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function celebrate(p, di, R) {
  closeSheet(true); document.querySelector('.cel')?.remove();
  const v = pick(VERSES.filter((x) => x[2] === (R.full ? 'frasco' : R.back || R.caught ? 'vuelta' : 'dia')), dayNo(today()) + di), st = streak();
  const say = R.plan ? 'Empezaste y terminaste. Eso no lo hace cualquiera.' : R.full ? pick(PHRASES.frasco) : R.back ? pick(PHRASES.vuelta) : pick(PHRASES.dia);
  const X = [];
  if (R.back) X.push(['🏠', '¡Volviste!', `Premio por retomar: +50 XP`]);
  if (R.caught) X.push(['🏃', '¡Estás al día!', 'Recuperaste todo lo atrasado: +50 XP']);
  if (R.level) X.push(['⭐', `Subiste al nivel ${R.level}`, `${titleOf(R.level)}${R.unlock.length ? ` · Nuevo color: ${R.unlock.map((a) => a.n).join(', ')}` : ''}`]);
  R.books.forEach((b) => X.push(['📗', `Terminaste ${BOOKS[b][1]}`, `${Object.keys(S.books).length} de 66 libros`]));
  R.ach.forEach((a) => X.push([a.e, a.n, `${a.d} · +50 XP`]));
  const w = document.createElement('div'); w.className = 'cel'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Día completo');
  const au = S.prefs.auto && !toldToday() ? nextFriend() : null, fr = S.prefs.auto ? [] : S.friends.filter((f) => f.last !== today()).slice(0, 4);
  w.innerHTML = `<div class="cel-in"><canvas class="jar" aria-hidden="true"></canvas><h2>${R.plan ? '¡Plan cumplido!' : R.full ? '¡Frasco lleno!' : `¡Día ${di + 1} completo!`}</h2><div class="xp-gain" id="cxp">+0 XP</div><p class="say">${esc(say)}</p><div class="trio"><div class="stat"><b>🔥 ${st}</b><small>racha</small></div><div class="stat"><b id="cp1"></b><small>del plan</small></div><div class="stat"><b id="cp2"></b><small>de la Biblia</small></div></div>${R.full ? `<div class="card xtra"><span class="ico">🫙</span><div><b>Va directo a tu alacena</b><br><small class="muted">+${R.jx} XP${R.shield ? ' y 1 comodín para cuidar la racha' : ''}</small></div></div>` : `<div class="sevens" style="margin:0 30px" aria-label="${S.jar.n} de ${R.cap} días para llenar el frasco">${rng(1, R.cap).map((n) => `<i class="${n <= S.jar.n ? 'on' : ''}"></i>`).join('')}</div>`}${au ? `<div class="card auto"><a class="btn wa lg block" id="auwa" style="margin:0" href="${esc(waUrl(au.p, message(p, 'cuentas', au)))}" target="_blank" rel="noopener" data-a="sent" data-id="${au.id}">${ic('wa')} Avisarle a ${esc(au.n.split(' ')[0])}</a><p id="aunote"><span>Enseguida se abre su chat. Solo tenés que tocar enviar.</span> <button data-a="autoNo">Hoy no</button></p></div>` : ''}${X.map((x) => `<div class="card xtra"><span class="ico">${x[0]}</span><div><b>${esc(x[1])}</b><br><small class="muted">${esc(x[2])}</small></div></div>`).join('')}<blockquote class="verse"><p>“${esc(v[0])}”</p><cite>${esc(v[1])}</cite></blockquote>${fr.length ? `<div class="sendrow">${fr.map((f) => `<a class="btn wa" href="${esc(waUrl(f.p, message(p, 'cuentas', f)))}" target="_blank" rel="noopener" data-a="sent" data-id="${f.id}">${ic('wa')} Avisar a ${esc(f.n.split(' ')[0])}</a>`).join('')}</div>` : ''}<div class="row2 acts"><button class="btn lg" data-a="share" data-t="${R.plan ? 'plan' : 'dia'}">${ic('share')} Compartir</button><button class="btn primary lg" data-a="celOk">Seguir</button></div></div>`;
  document.body.appendChild(w); document.body.style.overflow = 'hidden'; if (au) { w._auto = 1; setTimeout(() => { if (w.isConnected && !document.querySelector('.sheet-wrap')) openAuto(w); }, 2700); }
  const cv = w.querySelector('.jar'), n0 = R.jarFrom / R.cap, j = new Jar(cv, { level: Math.min(1, n0 + 0.1), orbs: R.orbs, big: true, cap: R.cap }); w._jar = j;
  countUp(w.querySelector('#cxp'), 0, R.xp, (x) => `+${Math.round(x)} XP`, 900, 500); countUp(w.querySelector('#cp1'), R.pct0, R.pct1, pct, 1000, 700); countUp(w.querySelector('#cp2'), R.bib0, R.bib1, pct, 1000, 700);
  const mid = () => { const r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.55]; };
  setTimeout(() => { j.addOrb(R.orb); SFX.day(); buzz([30, 40, 30, 40, 90]); }, 250);
  setTimeout(() => { if (!w.isConnected) return; j.set(Math.min(1, (R.jarFrom + 1) / R.cap)); j.kick(7); const [x, y] = mid(); FX.ring(x, y, cssv('--gold'), 210); FX.burst(x, y, COLS(), 46, 1); }, 800);
  if (R.full || R.plan) setTimeout(() => {
    if (!w.isConnected) return; j.shake = 1; buzz([60, 40, 60, 40, 60]);
    setTimeout(() => { if (!w.isConnected) return; const [x, y] = mid(); j.pop(); SFX.jar(); buzz([120, 60, 220]); FX.ring(x, y, '#fff', 340); FX.ring(x, y, cssv('--accent'), 460); FX.burst(x, y - 60, COLS(), 130, 1.7); FX.rain(COLS(), 130); j.set(0.12); j.orbs = []; }, 700);
  }, 1700);
  else if (X.length) setTimeout(() => { if (w.isConnected) { SFX.lvl(); FX.rain(COLS(), 60); } }, 1500);
  setTimeout(() => w.querySelector('[data-a=celOk]')?.focus({ preventScroll: true }), 300);
}
// Abre el chat del amigo de turno. El navegador solo lo permite un ratito después de tocar la pantalla:
// si ya no puede, queda el botón, y al tocar “Seguir” se abre igual.
function openAuto(w, tap) {
  const a = w.querySelector('#auwa'), n = w.querySelector('#aunote span'); if (!w._auto || !a) return;
  let x = null; if (tap || !navigator.userActivation || navigator.userActivation.isActive) try { x = window.open(a.href, '_blank'); } catch (e) {}
  if (x) { try { x.opener = null; } catch (e) {} A.sent(a); } else n.textContent = 'Al tocar “Seguir” se abre su chat con el mensaje listo.';
}
function minor(R) { // premios sin día completo
  const q = [];
  if (R.back) q.push(['🏠', '¡Volviste!', '+50 XP por retomar']); if (R.caught) q.push(['🏃', '¡Estás al día!', '+50 XP']);
  R.books.forEach((b) => q.push(['📗', `Terminaste ${BOOKS[b][1]}`, '+25 XP'])); if (R.level) q.push(['⭐', `Nivel ${R.level}: ${titleOf(R.level)}`, R.unlock.length ? 'Color nuevo en Logros' : '']);
  R.ach.forEach((a) => q.push([a.e, a.n, `${a.d} · +50 XP`]));
  q.forEach((x, i) => setTimeout(() => { popup(...x); SFX.lvl(); FX.burst(innerWidth / 2, 70, COLS(), 24, 0.8); }, 500 + i * 900));
}
function closeCel() { const w = document.querySelector('.cel'); if (w) { w._jar && w._jar.stop(); w.remove(); document.body.style.overflow = ''; render(); } }

// Junta los premios de varias lecturas marcadas de una vez
function joinR(L, R) {
  if (!L) return R;
  L.xp += R.xp; L.bonus = (L.bonus || 0) + (R.bonus || 0); L.jx = (L.jx || 0) + (R.jx || 0); L.lost = (L.lost || 0) + (R.lost || 0); L.pct1 = R.pct1; L.bib1 = R.bib1; L.count = R.count; L.unit = R.unit;
  L.ach.push(...R.ach); L.books.push(...R.books); L.level = R.level || L.level; L.unlock = [...(L.unlock || []), ...(R.unlock || [])]; L.cap = R.cap || L.cap;
  for (const k of ['full', 'shield', 'caught', 'back', 'plan', 'down']) L[k] = L[k] || R[k];
  if (R.day) { L.day = true; L.jarFrom = R.jarFrom; L.orb = R.orb; L.orbs = R.orbs; L.di = R.di; }
  return L;
}
function setMany(p, di, ks, on) { let L = null; ks.forEach((k) => { if ((p.days[di].u[k][4] === 1) !== on) L = joinR(L, { ach: [], books: [], xp: 0, ...setUnit(p, di, k, on) }); }); return L || { xp: 0, ach: [], books: [], unit: p.days[di].u[ks[0]] }; }
function toggle(el, di, ks, on) {
  unlockAudio(); const p = plan(), r0 = (el.querySelector('.ok') || el).getBoundingClientRect(), x = r0.left + r0.width / 2, y = r0.top + r0.height / 2, inSheet = !!el.closest('.sheet');
  const R = setMany(p, di, ks, on);
  const row = el.closest('.ur'); if (row) { const t = document.createElement('div'); t.innerHTML = unitRow(p, di, ks); row.replaceWith(t.firstChild); }
  if (!on) { // vuelve todo atrás: frasco, XP, nivel, racha, medallas
    FX.ps = FX.ps.filter((q) => q.kind !== 'fly'); SFX.un(); if (ui.jar) ui.jar.sync(jarLevel(p), S.jar.o); refreshHoy(); if (inSheet) reSheet();
    if (R.lost > 0) { floatText(x - 20, y - 40, `−${R.lost} XP`); if (R.down) toast('Volviste al nivel ' + levelOf(S.xp)); } return;
  }
  SFX.check((R.count - 1) % 10); buzz(25); floatText(x - 20, y - 40, `+${R.xp - (R.bonus || 0) - (R.jx || 0)} XP`); FX.burst(x, y, [gcol(R.unit), '#fff', cssv('--ok')], 12, 0.5);
  if (ui.jar && !inSheet) { const [mx, my] = ui.jar.mouth(), J = ui.jar, c = gcol(R.unit), go = () => J.set(R.day && dayDone(p.days[di]) ? Math.max(jarLevel(p), (R.jarFrom + 1) / R.cap) : jarLevel(p)); if (my > -60) FX.fly(x, y, mx, my, c, 7, (i) => { J.drop(c); if (!i) go(); }); else go(); }
  if (R.day) setTimeout(() => { if (dayDone(p.days[di])) celebrate(p, di, R); else { refreshHoy(); if (inSheet) reSheet(); } }, inSheet || RM() ? 350 : 950);
  else { minor(R); setTimeout(() => { refreshHoy(); if (inSheet) reSheet(); }, 260); }
}
function markAll(di) { // marca todo un día en cascada
  const p = plan(), d = p.days[di], q = rowsOf(d.u).filter((r) => r.some((k) => d.u[k][4] !== 1)); if (!q.length || ui.busy) return; ui.busy = true; let i = 0;
  const step = () => { const r = q[i++], el = document.querySelector(`.ur[data-k="${di}-${r[0]}"] .tap`); if (el) toggle(el, di, r, true); else { const R = setMany(p, di, r, true); if (R.day) celebrate(p, di, R); } if (i < q.length) setTimeout(step, RM() ? 0 : Math.max(90, 230 - q.length * 8)); else ui.busy = false; };
  step();
}

// ---------- Compartir ----------
const YO = { Terminaste: 'Terminé', Leíste: 'Leí', Marcaste: 'Marqué', Completaste: 'Completé', Llenaste: 'Llené', Llegaste: 'Llegué', Retomaste: 'Retomé', Sumaste: 'Sumé', Avisaste: 'Avisé', 'Te pusiste': 'Me puse', ' tu ': ' mi ', ' tus ': ' mis ' };
const yo = (s) => Object.entries(YO).reduce((t, [k, v]) => t.replace(k, v), s);
function shareData(t, id) {
  const p = plan(), st = planStats(p, today()), v = msgVars(p), i = lastDay(p), d = p.days[i < 0 ? Math.max(0, currentIdx(p, today())) : i];
  const base = { plan: st.pct, bible: biblePct(), streak: streak(), level: S.jar.n ? Math.min(1, S.jar.n / jarCap(p)) : S.jar.full ? 1 : 0.15, orbs: S.jar.n ? S.jar.o : S.jar.full ? S.jar.shelf[S.jar.shelf.length - 1].c : [], kicker: 'Miel · Plan de lectura bíblica', by: p.cfg.mode === 'fijo' ? `Plan de ${EDA.autor}` : '' };
  if (t === 'ach') { const x = ACHIEVEMENTS.find((q) => q.id === id); return { img: { ...base, top: 'Nueva medalla', title: x.n, sub: yo(x.d), emoji: x.e }, text: `${x.e} ¡Nueva medalla! ${x.n}: ${yo(x.d)}.\nVoy por el ${v.pct_biblia} de la Biblia. 🔥 Racha: ${v.racha}\n\n${SITE}m/${id}/` }; }
  if (t === 'plan') return { img: { ...base, level: 1, top: 'Terminé', title: '¡Plan cumplido!', sub: p.name }, text: `🏆 ¡Terminé mi plan “${p.name}”!\nYa leí el ${v.pct_biblia} de la Biblia. ¿Quién se suma al próximo?\n\n${v.progreso}` };
  return { img: { ...base, top: i < 0 ? 'Arranco hoy' : 'Hoy completé', title: `Día ${i < 0 ? 1 : i + 1}`, sub: labels(d.u, 0, d.u.length > 4).map((l) => l.replace(/ (?=\d)/g, '\u00a0')).join(', ') }, text: message(p, 'dia') };
}
function openShare(t, id) {
  FX.ps = []; const D = shareData(t, id); ui.fmt = ui.fmt || 'estado';
  const c = sheet('Compartir', `<div class="seg" style="margin:4px 0 12px"><button data-a="shFmt" data-k="estado">Estado o historia</button><button data-a="shFmt" data-k="chat">Chat o grupo</button></div><div id="shpic"></div><label for="shtx">Mensaje<textarea id="shtx" rows="6" data-i="shtx">${esc(D.text)}</textarea></label><div id="shb" style="margin-top:12px"></div>`);
  ui.shD = D; const b = c.querySelector('#shb'), fr = S.friends;
  let can = false; try { can = ENV !== 'claude' && !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.png', { type: 'image/png' })] })); } catch (e) {}
  b.innerHTML = `${can ? `<button class="btn primary lg block" data-a="shImg">${ic('share')} Compartir la imagen</button><p class="note center" style="margin-bottom:10px">Elegí WhatsApp y después “Mi estado”, un chat o un grupo.</p>` : ''}<a class="btn wa lg block" id="shwa" href="${esc(waUrl('', D.text))}" target="_blank" rel="noopener" data-a="sent">${ic('wa')} Mandar mensaje con link</a>${fr.length ? `<div class="sendrow" style="margin:10px 0 0;padding:0">${fr.map((x) => `<a class="btn sm" style="min-height:44px" data-p="${x.p}" href="${esc(waUrl(x.p, D.text))}" target="_blank" rel="noopener" data-a="sent" data-id="${x.id}">${ic('wa')} ${esc(x.n.split(' ')[0])}</a>`).join('')}</div>` : ''}<div class="row2" style="margin-top:10px">${ENV === 'claude' ? '' : `<button class="btn" data-a="shSave">${ic('download')} Guardar</button>`}<button class="btn" data-a="shCopy">${ic('copy')} Copiar texto</button></div>${can ? '' : `<p class="note">${ENV === 'claude' ? 'Para mandar la imagen, mantenela apretada y elegí compartir.' : 'Guardá la imagen y subila a tu estado o adjuntala en el chat.'}</p>`}`;
  drawShare();
}
function drawShare() {
  const cv = ui.fmt === 'estado' ? storyImage(ui.shD.img) : shareImage(ui.shD.img); ui.shot = cv; ui.shotFile = null;
  document.querySelectorAll('[data-a=shFmt]').forEach((b) => b.classList.toggle('on', b.dataset.k === ui.fmt));
  document.getElementById('shpic').innerHTML = `<img class="shot ${ui.fmt}" src="${cv.toDataURL('image/png')}" alt="Imagen con tu progreso">`;
  cv.toBlob((b) => { if (ui.shot === cv) ui.shotFile = new File([b], 'mi-lectura.png', { type: 'image/png' }); }, 'image/png');
}

// ---------- Hojas con acciones ----------
function daySheet(di) {
  const re = () => { const p = plan(), d = p.days[di], left = d.u.filter((u) => u[4] !== 1).length; return `<p class="muted" style="margin:0 0 12px">${p.dated ? fLong(d.d) + ' · ' : ''}${mins(dayW(d))} min</p>${dayUnits(p, di)}${left > 1 ? `<button class="btn primary block lg" data-a="allDay" data-d="${di}">${ic('check')} Marcar todo</button>` : ''}`; };
  sheet(`Día ${di + 1}`, re(), { re, onClose: () => { if (ui.v !== 'hoy' && !document.querySelector('.cel')) render(true); else refreshHoy(); } });
}
const optL = (a, e, n, d, x = '') => `<button class="opt" data-a="${a}" ${x}><span class="e">${e}</span><span class="meta"><b>${n}</b><small>${d}</small></span></button>`;
function catchHtml(p) {
  const t = today(), st = planStats(p, t), o = (m) => { const q = replan(p, t, m), w = q.days.filter((d) => d.d >= t && !dayClosed(d)).map(pendW); return { end: lastDate(q), avg: w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0 }; };
  const A = o('repartir'), B = o('correr'), lm = mins(st.lateW);
  return `<p class="muted" style="margin:0 0 12px">${plural(st.late, 'día')} pendiente${st.late === 1 ? '' : 's'}, ${fmtMin(lm)} de lectura. Elegí lo que mejor te quede:</p><div class="list">${p.cfg.mode === 'fijo' ? '' : optL('cu', '🌊', 'Repartirlo de a poco', `Unos ${mins(A.avg)} min por día y terminás el ${fShort(A.end, 1)}`, 'data-k="repartir"')}${optL('cu', '📅', 'Correr las fechas', `Seguís a tu ritmo de siempre y terminás el ${fShort(B.end, 1)}`, 'data-k="correr"')}${p.cfg.mode === 'genero' && !p.cfg.seq ? optL('adjust', '🎨', 'Pasar a secuencia', 'Los géneros van uno atrás del otro, sin días fijos. Así no se te juntan', 'data-k="seq"') : ''}${optL('cu', '⚡', 'Leerlo ahora', `Una maratón de ${fmtMin(lm)}. Suma XP como cualquier día`, 'data-k="ahora"')}${optL('cu', '✅', 'Ya lo leí', 'Me olvidé de marcarlo', 'data-k="leido"')}${optL('cu', '⏭️', 'Saltearlo y seguir desde hoy', 'Lo atrasado no cuenta para el plan', 'data-k="saltear"')}</div>`;
}
function welcomeBack(gap) {
  const p = plan(), st = planStats(p, today()); const v = pick(VERSES.filter((x) => x[2] === 'vuelta'), dayNo(today()));
  sheet('¡Qué bueno verte!', `<div style="text-align:center"><div style="font-size:56px;line-height:1.1">🏠</div><p style="font-size:19px;font-weight:700;margin:8px 0 6px">${esc(pick(PHRASES.vuelta))}</p>${S.goal ? `<p class="m0" style="margin-bottom:6px">🎯 ${esc(S.goal)}</p>` : ''}<p class="muted m0">Marcá una lectura hoy y ganás <b class="acc">+50 XP</b> por retomar.</p></div><blockquote class="verse card" style="margin:16px 0;background:var(--bg)"><p>“${esc(v[0])}”</p><cite>${esc(v[1])}</cite></blockquote>${st.late ? catchHtml(p) : '<button class="btn primary lg block" data-a="closeSheet">Retomar</button>'}`);
}
// Cuadrito para sumar el plan al calendario
function calSheet(nuevo) {
  const p = plan(), wd = p.wd || p.cfg.days, dl = wd.length === 7 ? 'todos los días' : LMV.filter((d) => wd.includes(d)).map((d) => D_S[d]).join(', ');
  sheet(nuevo ? '¡Plan creado! 🍯' : 'Sumar al calendario', `<p style="margin:4px 0 12px;font-size:17px;line-height:1.4"><b>Sumá este plan a tu Google Calendar</b><br><span class="muted" style="font-size:15px">Te avisa ${dl} a la hora que elijas, con el link a Miel para abrir la lectura de ese día.</span></p><label for="hour">Hora para leer<input type="time" id="hour" data-i="hour" value="${S.prefs.hour}"></label><a class="btn primary lg block" id="gcal" href="${esc(gcalUrl(p))}" target="_blank" rel="noopener" data-a="calOk">${ic('cal')} Agregar a Google Calendar</a>${ENV === 'claude' ? '' : `<button class="btn block" data-a="ics">${ic('download')} Archivo con cada lectura</button><p class="note">El archivo trae los ${p.days.length} días, cada uno con lo que toca leer. Sirve para el calendario del iPhone, Outlook o Google Calendar desde la compu.</p>`}<button class="btn ghost block" data-a="closeSheet">${nuevo ? 'Ahora no' : 'Cerrar'}</button>`);
}
function friendSheet(id) {
  const f = S.friends.find((x) => x.id === id), cc = S.prefs.cc;
  sheet(f ? 'Editar amigo' : 'Agregar amigo', `<div class="form" style="margin-top:6px"><label for="f_n">Nombre<input id="f_n" value="${esc(f ? f.n : '')}" autocomplete="off" maxlength="40"></label><label for="f_c">País<select id="f_c">${COUNTRIES.map((c) => `<option value="${c[0]}" ${(f ? f.c : cc) === c[0] ? 'selected' : ''}>${c[1]}${c[2] ? ' +' + c[2] : ''}</option>`).join('')}</select></label><label for="f_p">WhatsApp<input id="f_p" type="tel" inputmode="tel" placeholder="11 2345 6789" value="${esc(f ? f.r || '+' + f.p : '')}" autocomplete="off"></label><p class="note m0" id="f_h">Escribilo con el código de área, sin 0 ni 15.</p>${ENV === 'web' && navigator.contacts ? `<button class="btn" data-a="contact">${ic('users')} Elegir de mis contactos</button>` : ''}<button class="btn primary lg" data-a="friendSave" data-id="${f ? f.id : ''}">Guardar</button>${f ? `<button class="btn danger ghost" data-a="friendDel" data-id="${f.id}">${ic('trash')} Quitar</button>` : ''}</div>`);
}
async function inviteSheet() {
  const p = plan(), fx = p.cfg.mode === 'fijo', link = SITE + (fx ? '#plan=ernesto' : '#p=' + await pack('P', { ...p.cfg, name: p.name }));
  const txt = fx ? `Estoy leyendo la Biblia con el plan cronológico de ${EDA.autor}: cada día historia bíblica, un salmo y un consejo de sabiduría. ¿Lo hacemos juntos? 🍯\n${link}\n\nCanal del plan: ${EDA.canal}` : `Estoy leyendo la Biblia con el plan “${p.name}”. ¿Lo hacemos juntos? 🍯 Tocá el link y se arma solo:\n${link}`;
  sheet('Invitar a mi plan', `<p class="muted" style="margin-top:4px">Le llega el mismo plan con las mismas lecturas. Tu progreso no se comparte.</p><textarea class="code" id="invtx" readonly aria-label="Invitación">${esc(txt)}</textarea><a class="btn wa lg block" href="${esc(waUrl('', txt))}" target="_blank" rel="noopener">${ic('wa')} Enviar por WhatsApp</a><button class="btn block" data-a="copyId" data-id="invtx">${ic('copy')} Copiar</button>`);
}
function adjustSheet(toSeq) {
  const p = plan(), t = today(); ui.adj = { days: p.cfg.days.slice(), m: p.cfg.matrix ? JSON.parse(JSON.stringify(p.cfg.matrix)) : null, seq: p.cfg.seq ? p.cfg.seq.slice() : null, days0: (p.wd || p.cfg.days).slice(), end: lastDate(p) < t ? addDays(t, 30) : lastDate(p) }; const fx = p.cfg.mode === 'fijo';
  if (toSeq && !ui.adj.seq) A.agm({ dataset: { k: 'seq' } });
  const re = () => {
    const a = ui.adj, g = p.cfg.mode === 'genero'; let q = null; try { q = adjPlan(); } catch (e) { console.error(e); }
    const w = q ? q.days.filter((d) => !dayClosed(d)).map(pendW) : [];
    return `<p class="muted" style="margin:0 0 12px">${fx ? 'Las lecturas quedan tal como están en el plan: solo cambian las fechas.' : 'Lo que ya leíste queda igual. Lo que falta se reparte de nuevo.'}</p>${g ? `<div class="seg" style="margin-bottom:14px"><button class="${a.seq ? 'on' : ''}" data-a="agm" data-k="seq">En secuencia</button><button class="${a.seq ? '' : 'on'}" data-a="agm" data-k="fijo">Día fijo</button></div>` : ''}<h3 class="q2" style="margin-top:0">${g && !a.seq ? 'Géneros y días' : 'Días de lectura'}</h3><div style="margin-top:8px">${g && !a.seq ? matrixHtml(a.m, cfgBooks(p.cfg), 'amx') : dayToggle(a.days, 'awd')}</div>${g && a.seq ? `<h3 class="q2">Orden de los géneros</h3><p class="q2s">Cada lectura toca el que sigue, sea el día que sea.</p>${seqHtml(a.seq, cfgBooks(p.cfg), 'asq', true)}` : ''}${fx ? '' : `<label for="a_end" style="margin-top:16px">Terminar el<input type="date" id="a_end" data-i="aend" value="${a.end}" min="${t}"></label>`}<p style="margin:14px 2px;font-weight:700">${q ? `≈ ${fmtMin(mins(w.reduce((x, y) => x + y, 0) / Math.max(1, w.length)))} por día, ${plural(w.length, 'día')} de lectura` : 'Elegí al menos un día'}</p><button class="btn primary lg block" data-a="adjOk" ${q ? '' : 'disabled'}>Aplicar</button>`;
  };
  sheet('Ajustar lo que falta', re(), { re });
}
function adjPlan() { const p = plan(), a = ui.adj; const sq = p.cfg.mode === 'genero' && a.seq; if (p.cfg.mode === 'genero' && !sq ? !Object.values(a.m).some((x) => x.length) : !a.days.length) return null; return replan(p, today(), 'repartir', { days: a.days, end: a.end, ...(sq ? { seq: JSON.stringify(sq) === JSON.stringify(p.cfg.seq) ? null : sq } : { matrix: a.m }) }); }
function moveSeq(q, e) { q = q.slice(); const i = +e.dataset.n, k = e.dataset.k; if (k === 'add') q.push(e.dataset.g); else if (k === 'rm') q.splice(i, 1); else { const j = k === 'up' ? i - 1 : i + 1; [q[i], q[j]] = [q[j], q[i]]; } return q; }
function swap(q) { const i = S.plans.findIndex((x) => x.id === q.id); q.wd = q.cfg.mode === 'genero' ? [...new Set(q.tracks.flatMap((t) => t.days || q.cfg.days))].sort() : q.cfg.days; S.plans[i] = q; takeBase(); save(); }

async function importText(txt) {
  let r; try { r = await unpack(txt); } catch (e) { toast('Ese texto no es una copia de Miel. Revisá que esté completo.'); return; }
  if (r.kind === 'P') {
    const d = defCfg(), o = r.obj, ok = o && typeof o === 'object' && Array.isArray(o.days); if (!ok) { toast('La invitación está incompleta.'); return; }
    const c = { ...d, ...o, times: { ...d.times, ...o.times }, seq: Array.isArray(o.seq) && o.seq.some((g) => DEF_SEQ().includes(g)) ? o.seq.filter((g) => DEF_SEQ().includes(g)).slice(0, 16) : null, name: String(o.name || '').slice(0, 60), books: (o.books || []).filter((b) => b >= 0 && b < 66) }; closeSheet(); ui.w = { step: 4, c }; ui.v = 'nuevo'; render(); toast('Invitación lista: revisala y tocá Crear plan'); return;
  }
  if (!validState(r.obj)) { toast('La copia está dañada o incompleta.'); return; }
  const o = hydrate(r.obj), st = o.plans[0] ? planStats(o.plans.find((p) => p.id === o.cur) || o.plans[0], today()) : null;
  const go = !S.plans.length || await ask('¿Reemplazar tu progreso?', `La copia tiene ${plural(Object.keys(o.act).length, 'día')} de lectura${st ? `, ${pct(st.pct)} del plan` : ''} y ${num(o.xp)} XP. Lo que hay ahora en este dispositivo se borra.`, 'Reemplazar');
  if (!go) return; S = o; store.set(TOUR, '1'); ui.t = null; S.seen = S.seen || today(); if (!S.base) takeBase(); save(); store.del(DRAFT); ui.w = null; ui.v = 'hoy'; closeSheet(true); applyLook(); boot2(); render(); toast('¡Listo! Tu progreso está acá');
}
function printPlan() {
  const p = plan(), g = {}, fx = p.cfg.mode === 'fijo'; p.days.forEach((d, i) => { const k = fx ? secName(secOf(i)) : p.dated ? `${cap(M_L[+d.d.slice(5, 7) - 1])} ${d.d.slice(0, 4)}` : `Días ${Math.floor(i / 30) * 30 + 1} a ${Math.min(p.days.length, Math.floor(i / 30) * 30 + 30)}`; (g[k] = g[k] || []).push(`<li class="${dayDone(d) ? 'x' : ''}">${p.dated && !fx ? fDay(d.d) : i + 1} · ${esc(dayLabel(d, 1))}</li>`); });
  document.getElementById('print').innerHTML = `<h1>${esc(p.name)}</h1>${fx ? `<p>© 2026 ${EDA.autor} · CC BY-NC-ND 4.0</p>` : ''}${Object.entries(g).map(([k, v]) => `<h2>${k}</h2><ul>${v.join('')}</ul>`).join('')}`; closeSheet(true); setTimeout(() => window.print(), 60);
}

// ---------- Acciones ----------
const draft = () => { if (ui.w) store.set(DRAFT, JSON.stringify(ui.w)); else store.del(DRAFT); };
const W = (f, keep = true) => { f(ui.w.c); ui.w.c.tn = null; if (ui.w.c.mode === 'genero' && !ui.w.c.seq) { if (!ui.w.c.matrix) ui.w.c.matrix = DEF_MATRIX(); ui.w.c.days = ui.w.c.daily.SAL || ui.w.c.daily.PRO || ui.w.c.daily.NT ? [...new Set(Object.values(ui.w.c.matrix).flat())].sort() : ui.w.c.days; } draft(); render(keep); };
const flip = (a, v) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v].sort((x, y) => x - y));
const A = {
  go(e) { const v = e.dataset.v; if (v === 'ajustes') ui.prev = ui.v; ui.v = v; render(); },
  back() { ui.v = ui.v === 'nuevo' ? 'plan' : ui.prev && ui.prev !== 'ajustes' ? ui.prev : 'hoy'; ui.w = null; draft(); render(); },
  closeSheet() { closeSheet(); }, celOk() { const w = document.querySelector('.cel'); if (w && w._auto) openAuto(w, true); closeCel(); }, autoNo() { const w = document.querySelector('.cel'); w._auto = 0; w.querySelector('.auto').remove(); },
  tg(e) { const p = plan(), d = +e.dataset.d, ks = e.dataset.u.split(',').map(Number); if (ui.busy) return; toggle(e, d, ks, ks.some((k) => p.days[d].u[k][4] !== 1)); },
  allDay(e) { markAll(+e.dataset.d); }, day(e) { daySheet(+e.dataset.d); },
  jar() { unlockAudio(); if (ui.jar) { ui.jar.kick(6); ui.jar.glow = 0.6; ui.jar.wake(); note(pick(SCALE.slice(0, 5)), 0, 0.3, 0.08); buzz(12); } },
  cur(e) { S.cur = e.dataset.id; ui.showLate = false; ui.cal = null; save(); render(true); },
  showLate() { ui.showLate = !ui.showLate; refreshHoy(); },
  catchup() { sheet('Ponerme al día', catchHtml(plan())); },
  cu(e) {
    const k = e.dataset.k, p = plan(), t = today();
    if (k === 'ahora') { ui.showLate = true; ui.v = 'hoy'; closeSheet(); render(); setTimeout(() => app.querySelector('.late')?.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }), 250); return; }
    if (k === 'leido') { closeSheet(true); let L = null; p.days.forEach((d, i) => { if (d.d < t) d.u.forEach((u, j) => { if (!u[4]) { const R = setUnit(p, i, j, true); if (R.day) R.di = i; L = joinR(L, R); } }); }); if (L && L.day) celebrate(p, L.di, L); else render(); return; }
    swap(replan(p, t, k)); ui.showLate = false; closeSheet(); render(); FX.burst(innerWidth / 2, innerHeight * 0.35, COLS(), 40, 1); toast(k === 'saltear' ? 'Listo, seguís desde hoy' : k === 'correr' ? 'Fechas corridas. Hoy arrancás de nuevo' : 'Repartido. Ya estás al día');
  },
  startNow() { const p = plan(), c = { ...p.cfg, start: today() }, n = buildPlan(c, S.prefs.wpm); Object.assign(p, { cfg: c, tracks: n.tracks, days: n.days }); swap(p); render(); toast('¡Arrancamos hoy!'); },
  nuevo() { closeSheet(true); ui.w = null; ui.v = 'nuevo'; render(); },
  ptab(e) { ui.ptab = e.dataset.k; render(true); }, map() { ui.v = 'plan'; ui.ptab = 'libros'; render(); },
  calm(e) { const [y, m] = ui.cal.split('-').map(Number), d = new Date(y, m - 1 + +e.dataset.n, 1); ui.cal = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; render(true); },
  book(e) { const b = +e.dataset.b; sheet(BOOKS[b][1], `<p class="muted" style="margin:0 0 12px">${pct(bookPct(b))} leído. Tocá un capítulo para abrirlo en YouVersion.</p><div class="chs" style="--g:${GENRES[GENRE_OF[b]].c}">${chapsOf(b).map((g) => `<a class="${chFrac(g) > 0.999 ? 'on' : chFrac(g) ? 'half' : ''}" href="${esc(yvUrl([0, g, 0, 0], S.prefs.ver))}" target="_blank" rel="noopener">${CC[g]}</a>`).join('')}</div>`); },
  planMenu() {
    const p = plan(), it = (a, i, n, d) => `<button class="menu-item" data-a="${a}">${ic(i)}<span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span></button>`;
    sheet(p.name, `${it('adjust', 'edit', 'Cambiar días o fecha final', 'Sin perder lo que ya leíste')}${it('calS', 'cal', 'Sumar al calendario', 'Google Calendar, iPhone u Outlook')}${it('rename', 'edit', 'Cambiar el nombre')}${it('invite', 'users', 'Invitar a un amigo', 'Comparte este mismo plan')}${ENV === 'claude' ? '' : it('csv', 'download', 'Descargar para Excel (.csv)') + it('print', 'print', 'Imprimir o guardar en PDF')}${it('delPlan', 'trash', 'Borrar este plan')}`);
  },
  adjust(e) { adjustSheet(e && e.dataset.k === 'seq'); }, asq(e) { ui.adj.seq = moveSeq(ui.adj.seq, e); reSheet(); },
  agm(e) { const a = ui.adj, p = plan(), ids = p.tracks.map((t) => t.g).filter(Boolean); if (e.dataset.k === 'seq') { a.seq = a.seq || DEF_SEQ().filter((g) => ids.includes(g)); a.days = p.cfg.seq ? a.days : a.days0.slice(); } else { a.seq = null; a.m = a.m || autoMatrix(a.days, ids); } reSheet(); }, awd(e) { ui.adj.days = flip(ui.adj.days, +e.dataset.n); reSheet(); }, amx(e) { const g = e.dataset.g; ui.adj.m[g] = flip(ui.adj.m[g] || [], +e.dataset.n); reSheet(); },
  adjOk() { const q = adjPlan(); if (q) { swap(q); closeSheet(); render(true); toast('Plan ajustado'); } },
  rename() { const p = plan(), c = sheet('Nombre del plan', `<div class="form" style="margin-top:6px"><label for="rn">Nombre<input id="rn" maxlength="60" value="${esc(p.name)}"></label><button class="btn primary lg" id="rnok">Guardar</button></div>`); c.querySelector('#rnok').onclick = () => { const v = c.querySelector('#rn').value.trim(); if (v) { p.name = v; save(); } closeSheet(); render(true); }; },
  async delPlan() { const p = plan(); if (await ask('¿Borrar este plan?', `Se borra “${esc(p.name)}”. Tu racha, tus frascos y lo leído de la Biblia quedan guardados.`, 'Borrar', true)) { S.plans = S.plans.filter((x) => x.id !== p.id); S.cur = S.plans[0] ? S.plans[0].id : null; takeBase(); save(); ui.v = 'hoy'; render(); } },
  ics() { const p = plan(); download('miel-plan.ics', icsText(p), 'text/calendar'); toast('Abrí el archivo para sumarlo a tu calendario'); }, csv() { download('miel-plan.csv', csvText(plan()), 'text/csv'); }, print() { printPlan(); },
  accent(e) { const c = ACCENTS.find((x) => x.id === e.dataset.id); if (c.lvl > levelOf(S.xp)) { toast(`Se desbloquea en el nivel ${c.lvl}`); return; } S.prefs.accent = c.id; save(); applyLook(); render(true); },
  theme(e) { S.prefs.theme = e.dataset.k; save(); applyLook(); render(true); }, wpm(e) { S.prefs.wpm = +e.dataset.n; save(); render(true); },
  // compartir
  share(e) { openShare(e.dataset.t, e.dataset.id); },
  shFmt(e) { ui.fmt = e.dataset.k; drawShare(); }, pas(e) { const [d, k] = e.dataset.k.split('-').map(Number); ui.pas = ui.pas === e.dataset.k ? null : e.dataset.k; document.querySelectorAll('.ur .pas').forEach((x) => x.remove()); const row = e.closest('.ur'), t = document.createElement('div'); t.innerHTML = unitRow(plan(), d, rowsOf(plan().days[d].u).find((r) => r[0] === k) || k); row.replaceWith(t.firstChild); },
  async push() { // aviso del propio teléfono (Android con la app instalada)
    if (S.prefs.push) { S.prefs.push = false; save(); try { (await navigator.serviceWorker.ready).periodicSync.unregister('lectura'); } catch (e) {} render(true); return; }
    try {
      if (await Notification.requestPermission() !== 'granted') { toast('Falta el permiso de notificaciones'); return; }
      const reg = await navigator.serviceWorker.ready; await reg.periodicSync.register('lectura', { minInterval: 3 * 36e5 }); S.prefs.push = true; save(); saveSw(); render(true);
      reg.showNotification('Listo, te voy a avisar 🍯', { body: 'Si un día se te pasa la lectura, te lo recuerdo.', icon: 'icons/icon-192.png', badge: 'icons/badge.png', tag: 'lectura' });
    } catch (e) { toast('Primero instalá la app: menú ⋮ del navegador → Instalar', 4500); }
  },
  calS() { calSheet(); }, calOk() { setTimeout(closeSheet, 400); },
  edaInfo() { sheet('Cómo es este plan', `<div class="doc"><p class="muted" style="margin-top:4px">${EDA.nombre}. Ordenado cronológicamente, con Salmos y Sapienciales todos los días. Por <b style="color:var(--text)">${EDA.autor}</b>.</p>${edaText()}</div>${edaFoot()}<a class="btn wa lg block" href="${EDA.canal}" target="_blank" rel="noopener">${ic('wa')} Seguir el plan en el canal de WhatsApp</a>`); },
  async shImg() { if (!ui.shotFile) return; const text = document.getElementById('shtx').value; try { await navigator.share({ files: [ui.shotFile], text }); countSent(); } catch (e) { if (e.name !== 'AbortError') toast('No se pudo abrir. Guardá la imagen y mandala desde la galería.'); } },
  shSave() { const a = document.createElement('a'); a.href = ui.shot.toDataURL('image/png'); a.download = 'mi-lectura.png'; document.body.appendChild(a); a.click(); a.remove(); }, shCopy() { copyText(document.getElementById('shtx').value); },
  sent(e) { const f = S.friends.find((x) => x.id === e.dataset.id); if (f) told(f); countSent(); const cw = e.closest('.cel'); if (cw && cw._auto && e.id === 'auwa') { cw._auto = 0; cw.querySelector('#aunote').textContent = `Listo. Tocá enviar en el chat de ${f.n.split(' ')[0]}.`; } if (f) { e.classList.add('sent'); e.classList.remove('wa'); if (ui.v === 'amigos' && !e.closest('.sheet')) setTimeout(() => render(true), 700); } },
  // guía inicial, objetivo y formato
  tour() { ui.t = { s: 1, from: ui.v }; ui.v = 'tour'; render(); }, tourNo() { store.set(TOUR, '1'); render(true); },
  tourGo(e) { ui.t.s = Math.min(4, Math.max(1, +e.dataset.n)); if (!tourDone()) store.set(TOUR, JSON.stringify({ s: ui.t.s })); render(); },
  tourEnd() { store.set(TOUR, '1'); const f = ui.t.from; ui.t = null; ui.v = !S.plans.length ? 'nuevo' : f && f !== 'tour' ? f : 'hoy'; render(); },
  goalSet(e) { S.goal = GOALS.find((g) => g.id === e.dataset.id).n; save(); render(true); },
  goal() { const c = sheet('Mi objetivo', `<div class="form" style="margin-top:6px"><label for="gs">Mi objetivo<input id="gs" maxlength="80" value="${esc(S.goal)}" autocomplete="off"></label><button class="btn primary lg" id="gsok">Guardar</button></div>`); c.querySelector('#gsok').onclick = () => { S.goal = c.querySelector('#gs').value.trim(); save(true); closeSheet(); render(true); }; },
  grp(e) { S.prefs.grp = e.dataset.k; ui.pas = null; save(); render(true); },
  async undoUp() { if (ui.old) importText(ui.old.txt); },
  // amigos
  friend(e) { friendSheet(e.dataset.id); }, invite() { inviteSheet(); }, copyId(e) { copyText(document.getElementById(e.dataset.id).value); },
  async contact() { try { const [c] = await navigator.contacts.select(['name', 'tel'], { multiple: false }); if (c) { document.getElementById('f_n').value = (c.name || [''])[0]; document.getElementById('f_p').value = (c.tel || [''])[0]; } } catch (e) {} },
  friendSave(e) { const n = document.getElementById('f_n').value.trim(), r = document.getElementById('f_p').value.trim(), c = document.getElementById('f_c').value, p = waNumber(r, c); if (!n) { toast('Falta el nombre'); return; } if (p.length < 10 || p.length > 15) { toast('Revisá el número: tiene que ir con código de área'); return; } const id = e.dataset.id; let f = S.friends.find((x) => x.id === id); if (!f) { f = { id: uid() }; S.friends.push(f); } Object.assign(f, { n, r, c, p }); S.prefs.cc = c; const out = extAch(['amigo']); save(); closeSheet(); render(true); if (out.length) minor({ ach: out, books: [] }); else toast('Guardado'); if (ui.v === 'tour' && S.friends.length === 1 && !id) { S.prefs.auto = true; save(); render(true); } },
  async friendDel(e) { S.friends = S.friends.filter((f) => f.id !== e.dataset.id); save(); closeSheet(); render(true); },
  msgt(e) { ui.msg = e.dataset.id; render(true); }, msgreset() { delete S.msgs[ui.msg]; save(); render(true); },
  ins(e) { const t = document.getElementById('msgtx'), k = `{${e.dataset.k}}`, a = t.selectionStart ?? t.value.length, b = t.selectionEnd ?? a; t.value = t.value.slice(0, a) + k + t.value.slice(b); t.focus(); t.setSelectionRange(a + k.length, a + k.length); IN.msg(t); },
  // copias
  async bkFile() { S.bk = Date.now(); save(); download(`miel-copia-${today()}.json`, JSON.stringify({ app: 'miel', miel: S }), 'application/json'); render(true); toast('Copia guardada en tus descargas'); },
  bkHtml() { S.bk = Date.now(); save(); const mk = '<script id="se' + 'ed" type="application/json">', i = SRC.indexOf(mk), j = SRC.indexOf('</scr' + 'ipt>', i); if (i < 0) { toast('No disponible acá'); return; } download('miel.html', SRC.slice(0, i) + mk + JSON.stringify(S).replace(/</g, '\\u003c') + SRC.slice(j), 'text/html'); toast('Abrí ese archivo en el otro dispositivo'); },
  async bkCode() { S.bk = Date.now(); save(); const c = await pack('B', S); sheet('Mi progreso como texto', `<p class="muted" style="margin-top:4px">Copialo, mandátelo a vos mismo y pegalo en el otro dispositivo.</p><textarea class="code" id="bktx" readonly aria-label="Copia en texto">${c}</textarea><button class="btn primary lg block" data-a="copyId" data-id="bktx">${ic('copy')} Copiar</button><a class="btn wa block" href="${esc(waUrl('', c))}" target="_blank" rel="noopener" ${c.length > 6000 ? 'hidden' : ''}>${ic('wa')} Mandármelo por WhatsApp</a>`); },
  import() { const c = sheet('Traer una copia o invitación', `<label for="imtx" style="margin-top:6px">Pegá el texto<textarea class="code" id="imtx" placeholder="MIEL1…"></textarea></label><button class="btn primary lg block" id="imok">Traer</button><label for="imf" class="btn block" style="flex-direction:row;color:var(--text);font-size:15px">${ic('upload')} Elegir un archivo<input type="file" id="imf" accept=".json,.txt,application/json,text/plain" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0"></label>`); c.querySelector('#imok').onclick = () => importText(c.querySelector('#imtx').value); c.querySelector('#imf').onchange = async (e) => { const f = e.target.files[0]; if (f) importText(await f.text()); }; },
  async wipe() { if (await ask('¿Borrar todo?', 'Se borran los planes, la racha, las medallas y los amigos de este dispositivo. No se puede deshacer. Si querés conservarlo, guardá una copia antes.', 'Borrar todo', true)) { store.del(KEY); store.del(DRAFT); store.del(TOUR); await DB.set(null); S = blank(); S.seen = today(); clearTimeout(idbT); ui.w = null; ui.t = { s: 1 }; ui.v = 'tour'; applyLook(); render(); } },
  // creador
  tpl(e) { const t = TEMPLATES.find((x) => x.id === e.dataset.id), d = defCfg(), c = { ...d, start: today(), ...(t ? JSON.parse(JSON.stringify(t.c)) : {}) }; c.times = { ...d.times, ...(t && t.c.times) }; if (c.mode === 'genero') c.seq = DEF_SEQ(); if (t) c.tn = t.n; ui.w = { step: t ? 4 : 1, c }; draft(); render(); },
  wback() { if (ui.w.step > 1 && !ui.w.c.tn && ui.w.c.mode !== 'fijo') ui.w.step--; else ui.w = null; draft(); render(); }, wnext() { ui.w.step++; draft(); render(); }, wstep(e) { ui.w.step = +e.dataset.n; draft(); render(); },
  scope(e) { W((c) => { c.scope = e.dataset.k; if (c.scope === 'partes' && c.books.length === 66) c.books = []; if (c.mode === 'listas') c.mode = 'libre'; if (c.scope === 'nt') delete c.daily.NT; if (c.seq) c.seq = seqFor(c); }); if (e.dataset.k === 'partes') app.querySelectorAll('.q2')[0]?.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' }); },
  sec(e) { const s = SECTIONS.find((x) => x.id === e.dataset.id); W((c) => { const all = s.b.every((b) => c.books.includes(b)); c.books = all ? c.books.filter((b) => !s.b.includes(b)) : [...new Set([...c.books, ...s.b])].sort((a, b) => a - b); }); },
  secop(e) { ui.w.open = { ...(ui.w.open || {}), [e.dataset.id]: !w_open(e.dataset.id) }; render(true); }, bk(e) { W((c) => { c.books = flip(c.books, +e.dataset.b); }); },
  times(e) { W((c) => { const g = e.dataset.g, o = c.times[g], n = Math.max(1, Math.min(12, o + +e.dataset.n)); if (g === 'AT') for (const k of ['SAL', 'PRO']) if (c.times[k] === o) c.times[k] = n; c.times[g] = n; }); },
  mode(e) { W((c) => { c.mode = e.dataset.k; if (c.mode === 'genero' && !c.matrix && !c.seq) c.seq = seqFor(c); if (c.mode !== 'fijo' && !c.days.length) c.days = TODOS.slice(); }); },
  gm(e) { W((c) => { if (e.dataset.k === 'seq') { c.seq = c.seq || seqFor(c); if (!c.days.length) c.days = TODOS.slice(); } else { c.seq = null; c.matrix = c.matrix || autoMatrix(c.days, seqFor(c)); } }); },
  sq(e) { W((c) => { c.seq = moveSeq(c.seq, e); }); }, sqAuto(e) { W((c) => { c.seq = e.dataset.k === '12' ? evenSeq(seqFor(c)) : seqFor(c); }); },
  order(e) { W((c) => { c.order = e.dataset.k; }); }, by(e) { W((c) => { c.by = e.dataset.k; }); },
  mx(e) { W((c) => { const g = e.dataset.g; c.matrix = { ...c.matrix, [g]: flip(c.matrix[g] || [], +e.dataset.n) }; }); },
  mxauto(e) { W((c) => { c.matrix = autoMatrix(e.dataset.k === '5' ? [1, 2, 3, 4, 5] : TODOS, GENRES.filter((g) => g.b.some((b) => cfgBooks(c).includes(b))).map((g) => g.id)); }); },
  daily(e) { W((c) => { const g = e.dataset.g; if (c.daily[g]) delete c.daily[g]; else c.daily[g] = 1; }); }, salm(e) { W((c) => { c.salMode = e.dataset.k; }); }, prom(e) { W((c) => { c.proMode = e.dataset.k; }); },
  wd(e) { W((c) => { c.days = flip(c.days, +e.dataset.n); }); }, wdq(e) { W((c) => { c.days = { 7: TODOS.slice(), 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] }[e.dataset.k]; }); },
  wst(e) { const tn = ui.w.c.tn; W((c) => { c.start = e.dataset.d; }); ui.w.c.tn = tn; }, dur(e) { W((c) => { c.dur = { k: 'dias', n: +e.dataset.n }; }); }, durf() { W((c) => { c.dur = { k: 'fecha', d: addDays(c.start, 364) }; }); },
  durk(e) { W((c) => { const k = e.dataset.k; if (c.dur.k !== k) c.dur = k === 'min' ? { k, n: 10 } : k === 'cap' ? { k, n: 3 } : { k, n: 365 }; }); },
  pace(e) { W((c) => { c.dur.n = Math.max(1, Math.min(120, c.dur.n + +e.dataset.n)); }); }, dated(e) { W((c) => { c.dated = +e.dataset.k; }); },
  wmake() {
    const c = ui.w.c, v = preview(c); if (!v) return; unlockAudio(); const name = c.mode === 'fijo' ? EDA.nombre : (c.name || autoName(c)).trim() || 'Mi plan'; const cfg = { ...c, name }; delete cfg.tn;
    const p = { id: uid(), name, cfg, dated: !!c.dated, tracks: v.p.tracks, days: v.p.days, made: today() }; p.wd = c.mode === 'genero' ? cfgDays(c, buildTracks(c)) : c.days; if (!S.plans.length && !Object.keys(S.act).length) S.created = today();
    S.plans.push(p); S.cur = p.id; ui.w = null; ui.v = 'hoy'; ui.cal = null; draft(); save(); render(); SFX.day(); FX.rain(COLS(), 90); setTimeout(() => { if (plan() === p && ui.v === 'hoy' && !document.querySelector('.sheet-wrap,.cel')) calSheet(true); }, 1100);
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  },
};
const countSent = () => { S.sent++; const out = extAch(S.sent >= 10 ? ['avisa10'] : []); save(); if (out.length) minor({ ach: out, books: [] }); };
const liveUp = (t) => { const v = preview(ui.w.c), l = document.getElementById('live'), b = app.querySelector('.wbar .btn'); if (l) l.innerHTML = liveTxt(v); if (b) b.disabled = !v; draft(); };
const IN = {
  name(e) { S.name = e.value.trim(); save(); }, goal(e) { S.goal = e.value.trim(); save(); if (ui.v === 'tour') app.querySelectorAll('[data-a=goalSet]').forEach((b) => b.classList.toggle('on', GOALS.some((g) => g.id === b.dataset.id && g.n === S.goal))); }, ver(e) { S.prefs.ver = +e.value; save(); }, hour(e) { if (/^\d\d:\d\d$/.test(e.value)) { S.prefs.hour = e.value; save(); const g = document.getElementById('gcal'); if (g) g.href = gcalUrl(plan()); } },
  chk(e) { S.prefs[e.dataset.f] = e.checked; save(); applyLook(); if (e.dataset.f === 'auto' && ui.v === 'amigos') render(true); if (e.dataset.f === 'sound' && e.checked) { unlockAudio(); SFX.check(3); } if (e.dataset.f === 'vibrate' && e.checked) buzz(40); },
  msg(e) { S.msgs[ui.msg] = e.value; save(); document.getElementById('msgrs').hidden = false; document.getElementById('msgpv').textContent = message(plan(), ui.msg, S.friends[0] || { n: 'Amigo' }); },
  shtx(e) { const b = document.getElementById('shb'); b.querySelectorAll('a').forEach((a) => { a.href = waUrl(a.dataset.p || '', e.value); }); },
  wname(e) { ui.w.c.name = e.value; draft(); }, wstart(e, ev) { if (ev.type === 'change' && /^\d{4}-/.test(e.value) && +e.value.slice(0, 4) > 2000) { const tn = ui.w.c.tn; W((c) => { c.start = e.value; }); ui.w.c.tn = tn; } }, wend(e, ev) { if (ev.type === 'change' && e.value > ui.w.c.start) W((c) => { c.dur = { k: 'fecha', d: e.value }; }); },
  wn(e, ev) { const n = Math.round(+e.value); if (n >= 1 && n <= 3650) { ui.w.c.dur = { k: 'dias', n }; ui.w.c.tn = null; if (ev.type === 'change') W(() => {}); else liveUp(); } },
  wrange(e, ev) { ui.w.c.dur.n = +e.value; ui.w.c.tn = null; e.closest('.card').querySelector('.stepper b').textContent = e.value; liveUp(); }, wchk(e) { ui.w.adv = true; W((c) => { c[e.dataset.f] = e.checked ? 1 : 0; }); },
  aend(e, ev) { if (ev.type === 'change' && e.value >= today()) { ui.adj.end = e.value; reSheet(); } },
};

// ---------- Eventos ----------
document.addEventListener('click', (ev) => { const e = ev.target.closest('[data-a]'); if (!e || e.disabled) return; if (e.tagName === 'A' && e.getAttribute('href') === '#') ev.preventDefault(); const f = A[e.dataset.a]; if (f) f(e, ev); });
for (const t of ['input', 'change']) document.addEventListener(t, (ev) => { const e = ev.target.closest('[data-i]'); if (e && IN[e.dataset.i] && !(t === 'input' && /checkbox|select/.test(e.type))) IN[e.dataset.i](e, ev); });
document.addEventListener('toggle', (ev) => { const d = ev.target; if (d.dataset && 'adv' in d.dataset && ui.w) { ui.w.adv = d.open; return; } if (!d.open || !d.dataset || !d.dataset.m) return; const m = d.querySelector('.ml'); if (m && !m.childElementCount) { const p = plan(); m.innerHTML = p.days.map((x, i) => (groupKey(p, i) === d.dataset.m ? dayRow(p, i) : '')).join(''); } }, true);
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { if (document.querySelector('.sheet-wrap:not(.bye)')) closeSheet(); else if (document.querySelector('.cel')) closeCel(); } });
addEventListener('scroll', () => ui.jar && ui.jar.wake(), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !S) return; if (S.seen !== today()) { const u = rollover(); boot2(u); if (!document.querySelector('.cel,.sheet-wrap') && ui.v === 'hoy') render(); } else if (ui.jar) ui.jar.wake(); });
addEventListener('storage', (ev) => { if (ev.key === KEY && ev.newValue) { try { const o = JSON.parse(ev.newValue); if (validState(o) && o.upd > S.upd) { S = hydrate(o); if (ui.v !== 'nuevo') render(true); } } catch (e) {} } });

// ---------- Inicio ----------
function boot2(usedShields) {
  const p = plan(); if (!p) return; const la = lastAct(), gap = la ? diffDays(la, today()) : 0;
  if (usedShields) setTimeout(() => popup('🛡️', usedShields > 1 ? `Usaste ${usedShields} comodines` : 'Usaste un comodín', 'Tu racha sigue viva'), 2300);
  S.gap = gap; if (gap >= 4 && p.days[0].d <= today() && S.hi !== today()) { S.hi = today(); save(); ui.wb = gap; }
}
function splash(done) {
  if (!S.prefs.quotes || RM() || !S.plans.length) return done(); const v = pick(VERSES.filter((x) => x[2] !== 'amigo' && x[0].length < 105)); const e = document.createElement('div'); e.className = 'splash'; e.innerHTML = `${LOGO}<blockquote>“${esc(v[0])}”</blockquote><small>${esc(v[1])}</small>`; document.body.appendChild(e); let k = false; const off = () => { if (k) return; k = true; e.classList.add('out'); setTimeout(() => e.remove(), 360); done(); }; e.onclick = off; setTimeout(off, 2300);
}
async function start() {
  const rd = (t) => { try { const o = JSON.parse(t || 'null'); return o && validState(o) ? o : null; } catch (e) { return null; } };
  let loc = rd(store.get(KEY)); const t0 = Date.now(), alt = rd(await DB.get()); if (alt && (!loc || (alt.upd || 0) > (loc.upd || 0))) loc = alt;
  let seed = null; try { seed = JSON.parse(document.getElementById('seed').textContent || 'null'); if (seed && !validState(seed)) seed = null; } catch (e) {}
  S = hydrate(loc || seed || blank()); if (!S.seen) S.seen = today(); applyLook();
  // Copia automática antes de estrenar una versión: si algo saliera mal, se vuelve atrás desde Ajustes
  if (loc && loc.plans.length && loc.app !== VERSION) { const o = { t: Date.now(), ver: loc.app || '', txt: JSON.stringify(loc) }; try { const d = await Promise.race([DB.open(), new Promise((_, no) => setTimeout(no, 1200))]); d.transaction('kv', 'readwrite').objectStore('kv').put(o, 'antes'); ui.old = o; } catch (e) {} } else if (loc) DB.get(1200, 'antes').then((o) => { ui.old = o; });
  S.app = VERSION;
  if (!loc && Date.now() - t0 > 1100) DB.get(20000).then((t) => { const o = rd(t); if (o && o.plans.length && !S.plans.length) { S = hydrate(o); ui.v = 'hoy'; ui.w = ui.t = null; rollover(); applyLook(); render(); } }); // el respaldo tardó en abrir
  const used = rollover(); if (!loc && seed) save(); boot2(used);
  try { ui.w = JSON.parse(store.get(DRAFT) || 'null'); if (ui.w && ui.w.c && ui.w.step) { if (S.plans.length) ui.w = null; else ui.v = 'nuevo'; } else ui.w = null; } catch (e) { ui.w = null; }
  const hash = location.hash.match(/^#p=((?:MIEL|MANA)1P.+)$/), quick = location.hash.match(/^#plan=ernesto/);
  if (!S.plans.length && !ui.w && !tourDone() && !hash && !quick) { let s = 1; try { s = JSON.parse(store.get(TOUR)).s || 1; } catch (e) {} ui.t = { s }; ui.v = 'tour'; } // primera vez
  render();
  if (quick) { try { history.replaceState(null, '', location.pathname); } catch (e) {} const has = S.plans.find((p) => p.cfg.mode === 'fijo'); if (has) { S.cur = has.id; ui.v = 'hoy'; ui.w = null; render(); } else { ui.v = 'nuevo'; A.tpl({ dataset: { id: 'eda' } }); } return; }
  if (hash) { try { history.replaceState(null, '', location.pathname); } catch (e) {} importText(decodeURIComponent(hash[1])); return; }
  splash(async () => { if (loc && seed && seed.upd > loc.upd && await ask('Hay un progreso más nuevo', 'Este archivo trae un progreso más reciente que el guardado en este dispositivo. ¿Lo usamos?', 'Usar el nuevo')) { S = hydrate(seed); save(); applyLook(); render(); } if (ui.wb) { welcomeBack(ui.wb); ui.wb = 0; } });
}
start();
if (ENV === 'web' && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) {
  // Se actualiza sola: al volver a la app busca la versión nueva y la estrena cuando no la estás mirando
  const sw = navigator.serviceWorker; let had = !!sw.controller, fresh = false; sw.register('sw.js').catch(() => {});
  sw.addEventListener('controllerchange', () => { if (had) fresh = true; had = true; });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { sw.getRegistration().then((r) => r && r.update()).catch(() => {}); return; }
    if (fresh && !ui.w && ui.v !== 'tour' && !document.querySelector('.cel,.sheet-wrap')) setTimeout(() => { if (document.visibilityState === 'hidden') location.reload(); }, 400);
  });
}
