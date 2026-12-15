const CACHE_NAME = 'exiled-mad-witch-v5';
const ASSETS = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./css-style.css','./js-i18n.js','./js-options.js','./js-db.js','./js-gamepad.js','./js-classes-stats.js','./js-enchantment.js','./js-world.js','./js-combat-player.js','./js-render.js','./js-map.js','./js-main.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('exiled-mad-witch-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', e => {
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  if(r.mode==='navigate'){e.respondWith(caches.open(CACHE_NAME).then(async c=>(await c.match('./index.html'))||fetch(r)));return;}
  e.respondWith(caches.open(CACHE_NAME).then(async c=>{const hit=await c.match(r);return hit||fetch(r);}));
});
