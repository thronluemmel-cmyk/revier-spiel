/* Updates activate only after the player presses the install button. */
(()=>{'use strict';
 const VERSION='0.76',status=document.getElementById('app-update-status');
 const banner=document.createElement('section');banner.id='update-banner';banner.hidden=true;banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');
 banner.innerHTML='<span id="update-message">Eine neue Spielversion ist bereit.</span><button id="update-install" type="button">Update installieren</button>';
 document.body.append(banner);
 const button=document.getElementById('update-install'),message=document.getElementById('update-message');
 let registration,installing=false,reloadReady=false,lastCheck=0,applying=false;
 function show(){banner.hidden=false;status.textContent='Update bereit. Dein Spielstand wird vor der Installation gespeichert.';}
 function watch(reg){
  if(reg.waiting&&navigator.serviceWorker.controller)show();
  reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(!worker)return;worker.addEventListener('statechange',()=>{
   if(worker.state==='installed'){if(navigator.serviceWorker.controller)show();else status.textContent='REVIER '+VERSION+' · App für die Offline-Nutzung vorbereitet.';}
   if(worker.state==='redundant')status.textContent='Update konnte nicht vollständig geladen werden. Die bisherige Version bleibt verfügbar.';
  });});
 }
 async function check(manual=false){
  if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='REVIER '+VERSION+' · Updates und App-Installation sind über HTTPS verfügbar.';return;}
  if(!navigator.onLine){status.textContent='REVIER '+VERSION+' · Offline. Die Update-Prüfung folgt, sobald du wieder online bist.';return;}
  if(!manual&&Date.now()-lastCheck<60000)return;lastCheck=Date.now();
  try{
   status.textContent='Suche nach Spielupdates …';
   if(!registration){registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});watch(registration);}
   await registration.update();
   if(registration.waiting&&navigator.serviceWorker.controller)show();
   else if(!registration.installing)status.textContent='REVIER '+VERSION+' · Kein neues Update verfügbar.';
  }catch{status.textContent='Update-Prüfung gerade nicht möglich. Dein Spiel bleibt verfügbar.';}
 }
 button.onclick=async()=>{
  if(installing)return;
  try{if(window.RevierBeforeUpdate&&window.RevierBeforeUpdate()===false){message.textContent='Spielstand konnte nicht gespeichert werden. Bitte erst auf der Karte exportieren.';return;}}
  catch{message.textContent='Bitte sichere zuerst deinen Spielstand auf der Karte.';return;}
  if(reloadReady){location.reload();return;}
  if(!registration?.waiting){await check(true);return;}
  installing=true;applying=true;button.disabled=true;button.textContent='Installiere …';registration.waiting.postMessage({type:'SKIP_WAITING'});
  setTimeout(()=>{if(installing){installing=false;button.disabled=false;button.textContent='Update installieren';message.textContent='Installation dauert noch. Bitte erneut versuchen.';}},12000);
 };
 navigator.serviceWorker?.addEventListener('controllerchange',()=>{
  if(applying){location.reload();return;}
  // Another tab can activate the update. Keep this tab's current play intact.
  if(registration?.active&&navigator.serviceWorker.controller){
   navigator.serviceWorker.controller.postMessage({type:'GET_VERSION'});
  }
 });
 navigator.serviceWorker?.addEventListener('message',event=>{if(event.data?.type==='VERSION'&&event.data.version!==VERSION){reloadReady=true;show();}});
 document.getElementById('app-check-update').onclick=()=>check(true);
 window.RevierCheckUpdates=check;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});window.addEventListener('pageshow',()=>check());window.addEventListener('online',()=>check(true));
 // The banner stays visible above a modal or a native fullscreen scene.
 function place(){const host=document.querySelector('#fishing-result[open]')||document.querySelector('#learning-photo-viewer[open]')||document.querySelector('#adventure-quiz[open],#adventure-shop[open],#cabin-puzzles[open]')||document.querySelector('#expedition-map-dialog[open]')||document.querySelector('#cabin-learning[open]')||document.querySelector('#cabin-dialog[open]')||document.querySelector('#expedition[open]')||document.fullscreenElement||document.webkitFullscreenElement||document.body;if(banner.parentElement!==host)host.append(banner);}
 new MutationObserver(place).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 document.addEventListener('fullscreenchange',place);document.addEventListener('webkitfullscreenchange',place);
 check();
})();
