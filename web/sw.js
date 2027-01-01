const V='troupe-v73',SHELL=['./','index.html','app.js','styles.css','fonts/fonts.css','config.js','manifest.webmanifest','icon-192.png','icon-512.png','favicon.ico','logo.png','emoji/26fa.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return; // لا نخزّن طلبات الخادم أبدًا
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});

self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={t:'دفتر الفرقة',b:e.data?e.data.text():''}}
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cl=>{
  if(d.k==='msg'&&cl.some(c=>c.visibilityState==='visible'&&c.focused))return; // التطبيق مفتوح أمامك فلا داعي للإشعار
  return self.registration.showNotification(d.t||'دفتر الفرقة',{body:d.b||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'troupe',renotify:!d.silent,silent:!!d.silent,dir:'rtl',lang:'ar',data:{url:d.url||'./'}})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope),go=u.searchParams.get('go')||'',item=u.searchParams.get('item')||'',ch=u.searchParams.get('ch')||'';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cl=>{const c=cl[0];if(c){if(go)c.postMessage({go,item,ch});return c.focus()}return self.clients.openWindow(u.href)}))});
