const C='nachert-v173';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./new/','./manifest.webmanifest','./icon-192.png','./apple-touch-icon.png','./kernel/dz.js','./kernel/prep.js','./prep/engine.js','./prep/x.js','./prep/x-b.js','./prep/t.js','./prep/base.js','./prep/sm.js','./prep/more.js','./prep/rest.js','./prep/space.js','./prep/plans.js','./prep/world.js','./dz/ng/lib.js','./dz/ng/1/variants.js','./dz/ng/1/method.js','./dz/ng/1/solver.js','./dz/ng/2/variants.js','./dz/ng/2/method.js','./dz/ng/2/solver.js','./dz/ng/3/variants.js','./dz/ng/3/method.js','./dz/ng/3/solver.js','./dz/ng/4/variants.js','./dz/ng/4/method.js','./dz/ng/4/surf.js','./dz/ng/4/solver.js','./dz/ng/5/variants.js','./dz/ng/5/method.js','./dz/ng/5/solver-cone.js','./dz/ng/5/solver.js','./dz/ig/2/variants.js','./dz/ig/3/variants.js','./dz/ig/3/method.js','./dz/ig/3/models.js','./dz/ig/4/variants.js','./dz/ig/4/method.js','./dz/ig/4/models.js','./dz/ig/4/steps.js','./dz/ig/5/variants.js','./dz/ig/5/method.js','./dz/ig/5/models.js','./dz/ig/8/variants.js','./dz/ig/8/method.js','./dz/ig/8/models.js','./kernel/sheet.js','./dz/deck.css','./dz/deck.js'])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const put=(r,res)=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});}return res;};
const offline=(r,pth)=>caches.match(r).then(m=>{if(m)return m;if(r.mode!=='navigate')return undefined;
if(pth.startsWith('/new/'))return caches.match('./new/');
return caches.match('./new/').then(n=>n?Response.redirect('./new/',302):caches.match('./index.html'));});
self.addEventListener('fetch',e=>{
const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
const u=new URL(r.url),pth=u.pathname;
const page=r.mode==='navigate'||/\/(index\.html)?$/.test(pth);
const fresh=/^\/(me|lk|hands)\//.test(pth)&&!/^\/hands\/vendor\//.test(pth);
if(page&&/^\/new\/(index\.html)?$/.test(pth)){
const net=fetch(r.url,{cache:'no-cache'}).then(res=>{if(res&&res.ok)caches.open(C).then(c=>c.put('./new/',res.clone())).catch(()=>{});return res;});
e.waitUntil(net.then(()=>{},()=>{}));
e.respondWith(caches.match('./new/').then(m=>m||net.catch(()=>offline(r,pth))));
return;}
if(page||fresh){e.respondWith((page?fetch(r.url,{cache:'no-cache'}):fetch(r)).then(res=>put(r,res)).catch(()=>offline(r,pth)));return;}
if(/^\/new\/b\/[0-9a-f]{8,}\.(js|css)$/.test(pth)||/^\/(fonts|img|hands\/vendor)\//.test(pth)){
e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))).catch(()=>offline(r,pth)));return;}
const net=fetch(r).then(res=>put(r,res));
e.waitUntil(net.then(()=>{},()=>{}));
e.respondWith(caches.match(r).then(m=>m||net).catch(()=>offline(r,pth)));
});
