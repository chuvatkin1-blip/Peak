const CACHE='peak-free-premium-v2';
const SHELL=["./", "./index.html", "./free-bridge.js", "./upgrade.js", "./premium.css", "./peak-mark.svg", "./peak-cover.svg", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./machines/ab-crunch.svg", "./machines/abductor.svg", "./machines/adductor.svg", "./machines/assisted-pullup.svg", "./machines/biceps-machine.svg", "./machines/cable-crossover.svg", "./machines/calf-raise.svg", "./machines/chest-press.svg", "./machines/decline-press.svg", "./machines/glute-kickback.svg", "./machines/hack-squat.svg", "./machines/hip-thrust.svg", "./machines/hyperextension.svg", "./machines/incline-press.svg", "./machines/lat-pulldown.svg", "./machines/leg-curl.svg", "./machines/leg-extension.svg", "./machines/leg-press.svg", "./machines/low-row-plate.svg", "./machines/pec-deck.svg", "./machines/power-rack.svg", "./machines/pullover.svg", "./machines/rear-delt.svg", "./machines/seated-row.svg", "./machines/shoulder-press.svg", "./machines/smith.svg", "./machines/triceps-machine.svg"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('peak-free-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin) return;
  if(r.mode==='navigate') {
    e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',copy)));}return res;}).catch(()=>caches.match('./index.html')));
  } else {
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
  }
});
