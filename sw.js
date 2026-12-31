// Offline-Motor: neueste App-Dateien aus dem Netz, ohne oder mit langsamem Netz aus dem Cache.
const CACHE='pumpitup-v10',DATEIEN=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DATEIEN.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Nur eigene alte Caches löschen: andere Apps unter derselben Adresse behalten ihre.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(n=>Promise.all(n.filter(x=>x.startsWith('pumpitup-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const cache=caches.open(CACHE);
  const ablage=()=>cache.then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html'):undefined)));
  const netz=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await (await cache).put(e.request,r.clone());return r});
  const langsam=new Promise(ok=>setTimeout(ok,2500)).then(ablage).then(r=>r||netz);
  e.waitUntil(netz.catch(()=>{}));
  e.respondWith(Promise.race([netz,langsam]).catch(ablage).then(r=>r||Response.error()));
});
