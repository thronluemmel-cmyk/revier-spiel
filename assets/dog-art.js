/* Shared breed palettes, illustrated shop cards and articulated rounded 3D dogs. */
(root=>{'use strict';
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function svg(id){
 const dog=root.RevierDogs.byId[id],short=id==='dachshund',shepherd=id==='shepherd',gold=id==='golden',dal=id==='dalmatian',coat=hex(dog.coat),accent=hex(dog.accent),bodyY=short?90:72,legTop=short?91:82;
 const spots=dal?[[75,61,6],[91,77,5],[112,62,7],[129,78,5],[58,79,4],[147,55,4],[168,60,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y+(short?18:0)}" r="${r}" fill="${accent}"/>`).join(''):'';
 return `<svg viewBox="0 0 220 140" class="dog-portrait" data-dog-breed="${id}" aria-hidden="true"><ellipse cx="109" cy="122" rx="80" ry="8" fill="#273d3025"/><g stroke="#3b3e31" stroke-width="2" stroke-linejoin="round"><path d="M56 ${bodyY}Q30 ${bodyY-22} 34 ${bodyY-38}Q20 ${bodyY-13} 43 ${bodyY+9}" fill="none" stroke="${coat}" stroke-width="${gold?15:10}" stroke-linecap="round"/>${[60,86,123,146].map((x,i)=>`<path d="M${x} ${legTop}L${x+(i%2?3:-3)} 117L${x+11} 120H${x-4}L${x-6} ${legTop}" fill="${i%2?accent:coat}"/>`).join('')}<ellipse cx="99" cy="${bodyY}" rx="${short?60:54}" ry="${short?20:27}" fill="${coat}"/>${shepherd?'<path d="M56 59Q96 29 133 57L122 77L91 74L77 64Z" fill="'+accent+'"/>':''}${spots}<path d="M139 ${bodyY+12}Q128 ${bodyY-7} 144 ${bodyY-28}L171 ${bodyY-24}L165 ${bodyY+5}" fill="${coat}"/><path d="M138 ${bodyY-22}Q131 ${bodyY-44} 151 ${bodyY-48}Q173 ${bodyY-54} 181 ${bodyY-36}L199 ${bodyY-27}L196 ${bodyY-16}L173 ${bodyY-14}Q154 ${bodyY-5} 143 ${bodyY-16}" fill="${coat}"/>${shepherd?`<path d="M139 35L141 7L155 29M160 27L174 9L179 39" fill="${accent}"/>`:`<path d="M143 ${bodyY-43}Q129 ${bodyY-40} 138 ${bodyY-13}Q147 ${bodyY-4} 151 ${bodyY-18}L153 ${bodyY-40}" fill="${dal?accent:gold?'#b2823c':accent}"/>`}<path d="M139 ${bodyY-3}L166 ${bodyY-9}" stroke="${hex(dog.collar)}" stroke-width="7"/><circle cx="167" cy="${bodyY-34}" r="3" fill="#19221e" stroke="none"/><path d="M192 ${bodyY-27}L202 ${bodyY-25}L198 ${bodyY-17}L191 ${bodyY-18}Z" fill="#252a26"/><path d="M179 ${bodyY-12}L187 ${bodyY-12}L184 ${bodyY-5}L180 ${bodyY-6}" fill="#cf8d83" stroke-width="1"/></g></svg>`;
}
const kennelPaths=[
 ['M15 111L89 127L121 102L51 88Z','#19352b40','none'],
 ['M23 53L86 67V113L23 101Z','#d3ac6e','#65503a'],
 ['M86 67L116 50V96L86 113Z','#a17b49','#65503a'],
 ['M20 60Q13 17 51 18L99 29Q122 34 121 58L88 77Q87 44 54 38Q30 34 23 62Z','#a76d45','#65503a'],
 ['M20 60Q18 20 51 20Q85 24 88 77','none','#e2c28e'],
 ['M43 106V86Q43 69 57 73Q71 77 71 93V113Z','#27382b','#edcf92'],
 ['M33 65L40 67M76 76L82 78M27 89L37 91M76 100L83 102','none','#ebc58b'],
 ['M92 74L111 63M92 89L111 78','none','#d5b27c'],
 ['M37 114Q48 107 64 115L63 121L37 119Z','#aeb5a5','#3c503e'],
 ['M45 51Q51 44 57 53Q54 59 49 58Z','#e7c985','none']
];
function kennelSVG(){return `<svg viewBox="0 0 128 128" class="dog-kennel-symbol" data-map-symbol="kennel" aria-hidden="true">${kennelPaths.map(([d,fill,stroke])=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</svg>`;}
let paths;
function drawKennel(c,x,y,size){if(!paths)paths=kennelPaths.map(([d])=>new Path2D(d));c.save();c.translate(x,y);c.scale(size/110,size/110);c.translate(-64,-109);kennelPaths.forEach(([,fill,stroke],i)=>{if(fill!=='none'){c.fillStyle=fill;c.fill(paths[i]);}if(stroke!=='none'){c.strokeStyle=stroke;c.lineWidth=2;c.stroke(paths[i]);}});c.restore();}
function kennelParts(){
 const parts=[],add=(color,x,y,z,w,h,d,rz=0)=>parts.push({shape:'box',color,x,y,z,w,h,d,rz});
 add(0x795b3b,0,.03,0,.76,.06,.80);
 for(const x of [-.35,.35])add(0xd3ac6e,x,.25,0,.06,.44,.74);
 add(0x8c633f,0,.25,-.36,.74,.44,.06);
 for(const x of [-.25,.25])add(0xd3ac6e,x,.25,.36,.25,.44,.06);
 add(0x9b7046,0,.44,.36,.74,.09,.06);add(0x25372c,0,.20,.27,.25,.34,.025);
 // Barrel roof rather than the hunting cabin's pitched green roof.
 for(let i=0;i<9;i++){const t=-Math.PI/2+i*Math.PI/8;add(i%2?0xa76d45:0xb98050,Math.sin(t)*.43,.44+Math.cos(t)*.30,0,.18,.065,.9,-t);}
 for(let n=0;n<4;n++)for(const x of [-.385,.385])add(0xc29b62,x,.10+n*.095,0,.01,.018,.72);
 add(0xdfc48a,0,.40,.398,.28,.065,.015);
 parts.push({shape:'round',color:0xb8bcab,x:.43,y:.035,z:.43,w:.16,h:.07,d:.16,rz:0});
 return parts;
}
function form(id){
 const dog=root.RevierDogs.byId[id],short=id==='dachshund',pointed=id==='shepherd',gold=id==='golden',dal=id==='dalmatian',fur=dog.coat,dark=dog.accent;
 const parts=[],legs=[],tail=[],head=[],legHeight=short?.12:.23,bodyY=legHeight+.12,length=short?.76:.59;
 const add=(list,shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>list.push({shape,color,x,y,z,w,h,d,rx,ry,rz});
 const b=(...args)=>add(parts,...args),h=(...args)=>add(head,...args),t=(...args)=>add(tail,...args);
 b('round',fur,0,bodyY,0,.28,.28,length);b('round',fur,0,bodyY+.035,-length*.32,.28,.30,.23);
 b('round',short?0xb87e4c:gold?0xe0b76b:fur,0,legHeight+.035,-length*.21,.19,.16,.28);
 if(pointed){b('round',dark,0,bodyY+.07,.04,.282,.18,.43);for(const x of [-.13,.13])b('round',dark,x,bodyY+.015,.075,.035,.16,.35);}
 if(gold)for(const side of [-1,1])for(let n=0;n<4;n++)b('round',n%2?0xd4aa61:0xe2be7e,side*.11,bodyY-.02+n*.02,.10+n*.045,.085,.12,.08);
 if(dal){for(const [x,y,z,r]of [[-.13,.03,-.13],[.13,.03,.10],[-.12,.06,.17],[.09,.12,-.08],[0,.135,.18],[.13,-.04,-.16],[-.13,-.04,.02],[.02,.13,-.23]])b('round',dark,x,bodyY+y,z,r||.07,.05,.08);}
 const hy=bodyY+.15,hz=-length*.48;
 h('round',fur,0,0,0,.245,.235,.25);h('round',pointed?0x433e31:fur,0,-.045,-.145,.17,.12,pointed?.23:.18);
 h('round',0x222925,0,-.028,pointed?-.27:-.235,.095,.07,.055);
 for(const side of [-1,1]){
  h('round',0x202925,side*.099,.035,-.091,.028,.032,.024);h('round',0xe8c78b,side*.101,.041,-.100,.01,.012,.008);
  if(pointed){h('cone',dark,side*.082,.145,.015,.11,.16,.095,0,0,-side*.12);h('cone',0xb89165,side*.082,.143,-.017,.058,.09,.025,0,0,-side*.12);}
  else{h('round',dal?dark:gold?0xb68540:dark,side*.126,-.035,.035,.085,short?.31:.21,.14,-.12,0,side*.14);}
 }
 if(dal){h('round',dark,-.055,.10,.01,.09,.03,.08);h('round',dark,.07,-.055,-.09,.055,.04,.045);}
 h('round',0xd18c7e,.02,-.105,-.18,.045,.065,.025,-.15);
 b('round',dog.collar,0,bodyY+.055,-length*.37,.28,.05,.21,-.25);b('round',0xd6ba6c,0,bodyY-.015,-length*.48,.055,.065,.025);
 for(const side of [-1,1])for(const end of [-1,1]){
  const limb=[],z=end*length*.31;
  add(limb,'branch',fur,0,-legHeight*.38,0,.07,legHeight*.8,.075);add(limb,'round',fur,0,-legHeight*.73,0,.07,.09,.08);
  add(limb,'round',short?0x67452e:fur,0,-legHeight+.045,-.023,.085,.07,.125);
  if(dal)add(limb,'round',dark,.025,-legHeight*.35,0,.035,.055,.055);
  legs.push({x:side*.103,y:legHeight,z,parts:limb,sign:side*end});
 }
 t('branch',fur,0,.025,.13,gold?.11:.065,.30,gold?.12:.065,Math.PI/2+.18);
 t('round',gold?0xe4c580:fur,0,.055,.265,gold?.14:.065,gold?.13:.065,.17,-.35);
 if(pointed)t('round',dark,0,.055,.28,.085,.075,.18);
 return {parts,legs,head:{x:0,y:hy,z:hz,parts:head},tail:{x:0,y:bodyY+.04,z:length*.43,parts:tail},scale:(short?.86:id==='labrador'?.98:pointed?1.06:1)*.64};
}
const signLayout=Object.freeze({x:.98,z:1.10,boardY:.55,width:.64,height:.23,depth:.065,postHeight:.55});
function nameSignParts(){const p=signLayout;return [{shape:'box',role:'post',color:0x705033,x:0,y:p.postHeight/2,z:0,w:.065,h:p.postHeight,d:.065},{shape:'box',role:'board',color:0xa67b48,x:0,y:p.boardY,z:0,w:p.width,h:p.height,d:p.depth}];}
function paintNameBoard(c,text,width=1024,height=320){c.save();c.scale(width/1024,height/320);const grain=c.createLinearGradient(0,0,0,320);grain.addColorStop(0,'#bd9863');grain.addColorStop(.4,'#a97e48');grain.addColorStop(1,'#c49b60');c.fillStyle=grain;c.fillRect(0,0,1024,320);c.strokeStyle='#65472b';c.lineWidth=12;c.strokeRect(7,7,1010,306);c.lineWidth=3;for(let i=0;i<14;i++){const y=20+i*22;c.strokeStyle=i%2?'#77512e45':'#e3bf7b55';c.beginPath();c.moveTo(14,y);c.bezierCurveTo(270,y-12,550,y+17,1010,y-3);c.stroke();}for(const [x,y]of [[84,70],[936,250]]){c.strokeStyle='#73502e55';c.lineWidth=4;c.beginPath();c.ellipse(x,y,35,12,.1,0,Math.PI*2);c.stroke();}let font=112;c.textAlign='center';c.textBaseline='middle';c.font='italic bold '+font+'px Georgia, serif';while(c.measureText(text).width>900&&font>32){font-=2;c.font='italic bold '+font+'px Georgia, serif';}c.fillStyle='#edcb8b';c.fillText(text,514,166,920);c.lineWidth=2;c.strokeStyle='#57351d';c.strokeText(text,512,161,920);c.fillStyle='#50341f';c.fillText(text,512,161,920);c.restore();}
function drawNameSign(c,text,x,y,size){const p=signLayout;c.save();c.translate(x,y);c.fillStyle='#1c2f2429';c.beginPath();c.ellipse(size*.05,0,size*.29,size*.055,0,0,Math.PI*2);c.fill();c.fillStyle='#765235';c.fillRect(-size*.0325,-size*p.postHeight,size*.065,size*p.postHeight);c.fillStyle='#c29b63';c.fillRect(-size*.019,-size*p.postHeight,size*.009,size*p.postHeight);c.translate(-size*p.width/2,-size*(p.boardY+p.height/2));paintNameBoard(c,text,size*p.width,size*p.height);c.restore();}
root.RevierDogArt={svg,kennelSVG,drawKennel,kennelParts,form,signLayout,nameSignParts,paintNameBoard,drawNameSign};
})(typeof window==='undefined'?globalThis:window);
