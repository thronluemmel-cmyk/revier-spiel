(()=>{
 'use strict';
 if(window.__revierAndroidRuntime)return;
 window.__revierAndroidRuntime=true;
 const root='/revier-spiel/',command=name=>{location.href=root+'_android/'+name;};
 // No JavaScript/native bridge is exposed to the network. Native code only reads
 // an explicit export after opening the user's system document picker.
 async function exportBlob(anchor,scope){
  try{
   const blob=await(await scope.fetch(anchor.href)).blob();
   if(blob.size>8_000_000)throw Error('Datei ist zu groß.');
   const reader=new scope.FileReader();reader.onload=()=>{
    window.__revierExport={name:anchor.download||'revier-spielstand.json',base64:String(reader.result).split(',')[1]};
    command('export');
   };reader.onerror=()=>alert('Spielstand konnte nicht exportiert werden.');reader.readAsDataURL(blob);
  }catch{alert('Spielstand konnte nicht exportiert werden. Bitte erneut versuchen.');}
 }
 function installDownloads(scope){
  try{
   if(scope.location.origin!==location.origin||!scope.location.pathname.startsWith(root)||scope.__revierDownloadHook)return;
   scope.__revierDownloadHook=true;
   const click=scope.HTMLAnchorElement.prototype.click;
   scope.HTMLAnchorElement.prototype.click=function(){
    if(this.download&&this.href.startsWith('blob:')){exportBlob(this,scope);return;}
    return click.call(this);
   };
   scope.document.addEventListener('click',event=>{
    const anchor=event.target.closest?.('a[download]');
    if(anchor?.href.startsWith('blob:')){event.preventDefault();exportBlob(anchor,scope);}
   });
  }catch{/* Cross-origin frames never get an export hook. */}
 }
 installDownloads(window);
 for(const frame of document.querySelectorAll('iframe'))installDownloads(frame.contentWindow);
 document.addEventListener('load',event=>{
  if(event.target.tagName==='IFRAME')installDownloads(event.target.contentWindow);
 },true);
 const host=document.querySelector('.mode-panel');
 if(host){
  const label=document.createElement('p');label.textContent='Android-App '+navigator.userAgent.match(/REVIER-Android\/([^ ]+)/)?.[1];label.id='android-app-version';
  const button=document.createElement('button');button.textContent='App-Einstellungen & Sicherung';button.type='button';button.onclick=()=>command('settings');
  host.append(label,button);
 }
 window.RevierCheckUpdates?.(true);
})();
