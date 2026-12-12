/* Original schematic learning drawings; no photographic identification claims. */
(root=>{'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(content,label){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" role="img" aria-label="${esc(label)}"><rect width="480" height="360" rx="18" fill="#d9c9a9"/>${content}</svg>`;}
const ellipse=(x,y,rx,ry,angle=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})"/>`;
function track(p){
 let shapes='',extra='';const oval=(...args)=>{shapes+=ellipse(...args);};
 if(['hoof','boar'].includes(p.shape)){
  for(const [x,y,a] of [[190,135,-6],[270,225,6]]){shapes+=`<g transform="translate(${x} ${y}) rotate(${a})">${p.hoof==='round'?'<path d="M-7-48Q-43-48-33 33Q-18 52-5 34Z"/><path d="M7-48Q43-48 33 33Q18 52 5 34Z"/>':'<path d="M-7-48Q-40-18-29 37Q-15 51-5 33Z"/><path d="M7-48Q40-18 29 37Q15 51 5 33Z"/>'}${p.shape==='boar'?ellipse(-46,49,10,16)+ellipse(46,49,10,16):''}</g>`;}
  extra=p.shape==='hoof'?'Schmaler Tritt · etwa 4–5 cm':'Breiterer Tritt · Geäfter kann mit abgedrückt sein';
 }else if(p.shape==='hare'||p.shape==='squirrel'){
  oval(180,115,22,57,-12);oval(285,115,22,57,12);oval(216,246,15,23,-8);oval(260,281,15,23,8);
  if(p.shape==='squirrel')for(const [x,y,count]of[[180,65,5],[285,65,5],[216,226,4],[260,261,4]])for(let n=0;n<count;n++)oval(x-19+n*38/(count-1),y,5,14,-16+n*8);
  extra=p.shape==='hare'?'Hinterläufe vor den versetzten Vorderläufen':'Vorn vier, hinten fünf Zehen · Sprungfolge';
 }else if(p.shape==='beaver'){
  oval(150,185,24,28);for(let n=0;n<5;n++)oval(112+n*18,140-Math.sin(n*Math.PI/4)*13,7,23);
  shapes+='<path d="M300 268L240 137L274 149L291 105L313 142L344 117L351 162L391 151L340 268Z" fill-opacity=".68"/><path d="M320 260L240 137M320 260L291 105M320 260L344 117M320 260L391 151" stroke="#54412e" stroke-width="6" fill="none"/><path d="M180 305Q255 270 265 325" fill="none" stroke="#54412e66" stroke-width="19" stroke-linecap="round"/>';
 }else if(p.shape==='wader'){
  for(const [x,y]of[[165,125],[315,245]])shapes+=`<path d="M${x} ${y+53}V${y-65}M${x} ${y+6}L${x-70} ${y-40}M${x} ${y+6}L${x+70} ${y-40}" stroke="#54412e" stroke-width="7" stroke-linecap="round" fill="none"/>`;
 }else if(p.shape==='web'){
  for(const [x,y]of[[180,125],[285,235]])shapes+=`<g transform="translate(${x} ${y})"><path d="M0 50L-55-27L-13-5L0-60L16-8L55-28Z" fill-opacity=".6"/><path d="M0 50L-55-27M0 50L0-60M0 50L55-28" fill="none" stroke="#54412e" stroke-width="8" stroke-linecap="round"/></g>`;
  extra='Schwimmhaut zwischen den Vorderzehen';
 }else{
  const count=p.shape==='fox'?4:5,positions=p.shape==='marten'?[[170,105],[285,105],[170,250],[285,250]]:[[180,125],[285,238]];
  for(const [x,y]of positions){
   oval(x,y+21,p.shape==='raccoon'?25:p.shape==='hedgehog'?22:35,p.shape==='hedgehog'?35:25);
   for(let n=0;n<count;n++){
    const tx=x+(n-(count-1)/2)*(p.shape==='raccoon'?21:20),ty=y-28-Math.sin(n/(count-1)*Math.PI)*15;
    oval(tx,ty,p.shape==='raccoon'?7:p.shape==='hedgehog'?7:11,p.shape==='raccoon'?27:15);
    if(p.shape!=='raccoon')shapes+=`<path d="M${tx-3} ${ty-20}l3-${p.shape==='badger'?24:10} 4 ${p.shape==='badger'?24:10}Z"/>`;
   }
  }
  extra=p.shape==='fox'?'Vier Zehen · schmaler Pfotenabdruck':p.shape==='badger'?'Fünf Zehen · lange Grabkrallen':'Fünf lange, handähnliche Zehen';
 }
 if(p.small)shapes=`<g transform="translate(240 180) scale(.72) translate(-240 -180)">${shapes}</g>`;
 return svg(`<g fill="#54412e">${shapes}</g><text x="240" y="344" text-anchor="middle" font-family="system-ui" font-size="12" fill="#423528">${esc(p.scale||extra)}</text>`,'Schematische Tierspur mit Trittfolge');
}
function nest(p){
 let background='';
 if(['branches','treetop'].includes(p.setting))background='<path d="M0 298L480 240M70 350L390 150" stroke="#735238" stroke-width="24"/>'+(p.setting==='treetop'?'<path d="M20 50Q150 20 180 130M380 40Q340 100 450 140" stroke="#53784d" stroke-width="35" fill="none"/>':'');
 else if(p.setting==='burrow')background='<path d="M0 0H480V360H0Z" fill="#95724d"/><ellipse cx="240" cy="180" rx="220" ry="155" fill="#332b23"/>';
 else if(['water','reeds','mound','platform'].includes(p.setting))background='<path d="M0 260Q160 215 290 260T480 250V360H0Z" fill="#6babb6"/><path d="M35 220L22 30M432 230L455 35M67 200L55 70" stroke="#6e8252" stroke-width="8"/>';
 else background='<path d="M0 0H480V360H0Z" fill="#8c9d6f"/>';
 let sticks='';for(let n=0;n<40;n++){const angle=n*2.399,x=240+Math.cos(angle)*155,y=176+Math.sin(angle)*105;sticks+=`<path d="M${x-23} ${y-12}l47 23" stroke="${n%2?'#9d794d':'#715137'}" stroke-width="${n%3+3}" stroke-linecap="round"/>`;}
 let eggs='';const columns=p.count<=4?2:p.count<=10?4:5,rows=Math.ceil(p.count/columns),size=p.count>10?23:29;
 for(let n=0;n<p.count;n++){
  const col=n%columns,row=Math.floor(n/columns),rowCount=Math.min(columns,p.count-row*columns),x=240+(col-(rowCount-1)/2)*size*1.75,y=180+(row-(rows-1)/2)*size*1.65;
  const shell=p.eggShape==='pointed'?`<path d="M0 ${-size}C${size*.24} ${-size*.95} ${size*.85} ${size*.1} ${size*.56} ${size*.65}Q0 ${size*1.25} ${-size*.56} ${size*.65}C${-size*.85} ${size*.1} ${-size*.24} ${-size*.95} 0 ${-size}Z"`:`<ellipse rx="${size*.65}" ry="${size}"`;
  const clip='egg-'+p.id+'-'+n;
  eggs+=`<g transform="translate(${x} ${y}) rotate(${(n%3-1)*12})"><defs><clipPath id="${clip}">${shell}/></clipPath></defs>${shell} fill="${p.egg}" stroke="#645b454a" stroke-width="1.5"/><ellipse cx="-5" cy="-7" rx="${size*.22}" ry="${size*.4}" fill="#ffffff26"/><g clip-path="url(#${clip})">`;
  if(p.spots)for(let k=0;k<12;k++)eggs+=`<ellipse cx="${Math.sin(k*17+n)*size*.46}" cy="${Math.cos(k*11+n)*size*.76}" rx="${(1.5+k%3)*(p.spotSize||1)}" ry="${(1+k%2)*(p.spotSize||1)}" fill="${p.spotColor||'#684d39'}"/>`;
  eggs+='</g></g>';
 }
 return svg(`${background}<ellipse cx="240" cy="180" rx="158" ry="108" fill="#6e5138"/>${sticks}${eggs}`,`Schematisches Beispielnest mit ${p.count} Eiern`);
}
function mushroom(p){
 let cap=p.shape==='funnel'?'<path d="M105 150Q240 210 375 150L333 110Q240 145 148 110Z"/>':p.shape==='shelf'?'<path d="M120 210Q85 57 275 85Q382 100 390 163Q242 231 120 210Z"/>':'<path d="M92 164Q104 55 240 57Q372 54 389 164Q252 197 92 164Z"/>';
 let spots='';if(p.shape==='spots')for(let n=0;n<15;n++)spots+=`<ellipse cx="${130+(n%5)*48}" cy="${108+Math.floor(n/5)*23}" rx="8" ry="4" fill="#f2eadc"/>`;
 const ring=p.ring||['spots','amanita','small'].includes(p.shape)?'<path d="M205 211Q240 224 278 210L268 229Q237 237 211 228Z" fill="#e5dfce"/>':'';
 const base=p.shape==='amanita'?'<path d="M207 282Q171 228 198 263Q234 295 281 258L272 305Q238 326 207 282Z" fill="#eae5d3"/>':'';
 let underside='',texture='';
 if(p.shape==='bolete'){
  underside=`<ellipse cx="240" cy="169" rx="137" ry="17" fill="${p.gill||'#d5c983'}"/>`;
  for(let n=0;n<65;n++)underside+=`<circle cx="${114+(n%13)*20}" cy="${162+Math.floor(n/13)*3}" r="1.3" fill="#89764399"/>`;
  if(p.id==='steinpilz'||p.network)for(let n=0;n<7;n++)texture+=`<path d="M213 ${190+n*12}l48 24m-48 0l48-24" stroke="${p.network?'#64513d':'#f8edc2aa'}" stroke-width="1.7" fill="none"/>`;
  if(p.scales)for(let n=0;n<26;n++)texture+=`<path d="M${216+n%5*9} ${193+Math.floor(n/5)*17}l3 5" stroke="#6e6357" stroke-width="3"/>`;
 }else if(p.shape==='funnel'){
  for(let n=0;n<13;n++){const x=120+n*20;underside+=`<path d="M${x} 165Q${x*.5+120} 196 240 233" stroke="${p.id==='pfifferling'?'#d18b26':'#735328'}" stroke-width="${p.id==='pfifferling'?4:2}" fill="none"/>`;}
 }else{
  underside=`<ellipse cx="240" cy="170" rx="137" ry="15" fill="${p.gill||(p.shape==='small'?'#a8784c':'#ece5cf')}"/>`;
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
 if(p.shape==='tooth')for(let n=0;n<28;n++)drawing+=`<path d="M${110+n*9} 169v${12+n%4*3}" stroke="#dccaa0" stroke-width="3"/>`;
 if(p.shape==='parasol'){
  drawing=`<path d="M229 155L218 301H259L249 155Z" fill="${p.stem}"/><path d="M212 224Q241 237 272 220L260 237L217 241Z" fill="#e8dcc5"/><path d="M80 165Q150 126 222 102Q239 78 258 102Q330 126 401 165Q239 195 80 165Z" fill="${p.cap}" stroke="#8e7650"/>`;
  for(let n=0;n<22;n++)drawing+=`<path d="M${115+n%8*34} ${148+Math.floor(n/8)*10}l8-6 7 9Z" fill="#80633e"/>`;
  for(let n=0;n<7;n++)drawing+=`<path d="M224 ${210+n*12}l28 12m-28 0l28-12" stroke="#8d704f" fill="none" stroke-width="2"/>`;
 }
 if(p.shape==='ink'){
  drawing='<path d="M231 135L224 305H254L248 135Z" fill="#e7e1d1"/><path d="M177 250Q165 45 235 47Q311 49 305 250Z" fill="#eee8dc" stroke="#b6aa91" stroke-width="2"/><path d="M174 248q12 18 23-3t23 3 23-3 23 3 23-3 23 3" fill="none" stroke="#3b3937" stroke-width="8"/>';
  for(let n=0;n<28;n++)drawing+=`<path d="M${189+n%6*18} ${92+Math.floor(n/6)*30}l8-9 5 15Z" fill="#a49b88"/>`;
 }
 if(p.shape==='cauliflower'){
  drawing='<path d="M217 233L208 302H275L262 233Z" fill="#c9b181"/>';
  for(let n=0;n<50;n++){const a=n*2.399,r=Math.sqrt(n/50);drawing+=`<path d="M${240+Math.cos(a)*130*r} ${165+Math.sin(a)*97*r}q-25-24-9-33t21 10q18 17 2 28" fill="${p.cap}" stroke="#ac8f5c" stroke-width="2"/>`;}
 }
 if(p.shape==='cluster'){
  drawing='';for(const [x,y,k]of[[140,205,.6],[290,185,.72],[220,130,.85]])drawing+=`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0L-18 140H17L10 0Z" fill="${p.stem}"/><path d="M-80 0Q-60-95 0-90Q65-85 80 0Q0 24-80 0Z" fill="${p.cap}"/><ellipse cy="4" rx="70" ry="10" fill="${p.gill||'#b7ac76'}"/></g>`;
 }
 if(p.shape==='bracket'){
  drawing='<path d="M88 80V302" stroke="#796348" stroke-width="39"/>';
  drawing+=`<path d="M109 105Q260 45 354 151Q391 210 337 252Q212 280 109 211Z" fill="${p.cap}" stroke="#73634f" stroke-width="3"/><path d="M109 212Q245 264 354 207L339 254Q212 283 109 238Z" fill="${p.stem}"/>`;
  for(let n=0;n<4;n++)drawing+=`<path d="M117 ${111+n*23}Q245 ${58+n*36} ${353-n*8} ${160+n*18}" fill="none" stroke="${p.id==='rotrandigerbaumschwamm'?'#cb7e44':'#e0d9c0'}" stroke-width="${n===3?8:3}"/>`;
 }
 return svg(`<ellipse cx="240" cy="306" rx="105" ry="15" fill="#64754855"/>${drawing}<text x="240" y="344" text-anchor="middle" font-family="system-ui" font-size="13" fill="#423528">Vereinfachte Spielzeichnung – kein Bestimmungsschlüssel</text>`,p.name+' – schematische Lernzeichnung');
}
function boat(ctx,x,y,size,yaw=0){ctx.save();ctx.translate(x,y);ctx.rotate(yaw);ctx.scale(size,size);ctx.fillStyle='#704c2b';ctx.strokeStyle='#e7c88e';ctx.lineWidth=.055;ctx.beginPath();ctx.moveTo(0,-.55);ctx.lineTo(.26,-.2);ctx.lineTo(.25,.36);ctx.quadraticCurveTo(0,.57,-.25,.36);ctx.lineTo(-.26,-.2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#b88d55';ctx.fillRect(-.2,.08,.4,.09);ctx.restore();}
function mushroomMap(ctx,x,y,size,p){ctx.save();ctx.translate(x,y);ctx.fillStyle=p.stem;ctx.fillRect(-size*.06,-size*.2,size*.12,size*.24);ctx.fillStyle=p.cap;ctx.beginPath();ctx.ellipse(0,-size*.22,size*.22,size*.13,0,Math.PI,0);ctx.fill();if(p.shape==='spots'){ctx.fillStyle='#eee8d8';ctx.fillRect(-size*.08,-size*.28,size*.05,size*.04);}ctx.restore();}
root.RevierAdventureArt={track,nest,mushroom,boat,mushroomMap,esc};
})(typeof window==='undefined'?globalThis:window);
