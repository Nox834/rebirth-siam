// Only the game's public assets belong in this cache. Never cache reports or POSTs.
const version='siam-play-v3.0.0'
const paths=['./','index.html','manifest.webmanifest','style.css','app.js','rules.js','events.js','paths.js',
  'audio.js','portrait.js','records.js','art/lotus.svg','art/icon-192.png','art/icon-512.png',
  'art/thai.ttf','art/town.webp','art/places.webp','art/city.webp']
const files=new Set(paths.map(path=>new URL(path,self.registration.scope).href))
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll([...files].map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('siam-play-')&&key!==version)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!files.has(e.request.url))return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    const saved=await cache.match(e.request)
    if(saved&&e.request.url.includes('/art/'))return saved
    try{
      const answer=await fetch(e.request)
      if(!answer.ok&&saved)return saved
      if(answer.ok)await cache.put(e.request,answer.clone()).catch(()=>{})
      return answer
    }catch{return saved||Response.error()}
  })())
})
