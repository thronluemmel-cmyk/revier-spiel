/* Rounded, articulated animals; silhouettes distinguish tails and proportions. */
(root=>{'use strict';
function form(kind){const horse=kind==='horse',boar=kind==='boar',otter=kind==='fischotter',beaver=kind==='biber',parts=[],legs=[],coat=horse?0x9b6240:boar?0x514638:otter?0x695343:0x735139;
const add=(x,y,z,w,h,d,color=coat,shape='round',extra={})=>parts.push({x,y,z,w,h,d,color,shape,...extra});
const height=horse?.9:boar?.48:.23,length=horse?1.15:otter?.9:boar?.85:.66;
add(0,height,0,horse?.48:boar?.55:otter?.25:.48,horse?.6:boar?.5:.27,length);
if(horse){add(0,1.22,-.48,.3,.85,.35,coat,'round',{rx:-.3});add(0,1.62,-.69,.27,.32,.54);add(0,1.5,-.88,.25,.23,.26,0x76513e);add(0,1.4,-.37,.11,.73,.11,0x382e28,'box',{rx:-.3});add(0,.82,.67,.16,.75,.14,0x372b24,'round',{rx:.3});}
else{const headZ=-length*.55;add(0,height+.04,headZ,otter?.26:.34,.25,.32);add(0,height-.01,headZ-.18,otter?.2:.28,.14,.2,otter?0xc0ad8e:boar?0x847361:0xb29b78);add(0,height+.03,headZ-.27,.09,.07,.045,0x252825);}
const eyeY=horse?1.67:height+.095,eyeZ=horse?-.78:-length*.55-.11;
for(const side of [-1,1]){add(side*(horse?.115:.105),eyeY,eyeZ,.037,.04,.04,0x171e1c);add(side*(horse?.09:.11),horse?1.82:height+.14,horse?-.55:-length*.55+.02,horse?.08:.09,horse?.24:.09,.075,coat);}
if(otter){for(let i=0;i<5;i++)add(0,.15-i*.012,.47+i*.12,.16-i*.027,.14-i*.023,.25,coat,'round',{rx:.04});add(0,.23,-.33,.16,.1,.25,0xc0ad8e);for(const side of [-1,1])for(let i=0;i<3;i++)add(side*.17,height+.01+(i-1)*.02,-length*.55-.22,.2,.008,.008,0xdacdb1,'box',{rz:side*(i-1)*.2});}
if(beaver){add(0,.07,.66,.34,.055,.55,0x423e34,'round',{rx:.07});for(let i=0;i<5;i++)add(0,.101,.48+i*.075,.28,.006,.012,0x6a6251,'box');for(const side of [-1,1])add(side*.025,.17,-.55,.035,.075,.025,0xd6ac60,'box');}
if(boar){add(0,.75,-.1,.1,.16,.6,0x342e28,'box');for(const side of [-1,1])add(side*.16,.39,-.56,.04,.12,.04,0xe7d3a6,'cone',{rx:-.4});}
for(const x of [-1,1])for(const z of [-1,1]){const y=height-.08,w=horse?.09:otter?.065:.095,leg={x:x*(horse?.17:boar?.2:otter?.11:.18),y:height-.08,z:z*length*.32,parts:[{shape:'round',color:coat,x:0,y:-y/2,z:0,w,h:y,d:w*1.3},{shape:'round',color:0x372f28,x:0,y:-y,z:-.015,w:w*1.25,h:.065,d:w*1.7}]};legs.push(leg);}
if(horse||boar){add(0,height+.25,0,horse?.48:.54,.09,.43,0x355d57,'box');add(0,height+.32,0,.37,.09,.3,0x553b2b,'round');add(0,height+.38,.15,.4,.14,.08,0x684934);for(const side of [-1,1]){add(side*.25,height+.03,0,.025,.4,.025,0xb6a37a,'branch');add(side*.25,height-.17,0,.1,.035,.13,0x9a9e91,'box');}}
return {parts,legs};}
function drawAnimal(c,kind,x,y,size,flip=false,phase=0){const otter=kind==='fischotter',beaver=kind==='biber',horse=kind==='horse',boar=kind==='boar';c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.scale(size/120,size/120);c.lineJoin='round';c.lineCap='round';const coat=horse?'#9b6240':boar?'#514638':otter?'#695343':'#735139';c.strokeStyle='#352e27';c.lineWidth=2;const ellipse=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.stroke();};
ellipse(0,-12,45,7,'#23372830');
if(beaver){ellipse(-40,-20,28,10,'#4b4539');c.strokeStyle='#81715a';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-64+i*9,-28);c.lineTo(-54+i*9,-12);c.stroke();}}
if(otter){c.strokeStyle=coat;c.lineWidth=11;c.beginPath();c.moveTo(-30,-28);c.bezierCurveTo(-55,-26,-68,-16,-84,-21);c.stroke();}
for(const xx of [-24,21]){c.strokeStyle=coat;c.lineWidth=horse?8:9;c.beginPath();c.moveTo(xx,horse?-47:-23);c.lineTo(xx+Math.sin(phase+xx)*4,-7);c.stroke();}
ellipse(-3,horse?-55:-30,otter?42:36,otter?12:horse?24:22,coat);
if(horse){ellipse(29,-80,10,31,coat);ellipse(38,-108,20,11,coat);c.strokeStyle='#332923';c.lineWidth=8;c.beginPath();c.moveTo(-35,-60);c.lineTo(-48,-24);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(30,-105);c.lineTo(24,-69);c.stroke();c.fillStyle=coat;c.beginPath();c.moveTo(28,-116);c.lineTo(28,-133);c.lineTo(36,-116);c.fill();}
else{ellipse(35,otter?-32:-41,otter?18:20,otter?11:16,coat);ellipse(49,otter?-29:-36,10,7,otter?'#c3af8f':'#a48c6a');ellipse(31,otter?-43:-57,5,5,coat);}
ellipse(horse?46:42,horse?-110:otter?-36:-45,2,2,'#19221c');ellipse(horse?57:57,horse?-106:otter?-29:-36,3,2,'#252621');
if(otter){c.strokeStyle='#ddc9a8';c.lineWidth=1;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(48,-29);c.lineTo(66,-29+i*5);c.stroke();}}
if(beaver){c.fillStyle='#ddbb79';c.fillRect(51,-32,4,7);}
if(horse||boar){c.fillStyle='#345e58';c.fillRect(-18,horse?-77:-52,33,12);c.fillStyle='#67452d';c.fillRect(-14,horse?-83:-58,27,9);c.strokeStyle='#c2b088';c.lineWidth=3;c.strokeRect(2,horse?-65:-41,8,18);}
c.restore();return true;}
function svg(kind){const horse=kind==='horse';return `<svg viewBox="0 0 220 140" aria-hidden="true"><ellipse cx="106" cy="124" rx="85" ry="8" fill="#23372822"/><g fill="${horse?'#9b6240':'#514638'}" stroke="#342d25" stroke-width="3"><path d="M59 85L55 120H68L76 85M131 85L137 120H150L145 81"/><ellipse cx="106" cy="74" rx="62" ry="29"/><path d="M143 81L150 ${horse?27:51}L175 ${horse?27:47}L180 61L200 64L199 81L174 82Z"/><path d="M154 ${horse?28:51}L157 ${horse?10:34}L168 ${horse?27:49}"/><circle cx="177" cy="62" r="3" fill="#18241e"/></g><path d="M78 49H132V68H78Z" fill="#375f57"/><path d="M83 47Q102 36 127 48L128 56H83Z" fill="#63432d"/><path d="M112 64V97H123V78" fill="none" stroke="#bca779" stroke-width="4"/></svg>`;}
function drawMap(c,s,viewX,viewZ,size){const H=root.RevierHomestead,h=H.state(s),b=H.footprint(s);if(h.stable.x===null)return;c.save();const x=(b.x-viewX)*size,z=(b.z-viewZ)*size;c.fillStyle='#b8a77a';c.fillRect(x,z+2*size,b.w*size,b.d*size);c.strokeStyle='#746044';c.lineWidth=Math.max(2,size*.035);c.strokeRect(x,z+2*size,b.w*size,b.d*size);c.fillStyle='#86603f';c.fillRect(x,z,4*size,2*size);c.fillStyle='#395846';c.beginPath();c.moveTo(x-.15*size,z+.3*size);c.lineTo(x+2*size,z-.5*size);c.lineTo(x+4.15*size,z+.3*size);c.lineTo(x+4.15*size,z+size);c.lineTo(x-.15*size,z+size);c.fill();c.fillStyle='#322e25';c.fillRect(x+1.5*size,z+size,size,size);c.font='bold '+Math.max(10,size*.18)+'px system-ui';c.fillStyle='#fff0c8';c.textAlign='center';c.fillText('Reitstall',x+2*size,z+.7*size);for(const m of h.mounts)drawAnimal(c,m.type,(m.x-viewX)*size,(m.z-viewZ)*size,size*.85,m.yaw>0);c.restore();}
function tripod(cooking=false){
 const apex={x:0,y:1.25,z:0},parts=[];
 const pole=(from,to,role,color,width)=>{const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,length=Math.hypot(dx,dy,dz);return {shape:'branch',role,from,to,color,x:(from.x+to.x)/2,y:(from.y+to.y)/2,z:(from.z+to.z)/2,w:width,h:length,d:width,rx:Math.atan2(dz,dy),rz:-Math.asin(dx/length)};};
 for(let i=0;i<3;i++){const angle=i*Math.PI*2/3;parts.push(pole({x:Math.sin(angle)*.55,y:.02,z:Math.cos(angle)*.55},apex,'leg',0x493d31,.055));}
 parts.push({shape:'round',role:'joint',color:0x796f58,x:0,y:1.24,z:0,w:.11,h:.075,d:.11});
 parts.push(pole({x:0,y:.48,z:0},apex,'hanger',0xa99f8b,.018));
 if(cooking)parts.push({shape:'round',role:'fish',color:0xb8a66a,x:0,y:.43,z:0,w:.33,h:.12,d:.095},{shape:'cone',role:'tail',color:0x9b7c42,x:.2,y:.43,z:0,w:.13,h:.13,d:.045,rz:Math.PI/2});
 return {parts,apex};
}
root.RevierHomesteadArt={form,tripod,drawAnimal,svg,drawMap};
})(typeof window==='undefined'?globalThis:window);
