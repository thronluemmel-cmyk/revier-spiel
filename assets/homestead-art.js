/* Rounded, articulated animals; silhouettes distinguish tails and proportions. */
(root=>{'use strict';
function form(kind){const horse=kind==='horse',boar=kind==='boar',bear=kind==='bear',otter=kind==='fischotter',beaver=kind==='biber',parts=[],legs=[],coat=horse?0x9b6240:boar?0x494237:bear?0x7d5034:otter?0x695343:0x735139;
const add=(x,y,z,w,h,d,color=coat,shape='round',extra={})=>parts.push({x,y,z,w,h,d,color,shape,...extra});
const height=horse?.9:boar?.48:bear?.76:.23,length=horse?1.15:otter?.9:boar?1.06:bear?1.18:.66;
add(0,height,0,horse?.48:boar?.48:bear?.8:otter?.25:.48,horse?.6:boar?.48:bear?.72:.27,length);
if(horse){add(0,1.22,-.48,.3,.85,.35,coat,'round',{rx:-.3});add(0,1.62,-.69,.27,.32,.54);add(0,1.5,-.88,.25,.23,.26,0x76513e);add(0,1.4,-.37,.11,.73,.11,0x382e28,'box',{rx:-.3});add(0,.82,.67,.16,.75,.14,0x372b24,'round',{rx:.3});}
else if(boar){add(0,.51,-.55,.37,.38,.48);add(0,.42,-.85,.25,.19,.43,0x75634e);add(0,.43,-1.06,.25,.17,.065,0x3c342e);for(const side of [-1,1]){add(side*.065,.45,-1.1,.035,.025,.018,0x171b18);add(side*.18,.73,-.48,.16,.23,.09,coat,'cone',{rz:side*.25});add(side*.20,.48,-.88,.055,.22,.055,0xeee0b7,'cone',{rx:-.5});}for(let i=0;i<8;i++)add(0,.76,-.38+i*.11,.035,.14,.045,0x282823,'cone');add(0,.47,.59,.07,.07,.29,coat,'round',{rx:.4});}
else if(bear){add(0,.84,-.63,.58,.52,.52);add(0,.69,-.91,.37,.22,.33,0xb18a61);add(0,.73,-1.07,.2,.11,.08,0x292620);for(const side of [-1,1]){add(side*.22,1.08,-.59,.18,.2,.12,coat);add(side*.22,1.09,-.65,.105,.11,.035,0x4f3428);}add(0,.68,.65,.16,.16,.14);}
else{const headZ=-length*.55;add(0,height+.04,headZ,otter?.26:.34,.25,.32);add(0,height-.01,headZ-.18,otter?.2:.28,.14,.2,otter?0xc0ad8e:boar?0x847361:0xb29b78);add(0,height+.03,headZ-.27,.09,.07,.045,0x252825);}
const eyeY=horse?1.67:height+.095,eyeZ=horse?-.78:boar?-.68:bear?-.82:-length*.55-.11;
for(const side of [-1,1]){add(side*(horse?.115:boar?.17:bear?.23:.105),eyeY,eyeZ,.037,.04,.04,0x171e1c);if(!boar&&!bear)add(side*(horse?.09:.11),horse?1.82:height+.14,horse?-.55:-length*.55+.02,horse?.08:.09,horse?.24:.09,.075,coat);}
if(otter){for(let i=0;i<5;i++)add(0,.15-i*.012,.47+i*.12,.16-i*.027,.14-i*.023,.25,coat,'round',{rx:.04});add(0,.23,-.33,.16,.1,.25,0xc0ad8e);for(const side of [-1,1])for(let i=0;i<3;i++)add(side*.17,height+.01+(i-1)*.02,-length*.55-.22,.2,.008,.008,0xdacdb1,'box',{rz:side*(i-1)*.2});}
if(beaver){add(0,.07,.66,.34,.055,.55,0x423e34,'round',{rx:.07});for(let i=0;i<5;i++)add(0,.101,.48+i*.075,.28,.006,.012,0x6a6251,'box');for(const side of [-1,1])add(side*.025,.17,-.55,.035,.075,.025,0xd6ac60,'box');}
for(const x of [-1,1])for(const z of [-1,1]){const y=height-.08,w=horse?.09:bear?.17:boar?.11:otter?.065:.095,leg={x:x*(horse?.17:boar?.18:bear?.29:otter?.11:.18),y:height-.08,z:z*length*.32,parts:[{shape:'round',color:coat,x:0,y:-y/2,z:0,w,h:y,d:w*1.3},{shape:'round',color:0x372f28,x:0,y:-y,z:-.015,w:w*1.25,h:.065,d:w*1.7}]};legs.push(leg);}
if(horse||boar||bear){add(0,height+.25,0,horse?.48:.54,.09,.43,0x355d57,'box');add(0,height+.32,0,.37,.09,.3,0x553b2b,'round');add(0,height+.38,.15,.4,.14,.08,0x684934);for(const side of [-1,1]){add(side*.25,height+.03,0,.025,.4,.025,0xb6a37a,'branch');add(side*.25,height-.17,0,.1,.035,.13,0x9a9e91,'box');}}
return {parts,legs};}
function drawAnimal(c,kind,x,y,size,flip=false,phase=0){const otter=kind==='fischotter',beaver=kind==='biber',horse=kind==='horse',boar=kind==='boar',bear=kind==='bear';c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.scale(size/120,size/120);c.lineJoin='round';c.lineCap='round';const coat=horse?'#9b6240':boar?'#494237':bear?'#7d5034':otter?'#695343':'#735139';c.strokeStyle='#352e27';c.lineWidth=2;const ellipse=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.stroke();};
ellipse(0,-12,45,7,'#23372830');
if(beaver){ellipse(-40,-20,28,10,'#4b4539');c.strokeStyle='#81715a';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-64+i*9,-28);c.lineTo(-54+i*9,-12);c.stroke();}}
if(otter){c.strokeStyle=coat;c.lineWidth=11;c.beginPath();c.moveTo(-30,-28);c.bezierCurveTo(-55,-26,-68,-16,-84,-21);c.stroke();}
for(const xx of [-24,21]){c.strokeStyle=coat;c.lineWidth=horse?8:9;c.beginPath();c.moveTo(xx,horse?-47:-23);c.lineTo(xx+Math.sin(phase+xx)*4,-7);c.stroke();}
ellipse(-3,horse?-55:-30,otter?42:36,otter?12:horse?24:22,coat);
if(horse){ellipse(29,-80,10,31,coat);ellipse(38,-108,20,11,coat);c.strokeStyle='#332923';c.lineWidth=8;c.beginPath();c.moveTo(-35,-60);c.lineTo(-48,-24);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(30,-105);c.lineTo(24,-69);c.stroke();c.fillStyle=coat;c.beginPath();c.moveTo(28,-116);c.lineTo(28,-133);c.lineTo(36,-116);c.fill();}
else if(boar){ellipse(30,-43,22,17,coat);ellipse(52,-37,22,9,'#75634e');ellipse(72,-37,5,8,'#3c342e');c.fillStyle=coat;for(const x of [22,37]){c.beginPath();c.moveTo(x-7,-50);c.lineTo(x-4,-75);c.lineTo(x+7,-53);c.fill();}c.strokeStyle='#eeddac';c.lineWidth=4;c.beginPath();c.moveTo(59,-31);c.quadraticCurveTo(69,-26,68,-44);c.stroke();c.strokeStyle='#282823';c.lineWidth=2;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-29+i*6,-48);c.lineTo(-34+i*6,-58);c.stroke();}}
else if(bear){ellipse(29,-55,25,24,coat);ellipse(48,-45,16,11,'#b18a61');ellipse(18,-77,8,8,coat);ellipse(40,-75,8,8,coat);ellipse(61,-47,5,4,'#292620');}
else{ellipse(35,otter?-32:-41,otter?18:20,otter?11:16,coat);ellipse(49,otter?-29:-36,10,7,otter?'#c3af8f':'#a48c6a');ellipse(31,otter?-43:-57,5,5,coat);}
ellipse(horse?46:42,horse?-110:otter?-36:-45,2,2,'#19221c');ellipse(horse?57:57,horse?-106:otter?-29:-36,3,2,'#252621');
if(otter){c.strokeStyle='#ddc9a8';c.lineWidth=1;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(48,-29);c.lineTo(66,-29+i*5);c.stroke();}}
if(beaver){c.fillStyle='#ddbb79';c.fillRect(51,-32,4,7);}
if(horse||boar||bear){c.fillStyle='#345e58';c.fillRect(-18,horse?-77:-52,33,12);c.fillStyle='#67452d';c.fillRect(-14,horse?-83:-58,27,9);c.strokeStyle='#c2b088';c.lineWidth=3;c.strokeRect(2,horse?-65:-41,8,18);}
c.restore();return true;}
function svg(kind){
 const horse=kind==='horse',boar=kind==='boar',bear=kind==='bear',coat=horse?'#9b6240':boar?'#494237':'#7d5034';
 const head=horse?'<path d="M139 82L143 32L158 21L174 33L181 57L199 64L198 78L176 80L164 58L160 91Z"/><path d="M148 29L146 7L157 23M162 26L169 9L173 34"/>':boar?'<path d="M135 61Q151 43 169 56L188 68L208 72L209 86L184 88L162 79L144 94Z"/><path d="M151 58L143 31L162 51M169 59L172 35L181 65"/><path d="M42 54L50 40L55 52L63 38L69 51L78 36L83 52" fill="#292922"/><path d="M185 85Q201 95 201 75" fill="none" stroke="#eedbb2" stroke-width="5"/><ellipse cx="207" cy="79" rx="3" ry="6" fill="#272722"/>':'<circle cx="164" cy="60" r="29"/><circle cx="145" cy="36" r="10"/><circle cx="177" cy="34" r="10"/><ellipse cx="186" cy="73" rx="20" ry="13" fill="#b18a61"/><ellipse cx="202" cy="71" rx="6" ry="5" fill="#292620"/>';
 return `<svg viewBox="0 0 220 140" class="mount-portrait" role="img" aria-label="${root.RevierHomestead.names[kind]} mit Sattel"><ellipse cx="106" cy="125" rx="88" ry="8" fill="#23372822"/><g fill="${coat}" stroke="#342d25" stroke-width="2.5" stroke-linejoin="round"><path d="M53 82L49 120H64L74 87M125 85L130 120H147L142 81"/><ellipse cx="100" cy="77" rx="61" ry="${bear?35:27}"/>${head}<circle cx="${horse?175:boar?174:180}" cy="${horse?50:boar?65:57}" r="3" fill="#151b16"/></g><path d="M77 49H132V71H77Z" fill="#375f57"/><path d="M82 46Q105 37 128 47L130 57H82Z" fill="#63432d"/><path d="M112 67V99H124V79" fill="none" stroke="#bca779" stroke-width="4"/></svg>`;
}
function stableParts(b){const parts=[],add=(x,y,z,w,h,d,color,extra={})=>parts.push({shape:'box',x,y,z,w,h,d,color,...extra});
 add(b.w/2,.01,2+b.d/2,b.w,.025,b.d,0xb9a777);add(2,.8,.08,4,1.6,.16,0xd3bc8d);
 for(const x of [.08,3.92])add(x,.8,1,.16,1.6,2,0xd3bc8d);
 for(const x of [.65,3.35]){add(x,.8,1.95,1.3,1.6,.13,0xcdb182);add(x,.65,2.035,1.1,1.1,.035,0x735136);add(x,.65,2.065,.045,1.4,.035,0xd8bd83,{rz:x<2?-.7:.7});}
 for(const x of [0,1.3,2.7,4])add(x,.84,2.04,.10,1.7,.1,0x60432f);
 for(let x=.35;x<4;x+=.5)add(x,.78,.0,.035,1.4,.025,0x92724d);
 // High red barn roof, broad double doorway and a hayloft make the stable recognisable.
 for(const side of [-1,1])add(2+side*1.04,1.98,1,2.42,.12,2.5,side<0?0x8e4634:0xad5940,{rz:-side*.4});
 for(let i=0;i<8;i++){const y=1.61+i*.1,w=4*(1-i/8);for(const z of [.02,1.98])add(2,y,z,w,.105,.07,0xd3bc8d);}add(2,2.42,1,.16,.12,2.55,0x64352c);add(2,1.75,2.05,.75,.32,.06,0x60432f);
 add(2,1.76,2.09,.64,.04,.025,0xddc391);for(const x of [.4,3.6])add(x,.11,2.35,.45,.2,.35,0xc1aa55);
 const fence=root.RevierHomestead.fences(b);
 for(const [x,z,xx,zz]of fence.segments){const len=Math.hypot(xx-x,zz-z);if(!len)continue;for(let i=0;i<=Math.ceil(len);i++){const t=i/Math.ceil(len);add(x+(xx-x)*t,.48,z+(zz-z)*t,.09,.96,.09,0x69503a);}for(const y of [.35,.76])add((x+xx)/2,y,(z+zz)/2,Math.abs(xx-x)||.075,.075,Math.abs(zz-z)||.075,0xb99c6b);}
 return parts;
}
const stablePaths=[['M17 77L112 77L112 125L17 125Z','#bdad7d'],['M21 37H103V78H21Z','#d4bb8e'],['M16 39L62 13L108 39L104 48L62 26L20 48Z','#a44f39'],['M50 50H74V78H50Z','#302d26'],['M26 51H44V75H26ZM80 51H98V75H80Z','#785238'],['M26 51L44 75M44 51L26 75M80 51L98 75M98 51L80 75','none'],['M62 30V42M56 36H68','none'],['M17 78V125H53M74 125H112V78M53 125V103','none']];
function stableSVG(){return `<svg viewBox="0 0 128 140" class="stable-portrait" role="img" aria-label="Reitstall mit rotem Scheunendach, Koppel und offenem Tor">${stablePaths.map(([d,f])=>`<path d="${d}" fill="${f}" stroke="#69503a" stroke-width="3" stroke-linejoin="round"/>`).join('')}<path d="M18 98H111M18 115H53M74 115H111" fill="none" stroke="#b99c6b" stroke-width="4"/><path d="M53 125V103" stroke="#b99c6b" stroke-width="4"/></svg>`;}
let barnPaths;
function drawMap(c,s,viewX,viewZ,size){const H=root.RevierHomestead,h=H.state(s),b=H.footprint(s);if(h.stable.x===null)return;c.save();const x=(b.x-viewX)*size,z=(b.z-viewZ)*size;c.fillStyle='#bdad7d';c.fillRect(x,z+2*size,b.w*size,b.d*size);c.strokeStyle='#795b3b';c.lineWidth=Math.max(2,size*.055);for(const [ax,az,bx,bz]of H.fences(b).segments){c.beginPath();c.moveTo(x+ax*size,z+az*size);c.lineTo(x+bx*size,z+bz*size);c.stroke();const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length);for(let i=0;i<=n&&n>0;i++){const t=i/n;c.fillStyle='#69503a';c.fillRect(x+(ax+(bx-ax)*t-.055)*size,z+(az+(bz-az)*t-.055)*size,.11*size,.11*size);}}c.save();c.translate(x,z);c.scale(4*size/82,2*size/65);c.translate(-21,-13);if(!barnPaths)barnPaths=stablePaths.slice(1,7).map(([d])=>new Path2D(d));stablePaths.slice(1,7).forEach(([,fill],i)=>{if(fill!=='none'){c.fillStyle=fill;c.fill(barnPaths[i]);}c.strokeStyle='#69503a';c.lineWidth=2;c.stroke(barnPaths[i]);});c.restore();for(const m of h.mounts)drawAnimal(c,m.type,(m.x-viewX)*size,(m.z-viewZ)*size,size*.85,m.yaw>0);c.restore();}
function tripod(cooking=false){
 const apex={x:0,y:1.25,z:0},parts=[];
 const pole=(from,to,role,color,width)=>{const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,length=Math.hypot(dx,dy,dz);return {shape:'branch',role,from,to,color,x:(from.x+to.x)/2,y:(from.y+to.y)/2,z:(from.z+to.z)/2,w:width,h:length,d:width,rx:Math.atan2(dz,dy),rz:-Math.asin(dx/length)};};
 for(let i=0;i<3;i++){const angle=i*Math.PI*2/3;parts.push(pole({x:Math.sin(angle)*.55,y:.02,z:Math.cos(angle)*.55},apex,'leg',0x493d31,.055));}
 parts.push({shape:'round',role:'joint',color:0x796f58,x:0,y:1.24,z:0,w:.11,h:.075,d:.11});
 parts.push(pole({x:0,y:.48,z:0},apex,'hanger',0xa99f8b,.018));
 if(cooking)parts.push({shape:'round',role:'fish',color:0xb8a66a,x:0,y:.43,z:0,w:.33,h:.12,d:.095},{shape:'cone',role:'tail',color:0x9b7c42,x:.2,y:.43,z:0,w:.13,h:.13,d:.045,rz:Math.PI/2});
 return {parts,apex};
}
function tripodSVG(){const f=tripod(true),project=p=>[110+p.x*100+p.z*28,125-p.y*82+p.z*14],line=p=>{const a=project(p.from),b=project(p.to);return `<path data-tripod-part="${p.role}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${p.role==='hanger'?'#9b9686':'#65503a'}" stroke-width="${p.role==='hanger'?2:5}"/>`;};return `<svg viewBox="0 0 220 145" class="tripod-portrait" role="img" aria-label="Dreibein mit drei Bodenfüßen, gemeinsamer Spitze und hängendem Fisch"><ellipse cx="110" cy="128" rx="65" ry="10" fill="#27392b22"/><g fill="#9a9e8d" stroke="#5d6655" stroke-width="2"><ellipse cx="83" cy="125" rx="13" ry="7"/><ellipse cx="110" cy="132" rx="13" ry="7"/><ellipse cx="137" cy="125" rx="13" ry="7"/></g><path d="M89 119L132 112M91 111L133 123" stroke="#845b36" stroke-width="7"/><path d="M96 119Q89 102 108 90Q105 106 118 101Q130 113 122 121Z" fill="#efa14a"/><g fill="none" stroke-linecap="round">${f.parts.filter(p=>p.from).map(line).join('')}</g><ellipse cx="110" cy="22" rx="6" ry="4" fill="#8e805e"/><path d="M96 88Q108 78 123 88Q110 98 96 88L87 81V95Z" fill="#c6b270" stroke="#786844" stroke-width="2"/><circle cx="118" cy="87" r="1.5" fill="#29332a"/></svg>`;}
root.RevierHomesteadArt={form,tripod,tripodSVG,drawAnimal,svg,stableParts,stableSVG,drawMap};
})(typeof window==='undefined'?globalThis:window);
