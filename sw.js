const VERSION='0.67';
const CACHE='revier-shell-'+VERSION;
const FILES=[
 "assets/exam-questions.js",
 "jagdschein/exam.js",
 "assets/mushroom-photos/steinpilz.webp",
 "assets/mushroom-photos/pfifferling.webp",
 "assets/mushroom-photos/marone.webp",
 "assets/mushroom-photos/auster.webp",
 "assets/mushroom-photos/fliegenpilz.webp",
 "assets/mushroom-photos/knollenblaetterpilz.webp",
 "assets/mushroom-photos/gifthaeubling.webp",
 "assets/mushroom-photos/krempling.webp",
 "assets/mushroom-photos/birkenpilz.webp",
 "assets/mushroom-photos/parasol.webp",
 "assets/mushroom-photos/krauseglucke.webp",
 "assets/mushroom-photos/schopftintling.webp",
 "assets/mushroom-photos/semmelstoppelpilz.webp",
 "assets/mushroom-photos/rotfussroehrling.webp",
 "assets/mushroom-photos/ziegenlippe.webp",
 "assets/mushroom-photos/pantherpilz.webp",
 "assets/mushroom-photos/karbolchampignon.webp",
 "assets/mushroom-photos/gruenschwefelkopf.webp",
 "assets/mushroom-photos/raukopf.webp",
 "assets/mushroom-photos/gallenroehrling.webp",
 "assets/mushroom-photos/zunderschwamm.webp",
 "assets/mushroom-photos/rotrandigerbaumschwamm.webp",
 "assets/mushroom-photos/striegeligetramete.webp",
 "assets/mushroom-photos/espenrotkappe.webp",

 "assets/fishing.js",
 "assets/fishing-ui.js",
 "assets/fishing.css",
 "assets/dogs.js",
 "assets/dog-art.js",
 "assets/dogs-ui.js",
 "assets/dogs.css",
 "assets/device-settings.js",
 "assets/roe-deer.js",
 "assets/aim-status.js",
 "assets/map-symbols.js",
 "assets/workshop.js",
 "assets/workshop-ui.js",
 "assets/workshop.css",
 "assets/field-guide-ui.js",
 "assets/medal-art.js",
 "assets/fox-boar.mjs",
 "assets/highseat.js",
 "assets/wardrobe.js",
 "assets/wardrobe-art.js",
 "assets/wardrobe-ui.js",
 "assets/wardrobe.css",
 "assets/human-forms.mjs",
 "assets/tree-surfaces.mjs",
 "assets/bridges.js",
 "assets/learning-photos/bark-rotbuche.webp",
 "assets/learning-photos/bark-haengebirke.webp",
 "assets/learning-photos/sign-biber.webp",
 "assets/learning-photos/sign-reh.webp",
 "assets/learning-photos.js",
 "assets/learning-photos-data.js",
 "assets/learning-photos/track-reh.webp",
 "assets/learning-photos/track-wildschwein.webp",
 "assets/learning-photos/track-rotfuchs.webp",
 "assets/learning-photos/track-feldhase.webp",
 "assets/learning-photos/track-dachs.webp",
 "assets/learning-photos/track-waschbaer.webp",
 "assets/learning-photos/track-eichhoernchen.webp",
 "assets/learning-photos/track-stockente.webp",
 "assets/learning-photos/track-rothirsch-snow.webp",
 "assets/learning-photos/track-wildkaninchen.webp",
 "assets/learning-photos/track-biber.webp",
 "assets/learning-photos/track-igel.webp",
 "assets/learning-photos/track-graugans.webp",
 "assets/learning-photos/track-graureiher.webp",
 "assets/learning-photos/leaf-stieleiche.webp",
 "jagdschein/fotos-3/rotbuche-1.webp",
 "jagdschein/fotos-2/haengebirke-1.webp",
 "jagdschein/fotos-1/bergahorn-2.webp",
 "assets/learning-photos/leaf-rosskastanie.webp",
 "assets/learning-photos/fruit-rosskastanie.webp",
 "jagdschein/fotos-1/esche-2.webp",
 "assets/learning-photos/feather-eichelhaeher.webp",
 "assets/learning-photos/feather-buntspecht.webp",
 "assets/learning-photos/feather-fasan-tail.webp",
 "assets/learning-photos/feather-stockente.webp",
 "assets/learning-photos/feather-elster.webp",
 "assets/learning-photos/feather-schwarzspecht.webp",
 "jagdschein/fotos-3/rotbuche-2.webp",
 "jagdschein/fotos-4/traubeneiche-2.webp",
 "jagdschein/fotos-4/traubeneiche-1.webp",
 "jagdschein/fotos-4/schwarzerle-2.webp",
 "jagdschein/fotos-4/schwarzerle-1.webp",
 "jagdschein/fotos-5/weisstanne-2.webp",
 "jagdschein/fotos-5/weisstanne-1.webp",
 "jagdschein/fotos-5/waldkiefer-2.webp",
 "jagdschein/fotos-5/waldkiefer-1.webp",

 "assets/cabin-puzzles-data.js",
 "assets/cabin-puzzles-model.js",
 "assets/cabin-puzzles-art.js",
 "assets/cabin-puzzles.js",
 "jagdschein/fotos-4/stieleiche-0.webp",
 "jagdschein/fotos-3/rotbuche-0.webp",
 "jagdschein/fotos-2/haengebirke-0.webp",
 "jagdschein/fotos-1/bergahorn-0.webp",
 "jagdschein/fotos-3/rosskastanie-0.webp",
 "jagdschein/fotos-1/esche-0.webp",
 "jagdschein/fotos-1/eichelhaeher-0.webp",
 "jagdschein/fotos-1/buntspecht-0.webp",
 "jagdschein/fotos-1/elster-0.webp",
 "jagdschein/fotos-4/schwarzspecht-0.webp",

 "assets/shrub-pheasant.mjs",
 "jagdschein/revier-rewards.js",
 "assets/adventure-data.js",
 "assets/adventure-model.js",
 "assets/adventure-art.js",
 "assets/adventure.js",
 "assets/adventure.css",
 "jagdschein/fotos-3/reh-0.webp",
 "jagdschein/fotos-5/wildschwein-0.webp",
 "jagdschein/fotos-3/rotfuchs-0.webp",
 "jagdschein/fotos-1/feldhase-0.webp",
 "jagdschein/fotos-1/dachs-0.webp",
 "jagdschein/fotos-5/waschbaer-0.webp",
 "jagdschein/fotos-1/eichhoernchen-0.webp",
 "jagdschein/fotos-4/stockente-0.webp",
 "jagdschein/fotos-2/graugans-0.webp",
 "jagdschein/fotos-1/fasan-0.webp",
 "jagdschein/fotos-3/rebhuhn-0.webp",
 "jagdschein/fotos-3/ringeltaube-0.webp",
 "jagdschein/fotos-5/waldschnepfe-0.webp",
 "./",
 "index.html",
 "manifest.webmanifest",
 "assets/hunting.js",
 "assets/expedition-model.mjs",
 "assets/fieldlife.js",
 "assets/habitat-tips.js",
 "assets/expedition.js",
 "assets/cabin.js",
 "jagdschein/index.html",
 "jagdschein/styles.css",
 "jagdschein/app.js",
 "jagdschein/core.js",
 "jagdschein/knowledge.js",
 "jagdschein/facts.js",
 "jagdschein/annotations.js",
 "jagdschein/data.js",
 "jagdschein/credits.json",
 "jagdschein/manifest.webmanifest",
 "jagdschein/assets/icon.svg",
 "jagdschein/assets/icon-192.png",
 "jagdschein/assets/icon-512.png",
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
 "assets/icons/apple-touch-icon.png",
 "jagdschein/fotos-3/rothirsch-0.webp",
 "jagdschein/fotos-1/damhirsch-0.webp",
 "jagdschein/fotos-5/wildkaninchen-0.webp",
 "jagdschein/fotos-4/steinmarder-0.webp",
 "jagdschein/fotos-1/biber-0.webp",
 "jagdschein/fotos-2/igel-0.webp",
 "jagdschein/fotos-2/graureiher-0.webp",
 "jagdschein/fotos-2/krickente-0.webp",
 "jagdschein/fotos-3/reiherente-0.webp",
 "jagdschein/fotos-1/brandgans-0.webp",
 "jagdschein/fotos-2/kanadagans-0.webp",
 "jagdschein/fotos-2/hoeckerschwan-0.webp",
 "jagdschein/fotos-1/blaesshuhn-0.webp",
 "jagdschein/fotos-4/teichhuhn-0.webp",
 "jagdschein/fotos-2/kiebitz-0.webp",
 "jagdschein/fotos-2/habicht-0.webp",
 "jagdschein/fotos-3/maeusebussard-0.webp"
];
const ROOT=new URL('./',self.location.href);
const TRAINER=new URL('jagdschein/',ROOT),PICTURES='revier-pictures-v1';
const trainerPhoto=url=>url.origin===ROOT.origin&&url.pathname.startsWith(TRAINER.pathname)&&/^fotos-[1-5]\/[a-zA-Z0-9._-]+\.webp$/.test(url.pathname.slice(TRAINER.pathname.length));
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
 // The embedded V4 trainer uses the same worker, keeping updates manual.
 const port=event.ports?.[0];if(!port||!['STATUS','CACHE_MEDIA'].includes(event.data?.type))return;
 const urls=[...new Set((Array.isArray(event.data.urls)?event.data.urls:[]).filter(u=>typeof u==='string').map(u=>{try{return new URL(u,TRAINER).href;}catch{return null;}}).filter(u=>u&&trainerPhoto(new URL(u))))];
 event.waitUntil((async()=>{try{
  const pictures=await caches.open(PICTURES);let done=0;const pending=[];
  for(const url of urls){if(await pictures.match(url))done++;else pending.push(url);}
  if(event.data.type==='STATUS'){port.postMessage({type:'status',done,total:urls.length});return;}
  port.postMessage({type:'progress',done,total:urls.length});let cursor=0;
  await Promise.all(Array.from({length:Math.min(3,pending.length)},async()=>{while(cursor<pending.length){const url=pending[cursor++];try{const response=await fetch(url);if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error('Bild nicht verfügbar');await pictures.put(url,response);done++;}catch{}port.postMessage({type:'progress',done,total:urls.length});}}));
  port.postMessage({type:'complete',done,total:urls.length});
 }catch(error){port.postMessage({type:'error',message:error.name==='QuotaExceededError'?'Dein Gerätespeicher reicht nicht aus. Bitte etwas Platz freigeben und erneut versuchen.':'Lernpaket konnte nicht gespeichert werden. Bitte mit Internet erneut versuchen.'});}})());
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(event.request.mode==='navigate'){
   const path=url.pathname,page=[ROOT.pathname,ROOT.pathname+'index.html'].includes(path)?'index.html':[TRAINER.pathname,TRAINER.pathname+'index.html'].includes(path)?'jagdschein/index.html':null;
   return (page&&await cache.match(new URL(page,ROOT)))||fetch(event.request);
  }
  const shell=await cache.match(event.request,{ignoreSearch:true});if(shell)return shell;
  const pictures=await caches.open(PICTURES);const image=await pictures.match(event.request);if(image)return image;
  const response=await fetch(event.request);
  if(response.ok&&/\.(webp|png|jpg|jpeg)$/.test(url.pathname)){try{await pictures.put(event.request,response.clone());}catch{/* Storage pressure must not prevent a picture loading. */}}
  return response;
 })());
});
