/* Original schematic learning drawings; no photographic identification claims. */
(root=>{'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(content,label){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" role="img" aria-label="${esc(label)}"><rect width="480" height="360" rx="18" fill="#d9c9a9"/>${content}</svg>`;}
const ellipse=(x,y,rx,ry,angle=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})"/>`;
function track(p){
 let shapes='',extra='';const oval=(...args)=>{shapes+=ellipse(...args);};
 if(['hoof','boar'].includes(p.shape)){
  for(const [x,y,a] of [[190,135,-6],[270,225,6]]){shapes+=`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-7-48Q-40-18-29 37Q-15 51-5 33Z"/><path d="M7-48Q40-18 29 37Q15 51 5 33Z"/>${p.shape==='boar'?ellipse(-46,49,10,16)+ellipse(46,49,10,16):''}</g>`;}
  extra=p.shape==='hoof'?'Schmaler Tritt · etwa 4–5 cm':'Breiterer Tritt · Geäfter kann mit abgedrückt sein';
 }else if(p.shape==='hare'||p.shape==='squirrel'){
  oval(180,115,22,57,-12);oval(285,115,22,57,12);oval(216,246,15,23,-8);oval(260,281,15,23,8);
  if(p.shape==='squirrel')for(const [x,y,count]of[[180,65,5],[285,65,5],[216,226,4],[260,261,4]])for(let n=0;n<count;n++)oval(x-19+n*38/(count-1),y,5,14,-16+n*8);
  extra=p.shape==='hare'?'Hinterläufe vor den versetzten Vorderläufen':'Vorn vier, hinten fünf Zehen · Sprungfolge';
 }else if(p.shape==='web'){
  for(const [x,y]of[[180,125],[285,235]])shapes+=`<g transform="translate(${x} ${y})"><path d="M0 50L-55-27L-13-5L0-60L16-8L55-28Z" fill-opacity=".6"/><path d="M0 50L-55-27M0 50L0-60M0 50L55-28" fill="none" stroke="#54412e" stroke-width="8" stroke-linecap="round"/></g>`;
  extra='Schwimmhaut zwischen den Vorderzehen';
 }else{
  const count=p.shape==='fox'?4:5;
  for(const [x,y]of[[180,125],[285,238]]){
   oval(x,y+21,p.shape==='raccoon'?25:35,25);
   for(let n=0;n<count;n++){
    const tx=x+(n-(count-1)/2)*(p.shape==='raccoon'?21:20),ty=y-28-Math.sin(n/(count-1)*Math.PI)*15;
    oval(tx,ty,p.shape==='raccoon'?7:11,p.shape==='raccoon'?27:15);
    if(p.shape!=='raccoon')shapes+=`<path d="M${tx-3} ${ty-20}l3-${p.shape==='badger'?24:10} 4 ${p.shape==='badger'?24:10}Z"/>`;
   }
  }
  extra=p.shape==='fox'?'Vier Zehen · schmaler Pfotenabdruck':p.shape==='badger'?'Fünf Zehen · lange Grabkrallen':'Fünf lange, handähnliche Zehen';
 }
 return svg(`<g fill="#54412e">${shapes}</g><text x="240" y="344" text-anchor="middle" font-family="system-ui" font-size="13" fill="#423528">${esc(extra)}</text>`,'Schematische Tierspur mit Trittfolge');
}
function nest(p){
 let background='';
 if(p.setting==='branches')background='<path d="M0 298L480 240M70 350L390 150" stroke="#735238" stroke-width="24"/>';
 else if(['water','reeds'].includes(p.setting))background='<path d="M0 280Q160 230 290 280T480 270V360H0Z" fill="#6babb6"/>';
 else background='<path d="M0 0H480V360H0Z" fill="#8c9d6f"/>';
 let sticks='';for(let n=0;n<40;n++){const angle=n*2.399,x=240+Math.cos(angle)*155,y=176+Math.sin(angle)*105;sticks+=`<path d="M${x-23} ${y-12}l47 23" stroke="${n%2?'#9d794d':'#715137'}" stroke-width="${n%3+3}" stroke-linecap="round"/>`;}
 let eggs='';const columns=p.count<=4?2:p.count<=10?4:5,rows=Math.ceil(p.count/columns),size=p.count>10?23:29;
 for(let n=0;n<p.count;n++){
  const col=n%columns,row=Math.floor(n/columns),rowCount=Math.min(columns,p.count-row*columns),x=240+(col-(rowCount-1)/2)*size*1.75,y=180+(row-(rows-1)/2)*size*1.65;
  eggs+=`<g transform="translate(${x} ${y}) rotate(${(n%3-1)*12})"><ellipse rx="${size*.65}" ry="${size}" fill="${p.egg}" stroke="#645b454a" stroke-width="1.5"/><ellipse cx="-5" cy="-7" rx="${size*.22}" ry="${size*.4}" fill="#ffffff26"/>`;
  if(p.spots)for(let k=0;k<12;k++)eggs+=`<ellipse cx="${Math.sin(k*17+n)*size*.46}" cy="${Math.cos(k*11+n)*size*.76}" rx="${1.5+k%3}" ry="${1+k%2}" fill="#684d39"/>`;
  eggs+='</g>';
 }
 return svg(`${background}<ellipse cx="240" cy="180" rx="158" ry="108" fill="#6e5138"/>${sticks}${eggs}`,`Schematisches Beispielnest mit ${p.count} Eiern`);
}
function mushroom(p){
 let cap=p.shape==='funnel'?'<path d="M105 150Q240 210 375 150L333 110Q240 145 148 110Z"/>':p.shape==='shelf'?'<path d="M120 210Q85 57 275 85Q382 100 390 163Q242 231 120 210Z"/>':'<path d="M92 164Q104 55 240 57Q372 54 389 164Q252 197 92 164Z"/>';
 let spots='';if(p.shape==='spots')for(let n=0;n<15;n++)spots+=`<ellipse cx="${130+(n%5)*48}" cy="${108+Math.floor(n/5)*23}" rx="8" ry="4" fill="#f2eadc"/>`;
 const ring=['spots','amanita','small'].includes(p.shape)?'<path d="M205 211Q240 224 278 210L268 229Q237 237 211 228Z" fill="#e5dfce"/>':'';
 const base=p.shape==='amanita'?'<path d="M207 282Q171 228 198 263Q234 295 281 258L272 305Q238 326 207 282Z" fill="#eae5d3"/>':'';
 let underside='',texture='';
 if(p.shape==='bolete'){
  underside='<ellipse cx="240" cy="169" rx="137" ry="17" fill="#d5c983"/>';
  for(let n=0;n<65;n++)underside+=`<circle cx="${114+(n%13)*20}" cy="${162+Math.floor(n/13)*3}" r="1.3" fill="#89764399"/>`;
  if(p.id==='steinpilz')for(let n=0;n<7;n++)texture+=`<path d="M213 ${190+n*12}l48 24m-48 0l48-24" stroke="#f8edc2aa" stroke-width="1.7" fill="none"/>`;
 }else if(p.shape==='funnel'){
  for(let n=0;n<13;n++){const x=120+n*20;underside+=`<path d="M${x} 165Q${x*.5+120} 196 240 233" stroke="${p.id==='pfifferling'?'#d18b26':'#735328'}" stroke-width="${p.id==='pfifferling'?4:2}" fill="none"/>`;}
 }else{
  underside=`<ellipse cx="240" cy="170" rx="137" ry="15" fill="${p.shape==='small'?'#a8784c':'#ece5cf'}"/>`;
  for(let n=0;n<20;n++)underside+=`<path d="M${106+n*14} 170L240 180" stroke="#8c846c88" stroke-width="1.4"/>`;
 }
 let drawing=`<path d="M223 154L206 297Q238 311 272 297L256 153Z" fill="${p.stem}"/>${texture}${base}${ring}<g fill="${p.cap}" stroke="#604b3433" stroke-width="2">${cap}</g>${underside}${spots}`;
 if(p.shape==='shelf'){
  drawing='<path d="M90 290L129 260L229 258" fill="none" stroke="#715337" stroke-width="35" stroke-linecap="round"/>';
  for(let n=0;n<3;n++){
   drawing+=`<g transform="translate(${n*15} ${n*38})"><path d="M122 146Q93 63 254 62Q356 67 368 126Q278 176 122 146Z" fill="${p.cap}" stroke="#5d5a5a" stroke-width="2"/><path d="M122 146Q254 169 368 126Q265 195 136 162Z" fill="#e6dfce"/>`;
   for(let k=0;k<12;k++)drawing+=`<path d="M${142+k*18} ${155-Math.max(0,k-4)*3}L139 162" stroke="#aca590" stroke-width="1.4"/>`;
   drawing+='</g>';
  }
 }
 return svg(`<ellipse cx="240" cy="306" rx="105" ry="15" fill="#64754855"/>${drawing}<text x="240" y="344" text-anchor="middle" font-family="system-ui" font-size="13" fill="#423528">Vereinfachte Spielzeichnung – kein Bestimmungsschlüssel</text>`,p.name+' – schematische Lernzeichnung');
}
function boat(ctx,x,y,size,yaw=0){ctx.save();ctx.translate(x,y);ctx.rotate(yaw);ctx.scale(size,size);ctx.fillStyle='#704c2b';ctx.strokeStyle='#e7c88e';ctx.lineWidth=.055;ctx.beginPath();ctx.moveTo(0,-.55);ctx.lineTo(.26,-.2);ctx.lineTo(.25,.36);ctx.quadraticCurveTo(0,.57,-.25,.36);ctx.lineTo(-.26,-.2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#b88d55';ctx.fillRect(-.2,.08,.4,.09);ctx.restore();}
function mushroomMap(ctx,x,y,size,p){ctx.save();ctx.translate(x,y);ctx.fillStyle=p.stem;ctx.fillRect(-size*.06,-size*.2,size*.12,size*.24);ctx.fillStyle=p.cap;ctx.beginPath();ctx.ellipse(0,-size*.22,size*.22,size*.13,0,Math.PI,0);ctx.fill();if(p.shape==='spots'){ctx.fillStyle='#eee8d8';ctx.fillRect(-size*.08,-size*.28,size*.05,size*.04);}ctx.restore();}
root.RevierAdventureArt={track,nest,mushroom,boat,mushroomMap,esc};
})(typeof window==='undefined'?globalThis:window);
