// Only immutable application resources and public pages are eligible.
const known=new Set(files);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{await cache.addAll(files.map(path=>new Request(path,{cache:'reload',credentials:'omit'})));}
 catch(error){await caches.delete(version);throw error;}
})().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('nf-paie-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!known.has(url.pathname))return;
 const page=event.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('.html');
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  if(page){
   try{const fresh=await fetch(event.request,{cache:'no-store'});if(fresh.ok)cache.put(url.pathname,fresh.clone());return fresh;}
   catch{const local=await cache.match(url.pathname);if(local)return local;throw new Error('offline');}
  }
  const local=await cache.match(url.pathname);
  return local||fetch(event.request);
 })());
});
self.addEventListener('message',event=>{
 if(event.data==='check')event.waitUntil((async()=>{
  const cache=await caches.open(version);
  const keys=new Set((await cache.keys()).map(req=>new URL(req.url).pathname));
  event.source.postMessage(files.every(p=>keys.has(p))?'ready':'missing');
 })());
});
