// Keeps the whole app on the phone. Opens from the saved copy at once, and refreshes that copy when there is a connection.
const CACHE='mornings',FILES=['./','index.html','moves.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const fresh=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(e.request,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fresh))});
