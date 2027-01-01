// Keeps the whole app on the phone. Raise the number with every change.
const CACHE='seventyfive-8',FILES=['./','index.html','style.css','scene.js','sync.js','coros.js','train.js','app.js','manifest.webmanifest','six-caps.woff2','reenie.woff2','inter-latin-wght-normal.woff2','inter-latin-ext-wght-normal.woff2','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
// other apps share this address, so only this app's own old copies are removed
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('seventyfive-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
    const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r}))});
