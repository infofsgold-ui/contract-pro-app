// Service worker – Contract Pro (bản dựng 422863f7f2). Chỉ lưu GIAO DIỆN trên máy; KHÔNG lưu dữ liệu:
// lời gọi API tới script.google.com không đi qua đây.
const CACHE = 'cmp-422863f7f2';
const SHELL = ["./","index.html","quy-trinh-ho-so.html","manifest.webmanifest","icon-32.png","icon-64.png","icon-180.png","icon-192.png","icon-512.png"];
// cache: 'reload' – bỏ qua bộ nhớ đệm HTTP của trình duyệt (GitHub Pages cho giữ 10 phút), luôn lấy đúng bản mới.
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'}))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Mở ngay bản đã lưu, đồng thời tải bản mới về cho lần mở sau.
  // Điều hướng tới trang app (thư mục gốc / index.html, kể cả ?duyet=…) → index.html; trang khác (hướng dẫn) → đúng trang đó.
  const app = e.request.mode === 'navigate' && (u.pathname.endsWith('/') || u.pathname.endsWith('/index.html'));
  const key = app ? 'index.html' : e.request.mode === 'navigate' ? u.pathname.split('/').pop() : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key).then(hit => {
    const net = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok && !r.redirected) c.put(key, r.clone()); return r; });
    if (hit) net.catch(() => {});
    return hit || net;
  })));
});
