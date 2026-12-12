const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const build = path.resolve(__dirname, '../build');
function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(file => file.isDirectory() ? files(path.join(dir, file.name)) : [path.join(dir, file.name)]); }
const assets = files(build).filter(file => /\.(js|css|png|svg|woff2?)$/.test(file) && !file.endsWith('service-worker.js'))
  .map(file => '/' + path.relative(build, file).replaceAll('\\', '/'));
assets.push('/index.html', '/manifest.json');
const version = crypto.createHash('sha256').update(fs.readFileSync(path.join(build, 'index.html'))).digest('hex').slice(0, 16);
// Apenas a interface pública é armazenada. Respostas da API nunca entram no cache.
fs.writeFileSync(path.join(build, 'service-worker.js'), `
const CACHE = 'neoagro-shell-${version}';
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('neoagro-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET' || url.pathname.startsWith('/api/')) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/index.html')));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});
`);
console.log('PWA: cache da interface gerado; dados da API não são armazenados.');
