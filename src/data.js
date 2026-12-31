// ---------- Datos de la Biblia ----------
// W = palabras por capítulo y V = versículos por capítulo (contados sobre Reina-Valera 1909, dominio público)
const WV = /*__WV__*/{ W: [], V: [] };
const BOOKS = [
  ['GEN', 'Génesis', 'Gn'], ['EXO', 'Éxodo', 'Éx'], ['LEV', 'Levítico', 'Lv'], ['NUM', 'Números', 'Nm'], ['DEU', 'Deuteronomio', 'Dt'],
  ['JOS', 'Josué', 'Jos'], ['JDG', 'Jueces', 'Jue'], ['RUT', 'Rut', 'Rt'], ['1SA', '1 Samuel', '1 S'], ['2SA', '2 Samuel', '2 S'], ['1KI', '1 Reyes', '1 R'], ['2KI', '2 Reyes', '2 R'],
  ['1CH', '1 Crónicas', '1 Cr'], ['2CH', '2 Crónicas', '2 Cr'], ['EZR', 'Esdras', 'Esd'], ['NEH', 'Nehemías', 'Neh'], ['EST', 'Ester', 'Est'],
  ['JOB', 'Job', 'Job'], ['PSA', 'Salmos', 'Sal'], ['PRO', 'Proverbios', 'Pr'], ['ECC', 'Eclesiastés', 'Ec'], ['SNG', 'Cantares', 'Cnt'],
  ['ISA', 'Isaías', 'Is'], ['JER', 'Jeremías', 'Jer'], ['LAM', 'Lamentaciones', 'Lm'], ['EZK', 'Ezequiel', 'Ez'], ['DAN', 'Daniel', 'Dn'],
  ['HOS', 'Oseas', 'Os'], ['JOL', 'Joel', 'Jl'], ['AMO', 'Amós', 'Am'], ['OBA', 'Abdías', 'Abd'], ['JON', 'Jonás', 'Jon'], ['MIC', 'Miqueas', 'Mi'], ['NAM', 'Nahúm', 'Nah'],
  ['HAB', 'Habacuc', 'Hab'], ['ZEP', 'Sofonías', 'Sof'], ['HAG', 'Hageo', 'Hag'], ['ZEC', 'Zacarías', 'Zac'], ['MAL', 'Malaquías', 'Mal'],
  ['MAT', 'Mateo', 'Mt'], ['MRK', 'Marcos', 'Mr'], ['LUK', 'Lucas', 'Lc'], ['JHN', 'Juan', 'Jn'], ['ACT', 'Hechos', 'Hch'],
  ['ROM', 'Romanos', 'Ro'], ['1CO', '1 Corintios', '1 Co'], ['2CO', '2 Corintios', '2 Co'], ['GAL', 'Gálatas', 'Gá'], ['EPH', 'Efesios', 'Ef'], ['PHP', 'Filipenses', 'Fil'], ['COL', 'Colosenses', 'Col'],
  ['1TH', '1 Tesalonicenses', '1 Ts'], ['2TH', '2 Tesalonicenses', '2 Ts'], ['1TI', '1 Timoteo', '1 Ti'], ['2TI', '2 Timoteo', '2 Ti'], ['TIT', 'Tito', 'Tit'], ['PHM', 'Filemón', 'Flm'],
  ['HEB', 'Hebreos', 'He'], ['JAS', 'Santiago', 'Stg'], ['1PE', '1 Pedro', '1 P'], ['2PE', '2 Pedro', '2 P'], ['1JN', '1 Juan', '1 Jn'], ['2JN', '2 Juan', '2 Jn'], ['3JN', '3 Juan', '3 Jn'], ['JUD', 'Judas', 'Jud'],
  ['REV', 'Apocalipsis', 'Ap'],
];
const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Secciones para elegir qué leer
const SECTIONS = [
  { id: 'pent', n: 'Pentateuco', b: rng(0, 4), t: 'AT' },
  { id: 'hist', n: 'Históricos', b: rng(5, 16), t: 'AT' },
  { id: 'sal', n: 'Salmos', b: [18], t: 'AT' },
  { id: 'poe', n: 'Poesía y sabiduría', b: [17, 19, 20, 21], t: 'AT' },
  { id: 'pma', n: 'Profetas mayores', b: rng(22, 26), t: 'AT' },
  { id: 'pme', n: 'Profetas menores', b: rng(27, 38), t: 'AT' },
  { id: 'eva', n: 'Evangelios', b: rng(39, 42), t: 'NT' },
  { id: 'hch', n: 'Hechos', b: [43], t: 'NT' },
  { id: 'pab', n: 'Cartas de Pablo', b: rng(44, 56), t: 'NT' },
  { id: 'gen', n: 'Cartas generales', b: rng(57, 64), t: 'NT' },
  { id: 'apo', n: 'Apocalipsis', b: [65], t: 'NT' },
];
// Géneros (para "un género por día" y para los colores)
const GENRES = [
  { id: 'ley', n: 'Ley', e: '📜', c: '#f2994a', b: rng(0, 4), g: 'AT' },
  { id: 'his', n: 'Historia', e: '⚔️', c: '#e0bb4a', b: rng(5, 16), g: 'AT' },
  { id: 'sal', n: 'Salmos', e: '🎵', c: '#3ccf8e', b: [18], g: 'SAL' },
  { id: 'poe', n: 'Poesía y sabiduría', e: '💡', c: '#4cc3d9', b: [17, 19, 20, 21], g: 'AT' },
  { id: 'pro', n: 'Profecía', e: '🔥', c: '#a98bff', b: rng(22, 38), g: 'AT' },
  { id: 'eva', n: 'Evangelios y Hechos', e: '✝️', c: '#ff6b57', b: rng(39, 43), g: 'NT' },
  { id: 'car', n: 'Cartas y Apocalipsis', e: '✉️', c: '#5c9dff', b: rng(44, 65), g: 'NT' },
];
const GENRE_OF = []; GENRES.forEach((g, i) => g.b.forEach((b) => { GENRE_OF[b] = i; }));

// Orden cronológico aproximado, capítulo por capítulo (libro:desde-hasta)
const CRONO = 'GEN:1-11 JOB:1-42 GEN:12-50 EXO:1-40 LEV:1-27 NUM:1-14 PSA:90 NUM:15-36 DEU:1-34 PSA:91 JOS:1-24 JDG:1-21 RUT:1-4 1SA:1-20 PSA:11 PSA:59 1SA:21-24 PSA:7 PSA:27 PSA:31 PSA:34 PSA:52 PSA:56 PSA:120 PSA:140-142 1SA:25-27 PSA:17 PSA:35 PSA:54 PSA:63 1SA:28-31 PSA:18 PSA:121 PSA:123-125 PSA:128-130 2SA:1-4 PSA:6 PSA:8-10 PSA:14 PSA:16 PSA:19 PSA:21 1CH:1-2 PSA:43-45 PSA:49 PSA:84-85 PSA:87 1CH:3-5 PSA:73 PSA:77-78 1CH:6 PSA:81 PSA:88 PSA:92-93 1CH:7-10 PSA:102-104 2SA:5 1CH:11-12 PSA:133 PSA:106-107 2SA:6 1CH:13-16 PSA:1-2 PSA:15 PSA:22-24 PSA:47 PSA:68 PSA:89 PSA:96 PSA:100-101 PSA:105 PSA:132 2SA:7 1CH:17 PSA:25 PSA:29 PSA:33 PSA:36 PSA:39 2SA:8-9 1CH:18 PSA:50 PSA:53 PSA:60 PSA:75 2SA:10 1CH:19 PSA:20 PSA:65-67 PSA:69-70 2SA:11-12 1CH:20 PSA:32 PSA:51 PSA:86 PSA:122 2SA:13-15 PSA:3-4 PSA:12-13 PSA:28 PSA:55 2SA:16-18 PSA:26 PSA:40 PSA:58 PSA:61-62 PSA:64 2SA:19-21 PSA:5 PSA:38 PSA:41-42 2SA:22-23 PSA:57 PSA:95 PSA:97-99 2SA:24 1CH:21-22 PSA:30 PSA:108-110 1CH:23-25 PSA:131 PSA:138-139 PSA:143-145 1CH:26-29 PSA:127 PSA:111-118 1KI:1-2 PSA:37 PSA:71 PSA:94 PSA:119 1KI:3-4 2CH:1 PSA:72 SNG:1-8 PRO:1-24 1KI:5-6 2CH:2-3 1KI:7 2CH:4 1KI:8 2CH:5-7 PSA:136 PSA:134 PSA:146-150 1KI:9 2CH:8 PRO:25-29 ECC:1-12 1KI:10-11 2CH:9 PRO:30-31 1KI:12-14 2CH:10-12 1KI:15 2CH:13-16 1KI:16 2CH:17 1KI:17-22 2CH:18-23 OBA:1 PSA:82-83 2KI:1-13 2CH:24 2KI:14 2CH:25 JON:1-4 2KI:15 2CH:26 ISA:1-8 AMO:1-9 2CH:27 ISA:9-12 MIC:1-7 2CH:28 2KI:16-17 ISA:13-27 HOS:1-14 2KI:18 2CH:29-31 PSA:48 ISA:28-36 2KI:19 ISA:37 PSA:46 PSA:76 PSA:80 PSA:135 2KI:20 ISA:38-39 2CH:32 ISA:40-66 2KI:21 2CH:33 NAM:1-3 2KI:22-23 2CH:34-35 ZEP:1-3 HAB:1-3 JER:1-39 PSA:74 PSA:79 2KI:24-25 2CH:36 JER:40-52 LAM:1-5 EZK:1-48 JOL:1-3 DAN:1-12 EZR:1-6 PSA:137 HAG:1-2 ZEC:1-14 EST:1-10 EZR:7-10 NEH:1-13 PSA:126 MAL:1-4 '
  + 'LUK:1 JHN:1 MAT:1 LUK:2 MAT:2-3 MRK:1 LUK:3 MAT:4 LUK:4-5 JHN:2-4 MAT:8 MRK:2 JHN:5 MAT:12 MRK:3 LUK:6 MAT:5-7 MAT:9 LUK:7 MAT:11 LUK:11 MAT:13 LUK:8 MRK:4-5 MAT:10 MAT:14 MRK:6 LUK:9 JHN:6 MAT:15 MRK:7 MAT:16 MRK:8 MAT:17 MRK:9 MAT:18 JHN:7-10 LUK:10 LUK:12-17 JHN:11 LUK:18 MAT:19 MRK:10 MAT:20-21 LUK:19 MRK:11 JHN:12 MAT:22 MRK:12 MAT:23 LUK:20-21 MRK:13 MAT:24-25 MAT:26 MRK:14 LUK:22 JHN:13-17 MAT:27 MRK:15 LUK:23 JHN:18-19 MAT:28 MRK:16 LUK:24 JHN:20-21 ACT:1-14 JAS:1-5 ACT:15-16 GAL:1-6 ACT:17 1TH:1-5 2TH:1-3 ACT:18-19 1CO:1-16 2CO:1-13 ROM:1-16 ACT:20-28 COL:1-4 PHM:1 EPH:1-6 PHP:1-4 1TI:1-6 TIT:1-3 1PE:1-5 HEB:1-13 2TI:1-4 2PE:1-3 JUD:1 1JN:1-5 2JN:1 3JN:1 REV:1-22';
const TANAJ = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 22, 23, 25, ...rng(27, 38), 18, 17, 19, 7, 21, 20, 24, 16, 26, 14, 15, 12, 13];
const ESCRITO = [58, 47, 51, 52, 45, 46, 44, 40, 56, 50, 48, 49, 41, 43, 53, 55, 59, 54, 60, 39, 57, 64, 42, 61, 62, 63, 65];
// Diez listas a la vez (sistema de Grant Horner)
const LISTAS = [
  ['Evangelios', rng(39, 42)], ['Pentateuco', rng(0, 4)], ['Cartas I', [44, 45, 46, 47, 48, 49, 50, 57]], ['Cartas II', [51, 52, 53, 54, 55, 56, 58, 59, 60, 61, 62, 63, 64, 65]],
  ['Sabiduría', [17, 20, 21]], ['Salmos', [18]], ['Proverbios', [19]], ['Historia', rng(5, 16)], ['Profetas', rng(22, 38)], ['Hechos', [43]],
];

// Versiones en YouVersion (número en bible.com)
const VERSIONS = [
  { id: 149, a: 'RVR1960', n: 'Reina-Valera 1960', g: 'Español' },
  { id: 146, a: 'RVC', n: 'Reina-Valera Contemporánea', g: 'Español' },
  { id: 127, a: 'NTV', n: 'Nueva Traducción Viviente', g: 'Español' },
  { id: 128, a: 'NVI', n: 'Nueva Versión Internacional', g: 'Español' },
  { id: 103, a: 'NBLA', n: 'Nueva Biblia de las Américas', g: 'Español' },
  { id: 28, a: 'BLPH', n: 'La Palabra (Hispanoamérica)', g: 'Español' },
  { id: 52, a: 'DHH94I', n: 'Dios Habla Hoy', g: 'Español' },
  { id: 176, a: 'TLA', n: 'Traducción en Lenguaje Actual', g: 'Español' },
  { id: 197, a: 'PDT', n: 'La Palabra de Dios para Todos', g: 'Español' },
  { id: 753, a: 'NBV', n: 'Nueva Biblia Viva', g: 'Español' },
  { id: 89, a: 'LBLA', n: 'La Biblia de las Américas', g: 'Español' },
  { id: 222, a: 'BHTI', n: 'La Biblia Hispanoamericana', g: 'Español' },
  { id: 1782, a: 'RVA2015', n: 'Reina-Valera Actualizada', g: 'Español' },
  { id: 150, a: 'RVR95', n: 'Reina-Valera 1995', g: 'Español' },
  { id: 1718, a: 'RVR09', n: 'Reina-Valera 1909', g: 'Español' },
  { id: 2664, a: 'NVIs', n: 'NVI Simplificada', g: 'Español' },
  { id: 178, a: 'TLAI', n: 'Lenguaje Actual Interconfesional', g: 'Español' },
  { id: 411, a: 'DHH94PC', n: 'Dios Habla Hoy (con deuterocanónicos)', g: 'Español' },
  { id: 1076, a: 'JBS', n: 'Biblia del Jubileo', g: 'Español' },
  { id: 3291, a: 'VBL', n: 'Versión Biblia Libre', g: 'Español' },
];

// ---------- Plantillas ----------
const TODOS = [0, 1, 2, 3, 4, 5, 6];
const ALLB = rng(0, 65), ATB = rng(0, 38), NTB = rng(39, 65);
const TEMPLATES = [
  { id: 'eda', e: '🍯', n: 'Cronológico, con Salmos y Sapienciales todos los días', d: 'Cada día, tres lecturas: la historia bíblica en el orden en que ocurrió, un salmo para orar y un consejo de los libros de sabiduría', by: 'Ernesto David Alberti', c: { scope: 'todo', mode: 'fijo', dated: 0, dur: { k: 'dias', n: 365 } } },
  { id: 'anio', e: '📖', n: 'La Biblia en 1 año', d: 'Antiguo y Nuevo Testamento juntos, todos los días', c: { scope: 'todo', daily: { NT: 1 }, dur: { k: 'dias', n: 365 } } },
  { id: 'genero', e: '🎨', n: 'Un género por vez', d: 'Ley, Historia, Salmos, Poesía, Profecía, Evangelios y Cartas, uno atrás del otro. Leas los días que leas, siempre toca el que sigue', c: { scope: 'todo', mode: 'genero', dur: { k: 'dias', n: 364 } } },
  { id: 'nt2', e: '✨', n: 'Biblia entera + 2 veces el NT', d: 'En 1 año, con algo del Nuevo Testamento cada día', c: { scope: 'todo', daily: { NT: 1 }, times: { NT: 2 }, dur: { k: 'dias', n: 365 } } },
  { id: 'corrido', e: '➡️', n: 'De Génesis a Apocalipsis', d: 'De corrido, en orden, en 1 año', c: { scope: 'todo', dur: { k: 'dias', n: 365 } } },
  { id: 'crono', e: '⏳', n: 'Cronológico simple', d: 'Una sola lectura por día, capítulo por capítulo, en el orden de los hechos', c: { scope: 'todo', order: 'crono', dur: { k: 'dias', n: 365 } } },
  { id: 'cuatro', e: '🍀', n: 'Cuatro lecturas por día', d: 'Al estilo M’Cheyne: una vez el Antiguo, dos veces el Nuevo y los Salmos, en 1 año', c: { scope: 'todo', daily: { NT: 1, SAL: 1 }, times: { NT: 2, SAL: 2 }, lanes: 1, dur: { k: 'dias', n: 365 } } },
  { id: 'nthabil', e: '💼', n: 'Nuevo Testamento, lunes a viernes', d: 'Unos 3 minutos por día durante 1 año, con el fin de semana libre', c: { scope: 'nt', days: [1, 2, 3, 4, 5], dur: { k: 'dias', n: 365 } } },
  { id: 'nt90', e: '⚡', n: 'Nuevo Testamento en 90 días', d: 'Unos 10 minutos por día', c: { scope: 'nt', dur: { k: 'dias', n: 90 } } },
  { id: 'b90', e: '🏃', n: 'La Biblia en 90 días', d: 'Intensivo: cerca de 40 minutos por día', c: { scope: 'todo', dur: { k: 'dias', n: 90 } } },
  { id: 'evan', e: '✝️', n: 'Los 4 Evangelios en 40 días', d: 'La vida de Jesús de principio a fin', c: { scope: 'partes', books: rng(39, 42), dur: { k: 'dias', n: 40 } } },
  { id: 'juan', e: '🌱', n: 'Juan en 21 días', d: 'Ideal para empezar: un capítulo por día', c: { scope: 'partes', books: [42], dur: { k: 'dias', n: 21 } } },
  { id: 'sal', e: '🎵', n: 'Un salmo por día', d: 'Los 150 Salmos en 5 meses', c: { scope: 'partes', books: [18], by: 'cap', dur: { k: 'dias', n: 150 } } },
  { id: 'prov', e: '💡', n: 'Proverbios en 31 días', d: 'Un capítulo de sabiduría por día', c: { scope: 'partes', books: [19], by: 'cap', dur: { k: 'dias', n: 31 } } },
  { id: 'horner', e: '🔟', n: 'Diez capítulos, diez listas', d: 'Sistema de Grant Horner: un capítulo de cada lista por día', c: { scope: 'todo', mode: 'listas', dur: { k: 'dias', n: 250 } } },
];

// ---------- Objetivos (guía inicial) ----------
const GOALS = [
  { id: 'biblia', e: '📖', n: 'Leer toda la Biblia', d: 'De punta a punta, sin apuro', t: ['eda', 'anio'] },
  { id: 'habito', e: '🌱', n: 'Leer la Biblia todos los días', d: 'Que sea un hábito, aunque sea un ratito', t: ['juan', 'nthabil', 'sal'] },
  { id: 'jesus', e: '✝️', n: 'Conocer más a Jesús', d: 'Empezando por los Evangelios', t: ['evan', 'juan'] },
  { id: 'volver', e: '🏠', n: 'Volver a leer la Biblia', d: 'Dejé hace un tiempo y quiero retomar', t: ['juan', 'nt90'] },
];

// ---------- Niveles, colores y logros ----------
const TITLES = [[1, 'Semilla'], [3, 'Brote'], [5, 'Raíz'], [8, 'Tallo firme'], [12, 'Rama verde'], [16, 'En flor'], [20, 'Con fruto'], [25, 'Árbol junto al río'], [30, 'Bosque'], [40, 'Cedro del Líbano']];
const xpForLevel = (L) => Math.round(120 * Math.pow(Math.max(0, L - 1), 1.6));
const ACCENTS = [
  { id: 'naranja', n: 'Brasa', c: '#e4572e', c2: '#ff7a45', lvl: 1 },
  { id: 'lima', n: 'Olivo', c: '#5f9e33', c2: '#9be35f', lvl: 3 },
  { id: 'azul', n: 'Jordán', c: '#2f7cf6', c2: '#5c9dff', lvl: 5 },
  { id: 'violeta', n: 'Púrpura', c: '#8b5cf6', c2: '#a98bff', lvl: 8 },
  { id: 'rosa', n: 'Granada', c: '#e83e8c', c2: '#ff6aab', lvl: 12 },
  { id: 'oro', n: 'Oro', c: '#b98a12', c2: '#f2c94c', lvl: 20 },
];
const ACHIEVEMENTS = [
  { id: 'primera', e: '🌱', n: 'Primera cucharada', d: 'Marcaste tu primera lectura' },
  { id: 'dia1', e: '🎉', n: 'Día uno', d: 'Completaste tu primer día' },
  { id: 'r3', e: '🔥', n: 'Arde', d: '3 días de lectura sin cortar' },
  { id: 'r7', e: '🔥', n: 'Una semana entera', d: 'Completaste todos los días de tu semana' },
  { id: 'r14', e: '⚡', n: 'Dos semanas', d: 'Dos semanas completas al hilo' },
  { id: 'r30', e: '🌋', n: 'Un mes en llamas', d: 'Un mes seguido, según los días de tu plan' },
  { id: 'r100', e: '💯', n: 'Cien al hilo', d: '100 días de lectura sin cortar' },
  { id: 'r365', e: '👑', n: 'Un año sin parar', d: 'Un año seguido, según los días de tu plan' },
  { id: 'f1', e: '🫙', n: 'Primer frasco', d: 'Llenaste un frasco de miel' },
  { id: 'f4', e: '🍯', n: 'Alacena', d: '4 frascos llenos' },
  { id: 'f12', e: '🏺', n: 'Despensa', d: '12 frascos llenos' },
  { id: 'f52', e: '🏞️', n: 'Leche y miel', d: '52 frascos llenos' },
  { id: 'lib1', e: '📗', n: 'Libro cerrado', d: 'Terminaste un libro de la Biblia' },
  { id: 'lib10', e: '📚', n: 'Biblioteca', d: '10 libros terminados' },
  { id: 'lib33', e: '🗂️', n: 'Mitad de los libros', d: '33 libros terminados' },
  { id: 'pent', e: '📜', n: 'La Ley completa', d: 'Leíste todo el Pentateuco' },
  { id: 'evan', e: '✝️', n: 'Buenas noticias', d: 'Leíste los 4 Evangelios' },
  { id: 'salm', e: '🎵', n: 'Cantor', d: 'Leíste los 150 Salmos' },
  { id: 'nt', e: '🕊️', n: 'Nuevo Pacto', d: 'Leíste todo el Nuevo Testamento' },
  { id: 'at', e: '🏔️', n: 'De Génesis a Malaquías', d: 'Leíste todo el Antiguo Testamento' },
  { id: 'b10', e: '🥉', n: '10% de la Biblia', d: 'Una décima parte leída' },
  { id: 'b25', e: '🥈', n: 'Un cuarto', d: '25% de la Biblia' },
  { id: 'b50', e: '🥇', n: 'Mitad de camino', d: '50% de la Biblia' },
  { id: 'b100', e: '🏆', n: 'La Biblia entera', d: '¡De tapa a tapa!' },
  { id: 'volver', e: '🏠', n: 'Volver a casa', d: 'Retomaste después de una pausa' },
  { id: 'aldia', e: '🏃', n: 'Al día', d: 'Te pusiste al día con lo atrasado' },
  { id: 'maraton', e: '🏅', n: 'Maratón', d: 'Leíste 10 capítulos en un día' },
  { id: 'temprano', e: '🌅', n: 'De madrugada', d: 'Completaste el día antes de las 7' },
  { id: 'noche', e: '🌙', n: 'Vigilia', d: 'Completaste el día después de las 22' },
  { id: 'amigo', e: '🤝', n: 'Mejor son dos', d: 'Sumaste un amigo para rendir cuentas' },
  { id: 'avisa10', e: '💬', n: 'Hierro con hierro', d: 'Avisaste 10 veces a tus amigos' },
  { id: 'plan', e: '🎯', n: 'Plan cumplido', d: 'Terminaste un plan completo' },
  { id: 'n5', e: '⭐', n: 'Nivel 5', d: 'Llegaste al nivel 5' },
  { id: 'n10', e: '🌟', n: 'Nivel 10', d: 'Llegaste al nivel 10' },
  { id: 'n20', e: '💎', n: 'Nivel 20', d: 'Llegaste al nivel 20' },
];

// ---------- Palabras de ánimo ----------
const PHRASES = {
  dia: [
    'Más dulce que la miel.', 'Un día más con la Palabra adentro.', 'Lo que sembraste hoy, crece aunque no lo veas.', 'Así se construye: un capítulo a la vez.',
    'Nadie se arrepiente de haber leído.', 'Tu constancia vale más que tu velocidad.', 'Hoy elegiste lo importante.', 'Que lo de hoy te acompañe todo el día.',
    'La raíz creció un poco más.', 'Miel para el alma. Mañana hay más.', 'Cumpliste. Disfrutalo.', 'Un paso más en la historia más grande.',
    'Lo leíste. Ahora, a vivirlo.', 'Esto que hacés en silencio, da fruto.', 'Qué bueno verte acá de nuevo.', 'Fiel en lo poco. Se nota.',
  ],
  frasco: ['Semana completa. ¡El frasco no da más!', 'Llenaste el frasco. Tu alacena crece.', '¡Rebalsó! Una semana entera de miel guardada.', 'Frasco lleno. Empieza uno nuevo.'],
  vuelta: ['La miel no se echa a perder: te estaba esperando.', 'No importa cuánto pasó. Importa que estás acá.', 'Nadie te está contando los días que faltaste.', 'El panal sigue lleno.', 'Volver también es avanzar.'],
  atraso: ['Un capítulo ya es volver a arrancar.', 'Sin culpa: elegí cómo seguir y listo.', 'Atrasarse es parte. Dejar no.', 'Hoy es buen día para retomar.'],
  hola: ['¿Listo para la miel de hoy?', 'Unos minutos y tenés tu día completo.', 'Buscá un lugar tranquilo y arrancá.', 'Poquito y todos los días.', 'Lo de hoy, hoy.', 'Antes de las noticias, la Buena Noticia.', 'Empezá por el primero. El resto sale solo.'],
};
// Reina-Valera 1909 (dominio público)
const VERSES = [
  ['Deseables son más que el oro, y más que mucho oro afinado; y dulces más que miel, y que la que destila del panal.', 'Salmo 19:10', 'hoy'],
  ['¡Cuán dulces son a mi paladar tus palabras! Más que la miel a mi boca.', 'Salmo 119:103', 'dia'],
  ['Mejor me es la ley de tu boca, que millares de oro y plata.', 'Salmo 119:72', 'dia'],
  ['Por eso he amado tus mandamientos más que el oro, y más que oro muy puro.', 'Salmo 119:127', 'dia'],
  ['Heme gozado en el camino de tus testimonios, como sobre toda riqueza.', 'Salmo 119:14', 'dia'],
  ['Gózome yo en tu palabra, como el que halla muchos despojos.', 'Salmo 119:162', 'dia'],
  ['Por heredad he tomado tus testimonios para siempre; porque son el gozo de mi corazón.', 'Salmo 119:111', 'dia'],
  ['Nunca jamás me olvidaré de tus mandamientos; porque con ellos me has vivificado.', 'Salmo 119:93', 'hoy'],
  ['Yo anduve errante como oveja extraviada; busca a tu siervo; porque no me he olvidado de tus mandamientos.', 'Salmo 119:176', 'vuelta'],
  ['Lámpara es a mis pies tu palabra, y lumbrera a mi camino.', 'Salmo 119:105', 'dia'],
  ['No con solo el pan vivirá el hombre, mas con toda palabra que sale de la boca de Dios.', 'Mateo 4:4', 'dia'],
  ['Será como el árbol plantado junto a arroyos de aguas, que da su fruto en su tiempo.', 'Salmo 1:3', 'dia'],
  ['En mi corazón he guardado tus dichos, para no pecar contra ti.', 'Salmo 119:11', 'dia'],
  ['Abre mis ojos, y miraré las maravillas de tu ley.', 'Salmo 119:18', 'hoy'],
  ['¡Cuánto amo yo tu ley! Todo el día es ella mi meditación.', 'Salmo 119:97', 'dia'],
  ['Halláronse tus palabras, y yo las comí; y tu palabra me fue por gozo y por alegría de mi corazón.', 'Jeremías 15:16', 'dia'],
  ['La palabra de Dios es viva y eficaz, y más penetrante que toda espada de dos filos.', 'Hebreos 4:12', 'hoy'],
  ['Yo soy el pan de vida: el que a mí viene, nunca tendrá hambre.', 'Juan 6:35', 'dia'],
  ['La palabra de Cristo habite en vosotros en abundancia.', 'Colosenses 3:16', 'hoy'],
  ['Gustad, y ved que es bueno Jehová: dichoso el hombre que confiará en él.', 'Salmo 34:8', 'hoy'],
  ['Sécase la hierba, cáese la flor: mas la palabra del Dios nuestro permanece para siempre.', 'Isaías 40:8', 'hoy'],
  ['¿No ardía nuestro corazón en nosotros, mientras nos hablaba en el camino?', 'Lucas 24:32', 'dia'],
  ['Me buscaréis y hallaréis, porque me buscaréis de todo vuestro corazón.', 'Jeremías 29:13', 'hoy'],
  ['Mas sed hacedores de la palabra, y no tan solamente oidores.', 'Santiago 1:22', 'dia'],
  ['El principio de tus palabras alumbra; hace entender a los simples.', 'Salmo 119:130', 'hoy'],
  ['La ley de Jehová es perfecta, que vuelve el alma.', 'Salmo 19:7', 'hoy'],
  ['No nos cansemos, pues, de hacer bien; que a su tiempo segaremos, si no hubiéremos desmayado.', 'Gálatas 6:9', 'vuelta'],
  ['Nuevas son cada mañana; grande es tu fidelidad.', 'Lamentaciones 3:23', 'vuelta'],
  ['Porque siete veces cae el justo, y se torna a levantar.', 'Proverbios 24:16', 'vuelta'],
  ['Porque aunque caí, he de levantarme.', 'Miqueas 7:8', 'vuelta'],
  ['El que comenzó en vosotros la buena obra, la perfeccionará hasta el día de Jesucristo.', 'Filipenses 1:6', 'vuelta'],
  ['Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.', 'Mateo 11:28', 'vuelta'],
  ['Allegaos a Dios, y él se allegará a vosotros.', 'Santiago 4:8', 'vuelta'],
  ['Mas los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas.', 'Isaías 40:31', 'vuelta'],
  ['He aquí que yo hago cosa nueva: presto saldrá a luz.', 'Isaías 43:19', 'vuelta'],
  ['La senda de los justos es como la luz de la aurora, que va en aumento.', 'Proverbios 4:18', 'dia'],
  ['Hierro con hierro se aguza; y el hombre aguza el rostro de su amigo.', 'Proverbios 27:17', 'amigo'],
  ['Mejores son dos que uno; porque tienen mejor paga de su trabajo.', 'Eclesiastés 4:9', 'amigo'],
  ['Deseables son más que el oro, y más que mucho oro afinado; y dulces más que miel, y que la que destila del panal.', 'Salmo 19:10', 'frasco'],
  ['¡Cuán dulces son a mi paladar tus palabras! Más que la miel a mi boca.', 'Salmo 119:103', 'frasco'],
  ['Come, hijo mío, de la miel, porque es buena, y del panal dulce a tu paladar: tal será el conocimiento de la sabiduría a tu alma.', 'Proverbios 24:13-14', 'frasco'],
  ['Y comílo, y fue en mi boca dulce como miel.', 'Ezequiel 3:3', 'frasco'],
];

// ---------- Mensajes para WhatsApp ----------
const MSG = [
  { id: 'dia', n: 'Terminé el día', t: '¡Hoy completé mi día {dia} del plan de lectura! 🙌\n📖 Leí {lectura}\nYa voy por el {pct_plan} del plan y el {pct_biblia} de la Biblia. 🔥 Racha: {racha}\n\n🍯 Mi progreso: {progreso}' },
  { id: 'cuentas', n: 'Rendir cuentas', t: 'Hola {amigo}, te rindo cuentas 😊 Hoy leí {lectura} (día {dia}). Voy por el {pct_plan} del plan. ¿Y vos, cómo venís?\n🍯 {progreso}' },
  { id: 'corto', n: 'Cortito', t: 'Día {dia} ✅ {lectura}. {pct_biblia} de la Biblia leída.\n{progreso}' },
  { id: 'animo', n: 'Pedir ánimo', t: 'Hola {amigo}, vengo medio atrasado con mi plan de lectura (día {dia}). ¿Me preguntás mañana si leí? Me ayuda un montón 🙏' },
];
const COUNTRIES = [
  ['AR', '🇦🇷 Argentina', '54'], ['UY', '🇺🇾 Uruguay', '598'], ['CL', '🇨🇱 Chile', '56'], ['PY', '🇵🇾 Paraguay', '595'], ['BO', '🇧🇴 Bolivia', '591'], ['PE', '🇵🇪 Perú', '51'], ['BR', '🇧🇷 Brasil', '55'],
  ['CO', '🇨🇴 Colombia', '57'], ['VE', '🇻🇪 Venezuela', '58'], ['EC', '🇪🇨 Ecuador', '593'], ['MX', '🇲🇽 México', '52'], ['US', '🇺🇸 Estados Unidos', '1'], ['ES', '🇪🇸 España', '34'], ['XX', '🌎 Otro (con código)', ''],
];
