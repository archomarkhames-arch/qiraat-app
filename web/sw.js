// 26122710
const C='qiraat-web';self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;const page=e.request.mode=='navigate';
 e.respondWith((async()=>{const c=await caches.open(C),k=page?'./index.html':e.request;if(page){try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)await c.put(k,r.clone());return r}catch(x){const h=await c.match(k);if(h)return h;throw x}}
  const h=await c.match(k);if(h)return h;const r=await fetch(e.request);if(r.ok){for(const o of await c.keys(e.request,{ignoreSearch:true}))await c.delete(o);await c.put(k,r.clone())}return r})())});
