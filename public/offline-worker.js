const cacheName='dream-workshop-offline-vercel-1';
const cachePrefix='dream-workshop-offline-';
const scope=new URL(self.registration.scope);
const offlinePage=new URL('index.html',scope).href;

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.add(new Request(offlinePage,{cache:'reload'}));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(cachePrefix)&&key!==cacheName).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  if(event.request.mode!=='navigate')return;
  const url=new URL(event.request.url);
  if(url.origin!==scope.origin||url.pathname!==scope.pathname)return;
  event.respondWith(fetch(event.request).then(response=>{if(response.status>=500)throw new Error();return response;}).catch(async()=>{
    const cache=await caches.open(cacheName);
    return (await cache.match(offlinePage))||Response.error();
  }));
});
