// Change VERSION every time you edit any app file. This only touches cached files, never IndexedDB.
const VERSION='reflections-v3';
const CORE=["./", "index.html", "styles.css", "app.js", "quotes.js", "manifest.webmanifest"];
const EXTRA=["reflections-v3-192.png", "reflections-v3-apple-180.png", "reflections-v3-favicon-32.png", "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-ext-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2", "fonts/figtree-latin-ext-500-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-ext-600-normal.woff2", "fonts/newsreader-latin-400-normal.woff2", "fonts/newsreader-latin-ext-400-normal.woff2", "fonts/newsreader-latin-500-normal.woff2", "fonts/newsreader-latin-ext-500-normal.woff2", "reflections-v3-512.png", "reflections-v3-maskable-512.png"];
const fresh=f=>new Request(f,{cache:'reload'});
// A missing icon or font must not block the update, so only CORE files are required.
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(async c=>{await c.addAll(CORE.map(fresh));await Promise.allSettled(EXTRA.map(f=>c.add(fresh(f))))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(caches.open(VERSION).then(async c=>{
if(r.mode==='navigate'){try{const n=await fetch(r);if(n.ok)return n}catch{}return await c.match('index.html')||Response.error()}
return await c.match(r,{ignoreSearch:true})||fetch(r)}))});
