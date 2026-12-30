// Miniaturas 1200×630 para los links (WhatsApp, Telegram, mail). No va dentro de la app: lo usa paginas.py
function ogImage(o) {
  const W = 1200, H = 630, P = 72, a = ACCENTS[0], cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#0e0e10'; x.fillRect(0, 0, W, H); glow(x, 930, 300, 760, a.c, '88'); combs(x, W, H, 66, [[0, 2], [-1, 2, 1], [0, 3, 1], [-1, 3], [0, 1], [-2, 3]], a);
  drips(x, W, 28, [[0.4, 32, 70], [0.5, 42, 112], [0.6, 30, 58], [0.915, 44, 138], [0.975, 30, 76]], a);
  logoAt(x, P, 66, 62, a); x.fillStyle = '#c9c9cf'; x.font = FF(700, 30); x.fillText('Miel', P + 80, 107);
  const jw = 300; glow(x, 960, 350, 330, '#f2c94c', '38'); jarAt(x, 810, 128, jw, o.level, o.orbs); if (o.emoji) { x.font = '130px sans-serif'; x.fillText(o.emoji, 720, 545); }
  const tw = 700; x.fillStyle = a.c2; x.font = FF(700, 36); x.fillText(o.top, P, 206);
  const T = fitT(x, o.title, tw - 20, 2, o.title.length < 8 ? 160 : 104, 60); x.fillStyle = '#fff'; x.font = FF(800, T.fs); let y = 212 + T.fs * 0.9; T.L.forEach((l) => { x.fillText(l, P - 4, y); y += T.fs * 1.04; });
  y += 66 - T.fs * 1.04; if (o.lines) y = Math.max(y, 418);
  if (o.lines) o.lines.forEach(([c, t]) => { x.fillStyle = c; x.beginPath(); x.arc(P + 9, y - 11, 9, 0, 7); x.fill(); x.fillStyle = '#f3f3f4'; x.font = FF(600, 33); x.fillText(wrapT(x, t, tw - 60, 1)[0], P + 34, y); y += 48; });
  else if (o.sub) { const B = fitT(x, o.sub, tw - 20, 3, 36, 28, 600); x.fillStyle = '#f3f3f4'; x.font = FF(600, B.fs); B.L.forEach((l) => { x.fillText(l, P, y); y += B.fs * 1.3; }); }
  if (o.bar !== undefined) { x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(P, 524, 620, 24, 12); x.fill(); x.fillStyle = honey(x, 524, 548, a); x.beginPath(); x.roundRect(P, 524, Math.max(24, 620 * o.bar), 24, 12); x.fill(); }
  x.fillStyle = '#b4b4bc'; x.font = FF(600, 25); x.fillText(o.foot, P, H - 36);
  return cv;
}
function ogData(kind, id) {
  const G = GENRES.map((g) => g.c), orb = (n) => Array.from({ length: n }, (_, i) => G[(i * 3) % 7]);
  if (kind === 'e') { const n = id, us = [0, 1, 2].map((k) => [k, FIX[(n - 1) * 3 + k].parts[0][1], -1, (n - 1) * 3 + k]), k = ((n - 1) % 7) + 1;
    return { img: { top: 'Hoy completé', title: `Día ${n}`, lines: us.map((u) => [gcol(u), shortU(u)]), level: n === 365 ? 1 : k / 7, orbs: orb(n === 365 ? 7 : k), foot: `Plan cronológico de ${EDA.autor}` }, title: `Día ${n} ✅ ${us.map(shortU).join(' · ')}`, desc: `Voy leyendo la Biblia en orden cronológico, con un salmo y un consejo de sabiduría cada día. Plan de ${EDA.autor}. ¿Te sumás?`, h: `Día ${n} completo`, read: us.map((u) => [EDA.tracks[u[0]], shortU(u), yvUrl(u, 149)]) }; }
  if (kind === 'v') { const done = id === 100;
    return { img: { top: id ? (done ? 'De principio a fin' : 'Mi plan de lectura bíblica') : 'Mi plan de lectura bíblica', title: id ? (done ? '¡Plan cumplido!' : `${id}%`) : '¡Empecé!', sub: '“Dulces más que miel, y que la que destila del panal.” Salmo 19:10', bar: done ? undefined : id / 100, level: Math.max(0.07, id / 100), orbs: orb(Math.round((id / 100) * 7)), foot: 'alopezreale.github.io/miel' }, title: id ? (done ? '🏆 ¡Terminé mi plan de lectura bíblica!' : `Ya voy por el ${id}% de mi plan de lectura bíblica 🍯`) : 'Empecé mi plan de lectura bíblica 🍯', desc: 'Cada día un poco, y el frasco se va llenando. Armá tu plan y leamos juntos.', h: id ? (done ? '¡Plan cumplido!' : `${id}% del plan`) : '¡Empecé mi plan!' }; }
  if (kind === 'm') { const q = ACHIEVEMENTS.find((z) => z.id === id); return { img: { top: 'Nueva medalla', title: q.n, sub: yo(q.d), emoji: q.e, level: 0.62, orbs: orb(4), foot: 'alopezreale.github.io/miel' }, title: `${q.e} Nueva medalla: ${q.n}`, desc: `${yo(q.d)}. Estoy leyendo la Biblia con Miel, ¿te sumás?`, h: q.n }; }
  return { img: { top: 'Tu plan de lectura bíblica', title: 'A tu medida', sub: '“Dulces más que miel, y que la que destila del panal.” Salmo 19:10', level: 0.8, orbs: orb(5), foot: 'alopezreale.github.io/miel' } };
}
