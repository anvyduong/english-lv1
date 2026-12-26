// Chơi được khi mất mạng. Hình/âm thanh: lấy từ bộ nhớ trước. Trang và mã: lấy từ mạng trước.
// Nếu thay một file hình/âm thanh giữ nguyên tên, hãy tăng số ở CACHE.
const CACHE = 'kotoba-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kotoba-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

async function media(req) {
  const c = await caches.open(CACHE);
  let r = await c.match(req.url);
  if (!r) {
    r = await fetch(req.url);               // lấy trọn file, không dùng Range
    if (r.ok) await c.put(req.url, r.clone());
  }
  // Safari đòi trả lời 206 cho âm thanh khi có Range
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m || !r.ok) return r;
  const b = await r.arrayBuffer(), s = +m[1], e = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(s, e + 1), { status: 206, headers: {
    'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes',
    'Content-Range': `bytes ${s}-${e}/${b.byteLength}`, 'Content-Length': String(e - s + 1) } });
}
async function page(req) {
  const c = await caches.open(CACHE);
  try {
    const r = await fetch(req);
    if (r.ok || r.type === 'opaque') c.put(req, r.clone());
    return r;
  } catch (err) {
    return (await c.match(req, { ignoreSearch: true })) || Promise.reject(err);
  }
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (!/^https?:$/.test(u.protocol)) return;
  e.respondWith(/\.(mp3|webp|woff2)$/.test(u.pathname) ? media(e.request) : page(e.request));
});
