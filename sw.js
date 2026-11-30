const C="tile-calc-v32";
const STATIC=["./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(STATIC)).catch(()=>{}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Purana SW naye SW ko bataye ke reload karna hai
self.addEventListener("message",e=>{if(e.data==="skipWaiting")self.skipWaiting()});
self.addEventListener("fetch",e=>{
  const q=e.request;
  if(q.method!=="GET")return;
  let u; try{u=new URL(q.url)}catch(err){return}
  if(u.origin!==location.origin)return;
  // 1) Navigation + index.html = HAMESHA pehle internet, cache sirf offline backup
  const isNav = q.mode==="navigate" || u.pathname.endsWith("/index.html") || u.pathname.endsWith("/") || u.pathname.endsWith("/404.html");
  if(isNav){
    e.respondWith(fetch(q,{cache:"no-store"}).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put("./index.html",cp)).catch(()=>{})}
      return res;
    }).catch(()=>caches.match("./index.html").then(r=>r||caches.match(q,{ignoreSearch:true}))));
    return;
  }
  // 2) sw.js / manifest = kabhi cache se mat do, hamesha fresh
  if(u.pathname.includes("sw.js")||u.pathname.includes("manifest.json")){
    e.respondWith(fetch(q,{cache:"no-store"}).catch(()=>caches.match(q,{ignoreSearch:true})));
    return;
  }
  // 3) Icons / baqi static = cache-first, background me update
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>{
    const f=fetch(q).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{})}return res}).catch(()=>r);
    return r||f;
  }));
});
