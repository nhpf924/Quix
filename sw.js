"use strict";
const CACHE="quix-v6";
const CORE=["./","./index.html","./manifest.webmanifest?v=2","./image.png?v=2"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE);
  try{await c.add("./image.png?v=2")}catch(_){}
  await self.skipWaiting();
})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})())});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  if(e.request.mode==="navigate"){
    e.respondWith((async()=>{
      try{const r=await fetch(e.request);
        const c=await caches.open(CACHE);c.put("./index.html",r.clone());return r}
      catch(_){return (await caches.match("./index.html"))||(await caches.match("./"))}
    })());return;
  }
  e.respondWith((async()=>{
    const hit=await caches.match(e.request);if(hit)return hit;
    try{const r=await fetch(e.request);
      if(r.ok&&new URL(e.request.url).origin===location.origin){
        const c=await caches.open(CACHE);c.put(e.request,r.clone())}
      return r}
    catch(_){return hit||Response.error()}
  })());
});

self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const wins=await clients.matchAll({type:"window",includeUncontrolled:true});
    for(const w of wins){if("focus" in w)return w.focus()}
    return clients.openWindow("./");
  })());
});
