// Change VERSION every time you edit any app file, or phones keep the old copy.
const VERSION='reflections-v2';
const FILES=["./", "index.html", "styles.css", "app.js", "quotes.js", "manifest.webmanifest", "icons/r-icon-192.png", "icons/r-apple-touch-icon.png", "icons/r-favicon-32.png", "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-ext-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2", "fonts/figtree-latin-ext-500-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-ext-600-normal.woff2", "fonts/newsreader-latin-400-normal.woff2", "fonts/newsreader-latin-ext-400-normal.woff2", "fonts/newsreader-latin-500-normal.woff2", "fonts/newsreader-latin-ext-500-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(caches.open(VERSION).then(async c=>await c.match(r,{ignoreSearch:true})||fetch(r).catch(()=>r.mode==='navigate'?c.match('index.html'):Response.error())))});
