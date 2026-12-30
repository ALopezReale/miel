// Miel: abre sin internet y, en Android con la app instalada, avisa si falta la lectura del día.
const VERSION = 'miel-1.1.3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('miel-') && x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const root = new URL('./', self.location).pathname;
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') { // la app: primero internet (para tener siempre lo último), y si tarda o no hay señal, lo guardado
    if (u.pathname !== root && u.pathname !== root + 'index.html') return;
    e.respondWith((async () => {
      const c = await caches.open(VERSION), old = await c.match('index.html');
      const net = fetch(q, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put('index.html', r.clone()); return r; });
      if (!old) return net;
      return Promise.race([net.catch(() => old), new Promise((ok) => setTimeout(() => ok(old), 2500))]);
    })()); return;
  }
  if (!SHELL.some((s) => root + s === u.pathname)) return;
  e.respondWith(caches.match(q).then((r) => r || fetch(q)));
});

// ---------- Avisos ----------
const kv = (mode, f) => new Promise((ok, no) => { const r = indexedDB.open('miel', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => no(t.error); }; });
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
async function remind() {
  const s = JSON.parse((await kv('readonly', (o) => o.get('sw'))) || 'null'), now = new Date(), t = ymd(now); if (!s || !s.on || s.done) return;
  const [h, m] = s.hour.split(':').map(Number); if (now.getHours() * 60 + now.getMinutes() < h * 60 + m || s.last === t) return;
  if (await kv('readonly', (o) => o.get('avisado')) === t) return;
  const gap = s.last ? Math.round((new Date(t) - new Date(s.last)) / 864e5) : 0, late = s.dated ? s.late + s.next.filter((x) => x[0] >= s.saved && x[0] < t).length : 0;
  const nx = s.dated ? s.next.find((x) => x[0] === t) : s.wd.includes(now.getDay()) ? s.next[0] : null; if (!nx && !late) return;
  let title = '🍯 Tu lectura de hoy', body = nx ? nx[1] : '';
  if (gap >= 4) { title = '🍯 Tu frasco te está esperando'; body = 'Volvé con una sola lectura y ganás +50 XP.'; }
  else if (late) { title = `Te ${late === 1 ? 'quedó 1 día' : `quedaron ${late} días`} atrás`; body = 'Sin culpa: entrá y elegí cómo ponerte al día.'; }
  else if (s.streak > 1) body += ` · 🔥 ${s.streak} días de racha`;
  await self.registration.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/badge.png', tag: 'lectura', lang: 'es' });
  await kv('readwrite', (o) => o.put(t, 'avisado'));
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'lectura') e.waitUntil(remind()); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((w) => { const c = w.find((x) => new URL(x.url).pathname.startsWith(root)); return c ? c.focus() : clients.openWindow('./'); })); });
