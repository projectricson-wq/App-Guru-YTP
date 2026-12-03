const V='guru-flc-v1.0.6';
const FILES=['./','index.html','style.css','core.js','xlsx.js','pdf.js','sheets.js','phrases.js','app-core.js','app-ui.js','app-ui2.js','manifest.json','icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png','favicon.png','logo-96.png','logo-yayasan.jpg','offline.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// jaringan dulu (maks 4 detik) supaya pembaruan langsung terlihat; offline memakai salinan tersimpan
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return; const u=new URL(r.url); if(u.origin!==location.origin)return;
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res});
  const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('lambat')),4000));
  e.respondWith(Promise.race([net,timeout]).catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?caches.match('index.html').then(x=>x||caches.match('offline.html')):net.catch(()=>undefined)))));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./index.html#/agenda')))});
