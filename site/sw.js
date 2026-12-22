const CACHE='peak-health-v12';
const SHELL=["./health-balance-v12.js","./health-balance-v12.css","./finish-v9-1.css","./landscape-v9.svg","./studio-v8-1.css","./terrain-v8-1.svg","./mark-v8.svg","./peak-icon-v10-180.png","./peak-icon-v10-192.png","./peak-icon-v10-512.png","./", "./index.html", "./free-bridge-v6.js", "./exercise-data.js", "./picker-v11.js", "./history-v5.js", "./muscle-groups-v11.js", "./groups-v11.css", "./warm.css", "./mark-warm.svg", "./manifest.webmanifest", "./icon-warm-180.png", "./icon-warm-192.png", "./icon-warm-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('peak-free-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin) return;
  if(r.mode==='navigate') {
    e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',copy)));}return res;}).catch(()=>caches.match('./index.html')));
  } else {
    e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(hit=>hit||fetch(r)));
  }
});
