const V='stokrak-v22';
const LOCAL=['./','index.html','manifest.json','icon-192.png','icon-512.png','scanner.js','scanner.wasm'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await Promise.all(LOCAL.map(async u=>{try{const r=await fetch(new Request(u,{cache:'reload'}));if(r.ok)await c.put(u,r)}catch(_){}}));
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
// Tampilkan dari simpanan HP dulu supaya langsung terbuka, lalu perbarui simpanan di latar
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const net=(async()=>{
    const r=await fetch(req.url,{cache:'no-cache'});
    if(r.ok)await (await caches.open(V)).put(req.url,r.clone());
    return r;
  })();
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=(await c.match(req.url,{ignoreSearch:true}))||(req.mode==='navigate'?await c.match('index.html'):null);
    return hit||net;
  })());
});
