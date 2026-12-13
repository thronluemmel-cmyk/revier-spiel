/* Shared settings for browsers and the Android shell. No separate game state. */
(()=>{
 'use strict';
 const KEY='revier-graphics-v1',profiles={low:{ratio:.75,name:'Niedrig'},medium:{ratio:1,name:'Mittel'},high:{ratio:1.5,name:'Hoch'}};
 let choice='auto';try{const saved=localStorage.getItem(KEY);if(saved==='auto'||profiles[saved])choice=saved;}catch{}
 function selected(){
  if(choice!=='auto')return choice;
  return /REVIER-Android|Silk|KF[A-Z]/i.test(navigator.userAgent)||(navigator.deviceMemory&&navigator.deviceMemory<=4)?'low':'high';
 }
 function profile(){return {...profiles[selected()],level:selected(),choice};}
 const host=document.querySelector('.mode-panel'),label=document.createElement('label');label.htmlFor='graphics-quality';label.textContent='Grafikqualität (3D)';
 const select=document.createElement('select');select.id='graphics-quality';
 for(const [value,name] of [['auto','Automatisch'],['low','Niedrig · sparsam'],['medium','Mittel'],['high','Hoch']]){const option=document.createElement('option');option.value=value;option.textContent=name;select.append(option);}
 select.value=choice;
 const note=document.createElement('p');note.className='hint';note.id='graphics-status';
 function describe(){note.textContent=(choice==='auto'?'Automatisch: ':'')+profiles[selected()].name+'. Die Einstellung verändert nur die Bildauflösung. Dein Revier und die Steuerung bleiben gleich.';}
 select.onchange=()=>{
  choice=select.value;
  try{localStorage.setItem(KEY,choice);}catch{note.textContent='Einstellung gilt nur für diese Sitzung; der Speicher ist voll.';}
  describe();window.dispatchEvent(new Event('reviergraphicschange'));
 };
 if(host)host.append(label,select,note);describe();
 window.RevierGraphics={profile};
 // Persist on common lifecycle transitions, including native app switches.
 function save(){try{window.RevierBeforeUpdate?.();}catch{/* Existing save status remains available on the map. */}}
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
 if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
})();
