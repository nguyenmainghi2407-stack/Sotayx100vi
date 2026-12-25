const V='sotay-3786a877';
const FILES=["./", "anh-01.jpg", "anh-02.jpg", "anh-03.jpg", "anh-04.jpg", "anh-05.jpg", "anh-06.jpg", "anh-07.jpg", "anh-08.jpg", "anh-09.jpg", "anh-10.jpg", "anh-11.jpg", "app.js", "data.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "lora-italic.ttf", "lora.ttf", "manifest.webmanifest", "style.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sotay-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(caches.open(V).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('./'))||fetch(e.request)))});
