const VERSION='0.39';
const CACHE='revier-shell-'+VERSION;
const FILES=[
 "./",
 "index.html",
 "manifest.webmanifest",
 "assets/hunting.js",
 "assets/expedition-model.mjs",
 "assets/fieldlife.js",
 "assets/habitat-tips.js",
 "assets/expedition.js",
 "assets/cabin.js",
 "assets/art/revier-logo.webp",
 "assets/icons/revier-icon-192.png",
 "assets/icons/revier-icon-512.png",
 "assets/icons/revier-maskable-512.png",
 "assets/icons/revier-apple-touch.png",
 "assets/water-rocks.mjs",
 "assets/hunting-clock.js",
 "assets/ground-details.mjs",
 "assets/vendor/suncalc.js",
 "assets/rewards.js",
 "assets/starter-map.js",
 "assets/rewards.css",
 "assets/tree-forms.mjs",
 "assets/wildlife-awareness.mjs",
 "assets/calendar.js",
 "assets/gallery.js",
 "assets/visitors.js",
 "assets/game.js",
 "assets/forest-cycle.js",
 "assets/trees.js",
 "assets/media-data.js",
 "assets/style.css",
 "assets/cards-data.js",
 "assets/transfer.js",
 "assets/animal-motion.js",
 "assets/seasons.js",
 "assets/armory.js",
 "assets/learning.js",
 "assets/app-update.js",
 "assets/ecology.js",
 "assets/audio.js",
 "assets/world.js",
 "assets/expedition.css",
 "assets/vendor/qrcode.js",
 "assets/vendor/three.core.min.js",
 "assets/vendor/peerjs.min.js",
 "assets/vendor/three.module.min.js",
 "assets/vendor/jsQR.js",
 "assets/art/woodland.webp",
 "assets/art/young.webp",
 "assets/art/wildlife.webp",
 "assets/art/trees-c.webp",
 "assets/art/mallard-female.webp",
 "assets/art/wildlife-more.webp",
 "assets/art/wkst-banner.webp",
 "assets/art/trees-a.webp",
 "assets/art/trees-b.webp",
 "assets/art/deer-stages.webp",
 "assets/icons/icon-512.png",
 "assets/icons/icon-192.png",
 "assets/icons/apple-touch-icon.png"
];
const ROOT=new URL('./',self.location.href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE);try{
  // A failed fetch fails installation; the working release stays active.
  await Promise.all(FILES.map(async path=>{const url=new URL(path,ROOT);const response=await fetch(url,{cache:'reload'});if(!response.ok)throw Error('Missing app file: '+path);await cache.put(url,response);}));
 }catch(error){await caches.delete(CACHE);throw error;}})());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Retain this release, one previous shell and all previously opened learning pictures.
 const keys=(await caches.keys()).filter(key=>key.startsWith('revier-shell-'));
 await Promise.all(keys.slice(0,-2).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
 if(event.data?.type==='GET_VERSION')event.source?.postMessage({type:'VERSION',version:VERSION});
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(event.request.mode==='navigate')return (await cache.match(new URL('index.html',ROOT)))||fetch(event.request);
  const shell=await cache.match(event.request,{ignoreSearch:true});if(shell)return shell;
  const pictures=await caches.open('revier-pictures-v1');const image=await pictures.match(event.request);if(image)return image;
  const response=await fetch(event.request);
  if(response.ok&&/\.(webp|png|jpg|jpeg)$/.test(url.pathname)){try{await pictures.put(event.request,response.clone());}catch{/* Storage pressure must not prevent a picture loading. */}}
  return response;
 })());
});
