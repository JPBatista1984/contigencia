// Guarda o app no celular para abrir sem internet.
// Ao publicar uma versão nova, mude o número abaixo.
const VERSAO = 'contingencia-v1';
const ARQUIVOS = ['./', 'index.html', 'xlsx.full.min.js', 'html5-qrcode.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Tenta a internet primeiro (pega versão nova); sem internet, usa o que está guardado.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return res; }).catch(() => new Response('', {status: 504}))));
    return;
  }
  e.respondWith(fetch(e.request).then(res => { const cp = res.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return res; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
