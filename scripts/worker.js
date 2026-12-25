// Only static assets from the installed build are eligible. Never cache API responses.
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache=await caches.open(version)
  const files=Array.from(urls)
  for(let i=0;i<files.length;i+=24) await cache.addAll(files.slice(i,i+24))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith('littlevoice-') && key!==version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  const url=new URL(req.url)
  if(req.method!=='GET' || url.origin!==self.location.origin || url.pathname.startsWith('/api/')) return
  const path=req.mode==='navigate'?'/index.html':url.pathname
  if(!urls.has(path)) return
  event.respondWith((async()=>{
    const response=await (await caches.open(version)).match(path)
    if(!response) return fetch(req)
    const range=req.headers.get('Range')
    if(range && path.endsWith('.mp3')) {
      const offsets=/^bytes=(\d+)-(\d*)$/.exec(range)
      if(offsets) {
        const data=await response.arrayBuffer()
        const start=Number(offsets[1])
        const end=Math.min(offsets[2]?Number(offsets[2]):data.byteLength-1,data.byteLength-1)
        if(start>end) return new Response(null,{status:416})
        return new Response(data.slice(start,end+1),{status:206,headers:{
          'Content-Type':'audio/mpeg','Content-Range':`bytes ${start}-${end}/${data.byteLength}`,
          'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
        }})
      }
    }
    return response
  })())
})
