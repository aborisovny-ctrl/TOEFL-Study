const CACHE="toefl-study-v2.2.0";
const ASSETS=["./","./index.html","./app.js","./data.js","./foundation.js","./practice-bank.js","./course-ui.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./p10.mp3","./p11.mp3","./p12.mp3","./p13.mp3","./p19.mp3","./p20.mp3","./p21.mp3","./p22.mp3","./p7.mp3","./p8.mp3","./p9.mp3"];
// Single-byte-range support, including the suffix requests used by some media players.
function parseByteRange(range,size){
 const m=/^bytes=(\d*)-(\d*)$/i.exec(String(range).trim());
 if(!m||(!m[1]&&!m[2])||!Number.isSafeInteger(size)||size<=0)return null;
 let start,end;
 if(!m[1]){const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return null;start=Math.max(0,size-suffix);end=size-1}
 else{start=Number(m[1]);end=m[2]?Number(m[2]):size-1;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return null;end=Math.min(end,size-1)}
 return {start,end};
}
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(path=>new Request(new URL(path,self.location.href),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('toefl-study-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),base=new URL('./',self.location.href);
 if(r.method!=='GET'||u.origin!==base.origin||!u.href.startsWith(base.href))return;
 if(r.mode==='navigate'){
  if(u.pathname!==base.pathname&&u.pathname!==new URL('index.html',base).pathname)return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(new URL('index.html',base))).then(v=>v||fetch(r)));return;
 }
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(async v=>{
  if(!v)return fetch(r);
  const range=r.headers.get('range');if(!range)return v;
  const bytes=await v.arrayBuffer(),size=bytes.byteLength,bounds=parseByteRange(range,size);
  if(!bounds)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  const {start,end}=bounds;
  return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':v.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
 }));
});
