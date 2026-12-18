(()=>{'use strict';
const N=212,S=30,KEY='revier-wildnis-v02',AREA=N*N,SCALE=N/300;
const EXTRA=[['rotwild','Rothirsch',4,['deciduous','meadow'],0,0],['damwild','Damhirsch',4,['deciduous','meadow'],1,0],['dachs','Dachs',4,['hedge','deciduous'],2,0],['waschbaer','Waschbär',3,['deciduous','wetland'],3,0],['eichhornchen','Eichhörnchen',7,['deciduous','conifer'],4,0],['biber','Biber',3,['water','wetland'],0,1],['fischotter','Fischotter',3,['water','wetland'],1,1],['stockente','Stockente',8,['water'],2,1],['fasan','Fasan',5,['field','meadow'],3,1],['graureiher','Graureiher',3,['water','wetland'],4,1]];
const armory=window.RevierArmory,forest=window.RevierForest,life=window.RevierSeasons,world=window.RevierWorld,study=window.RevierFieldStudy,eco=window.RevierEcology,trees=window.RevierTrees,visitors=window.RevierVisitors,hunt=window.RevierHunting;let selectedTrees={deciduous:'eiche',conifer:'fichte'};let hunting=false,aim=null;
const rewards=window.RevierRewards,starter=window.RevierStarter,STARTER_BACKUP='revier-before-starter-v1';
const cabin=window.RevierCabin,adventure=window.RevierAdventure;
const profiles=window.RevierProfiles,TRANSFER_BACKUP='revier-before-transfer-v1';
const EXTRA_BY_ID=Object.fromEntries(EXTRA.map(a=>[a[0],a]));
const TYPES=[['meadow','🌾','Wiese','#a9c878'],['clearing','🌿','Waldlichtung','#869764'],['deciduous','🌳','Laubwald','#4b9158'],['conifer','🌲','Nadelwald','#326e4b'],['water','💧','Wasser','#4c9dca'],['field','🌱','Acker','#d2b46b'],['mountain','⛰️','Berg','#92938b'],['hedge','🌿','Hecke','#69965a'],['wetland','🪷','Feuchtgebiet','#76a895'],['path','🟫','Waldweg','#b59b72'],['deadwood','🪵','Totholz','#907a58'],['flowers','🌼','Blumenwiese','#b1cb76']];
const byId=Object.fromEntries(TYPES.map(t=>[t[0],t]));const $=id=>document.getElementById(id);let tool='deciduous',state,painting=false,migrationRemoved=0,balanceAdjusted=false;const zoom=4;let viewX=71,viewY=85,pan=false,panStart=null,dirty=false,inspect=false;let learning=true;try{learning=localStorage.getItem('revier-learning-v04')!=='off'}catch{}
function fresh(){return {version:5,populationBalance:eco.balanceVersion,populationPercent:10,walkers:[],cabin:null,month:0,day:1,tiles:Array(AREA).fill('meadow'),trees:Array(AREA).fill(null),animals:[],nextAnimalId:1,harvest:eco.empty(),growthCredit:eco.empty(),birthCredit:eco.empty(),lossCredit:eco.empty(),populations:eco.empty(),event:null,nextEventMonth:6}}
function migrate(s){
 if(s&&s.version===1&&Array.isArray(s.tiles)&&[AREA,90000].includes(s.tiles.length)&&s.tiles.every(t=>!!byId[t])&&Number.isFinite(s.deer)&&s.deer>=0&&s.deer<=100000&&Number.isFinite(s.hares)&&s.hares>=0&&s.hares<=100000){
 const old=s.tiles;const tiles=old.length===AREA?old:Array.from({length:AREA},(_,i)=>old[Math.floor(Math.floor(i/N)/SCALE)*300+Math.floor((i%N)/SCALE)]);
 s={version:2,month:s.month,tiles,populations:{...eco.empty(),deer:Math.min(100,Math.round(s.deer)),hare:Math.min(100,Math.round(s.hares))},event:null,nextEventMonth:s.month+6};
 }if(s&&s.version===2&&Array.isArray(s.tiles)){s={...s,version:3,trees:s.tiles.map(t=>t==='deciduous'?'eiche':t==='conifer'?'fichte':null),animals:[],nextAnimalId:1,harvest:eco.empty(),growthCredit:eco.empty()};}if(s&&s.version===3){s={...s,version:4,birthCredit:eco.empty(),lossCredit:eco.empty(),growthCredit:eco.empty()};if(valid(s)){migrationRemoved=eco.normalizeLegacy(s);}}if(s&&s.version===4&&valid(s)){s={...s,version:5,populationPercent:10,walkers:[]};s.animals.forEach(a=>hunt.assign(a,s.month));}if(s&&s.version===5&&valid(s))eco.rebalance(s);return s;
}
function valid(s){return window.RevierHuntingClock.validCalendar(s)&&eco.valid(s)&&rewards.valid(s)&&cabin.valid(s)&&adventure.valid(s)&&Number.isInteger(s.month)&&s.month>=0&&s.month<=100000&&Array.isArray(s.tiles)&&s.tiles.length===AREA&&s.tiles.every(t=>!!byId[t])&&[4,5].includes(s.version)&&Array.isArray(s.trees)&&s.trees.length===AREA&&s.trees.every((id,i)=>['deciduous','conifer'].includes(s.tiles[i])?trees.byId[id]?.type===s.tiles[i]:id===null)&&s.harvest&&eco.species.every(a=>Number.isSafeInteger(s.harvest[a.kind])&&s.harvest[a.kind]>=0)&&s.growthCredit&&eco.species.every(a=>Number.isFinite(s.growthCredit[a.kind])&&s.growthCredit[a.kind]>=0&&s.growthCredit[a.kind]<1)&&['birthCredit','lossCredit'].every(key=>s[key]&&eco.species.every(a=>Number.isFinite(s[key][a.kind])&&s[key][a.kind]>=0&&s[key][a.kind]<1))&&Number.isSafeInteger(s.nextAnimalId)&&s.nextAnimalId>0&&Array.isArray(s.animals)&&s.animals.length<=28000&&new Set(s.animals.map(a=>a.id)).size===s.animals.length&&s.animals.every(a=>Number.isSafeInteger(a.id)&&a.id>0&&a.id<s.nextAnimalId&&eco.byKind[a.kind]&&Number.isFinite(a.x)&&a.x>=.5&&a.x<N&&Number.isFinite(a.y)&&a.y>=.5&&a.y<N&&Number.isFinite(a.phase)&&(!a.flee||['x','y','dx','dy','left','top','right','bottom'].every(k=>Number.isFinite(a.flee[k])&&Math.abs(a.flee[k])<1000)))&&(s.version===4||(Number.isInteger(s.populationPercent)&&s.populationPercent>=10&&s.populationPercent<=100&&visitors.valid(s)&&s.animals.every(a=>hunt.valid(a,s.month))))}
let storageBlocked=false,startupLoaded=false,storageError='',family=null,saveSource={key:KEY,bytes:null};
function readSaveSource(){
 const familyBytes=localStorage.getItem(profiles.KEY);
 return familyBytes===null?{key:KEY,bytes:localStorage.getItem(KEY)}:{key:profiles.KEY,bytes:familyBytes};
}
function readWorld(raw){
 const next=migrate(raw);
 if(!valid(next))throw Error('Ungültiger Spielstand.');
 return next;
}
function readSavedWorld(source){
 const data=JSON.parse(source.bytes),group=source.key===profiles.KEY?profiles.parse(data):null;
 const profile=group?.profiles[group.active],raw=profile?profiles.unpack(profile.state):data;
 const needsBalance=raw?.populationBalance!==eco.balanceVersion;
 return {group,state:readWorld(raw),view:profile?.view,needsBalance};
}
function activeProfile(){return family?.profiles[family.active];}
try{
 saveSource=readSaveSource();
 if(saveSource.bytes===null)state=fresh();
 else{
  const saved=readSavedWorld(saveSource);
  state=saved.state;family=saved.group;startupLoaded=true;balanceAdjusted=saved.needsBalance;
  if(saved.view)[viewX,viewY]=saved.view;
 }
}catch{
 state=fresh();storageBlocked=true;
 storageError='Der vorhandene Spielstand konnte nicht geladen werden. Er bleibt geschützt. Bitte exportiere die gespeicherten Rohdaten oder importiere eine Sicherung.';
}

world.ensure(state);forest.ensure(state);armory.ensure(state);adventure.ensure(state);const canvas=$('map'),ctx=canvas.getContext('2d');const V=canvas.width;let decorations=[];function hash(i){let x=Math.sin(i*94.12+5.1)*47453.5;return x-Math.floor(x)}
let animationTime=0,framePending=false;const locomotion=new Map();
function colorFor(type,season){const colors={clearing:['#9fae78','#869764','#a2966e','#c3c6b0'],meadow:['#b2c982','#8fb86d','#bdab72','#c8c6b9'],flowers:['#a9ca80','#8fbf70','#bfae76','#c9c7b7'],deciduous:['#7e9363','#617647','#92774b','#b9b6aa'],conifer:['#677d55','#4d6346','#5c6847','#667b70'],water:['#65b5c8','#438db5','#528fae','#8caeb9'],field:['#b9b47d','#c6ac65','#aa8d57','#c1bcb0'],mountain:['#979e94','#919a91','#99938b','#b8b8b5'],hedge:['#6e9c5e','#4b8951','#8d7847','#a4aaa0'],wetland:['#8b8b59','#747d4d','#8c7955','#a4a18a'],path:['#b8a27b','#b49a6e','#a68e6b','#927c62'],deadwood:['#8e9b72','#7e966b','#a58c69','#b5b2a5']};return (colors[type]||colors.meadow)[season]}
function disk(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function tree(px,py,size,type,i,season){let x=px+size*.52,y=py+size*.62,r=size*.35;ctx.fillStyle='rgba(21,39,22,.19)';ctx.beginPath();ctx.ellipse(x+r*.25,y+r*.4,r*.82,r*.42,-.2,0,7);ctx.fill();ctx.fillStyle='#68523b';ctx.fillRect(x-r*.12,y-r*.05,r*.24,r*.62);if(type==='conifer'){for(let k=0;k<3;k++){let yy=y-r*.95+k*r*.35,rr=r*(.53+k*.22);ctx.fillStyle=['#234d3b','#2b6749','#3b7950'][k];ctx.beginPath();ctx.moveTo(x,yy-r*.8);ctx.lineTo(x-rr,yy+r*.65);ctx.lineTo(x+rr,yy+r*.65);ctx.fill()}if(season===3){ctx.strokeStyle='#dce6e4';ctx.lineWidth=Math.max(1,size*.045);ctx.beginPath();ctx.moveTo(x,y-r*1.15);ctx.lineTo(x-r*.48,y-r*.2);ctx.moveTo(x,y-r*.95);ctx.lineTo(x+r*.4,y+r*.06);ctx.stroke()}}else{let leaves=season===2?['#b87837','#d39a4b','#8e7337']:season===3?['#aeb7ad','#d1d4cc','#9fa9a1']:season===0?['#6da85c','#8fc375','#508c4d']:['#387a40','#50994a','#2c673b'];for(let k=0;k<5;k++){let angle=k*Math.PI*2/5;disk(x+Math.cos(angle)*r*.48,y-r*.62+Math.sin(angle)*r*.4,r*.48,leaves[k%3])}disk(x,y-r*.65,r*.6,leaves[1])}}
function animalSprite(x,y,r,kind){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,r*.55,r*.9,r*.24,0,0,7);ctx.fill();let body=kind==='deer'?'#a87348':kind==='hare'?'#937658':kind==='fox'?'#c77b3c':'#544d42';ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,0,r*.75,r*.42,-.2,0,7);ctx.fill();disk(r*.58,-r*.24,r*.3,body);if(kind==='deer'){ctx.strokeStyle='#644d35';ctx.lineWidth=Math.max(1,r*.09);for(let a of [-.5,.3]){ctx.beginPath();ctx.moveTo(a*r,r*.22);ctx.lineTo((a-.12)*r,r*.85);ctx.stroke()}ctx.beginPath();ctx.moveTo(r*.65,-r*.43);ctx.lineTo(r*.52,-r*.95);ctx.moveTo(r*.65,-r*.43);ctx.lineTo(r*.9,-r*.86);ctx.stroke()}else if(kind==='hare'){ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(r*.46,-r*.75,r*.13,r*.45,-.2,0,7);ctx.ellipse(r*.7,-r*.76,r*.13,r*.45,.1,0,7);ctx.fill()}else if(kind==='fox'){ctx.fillStyle='#e5d8b6';ctx.beginPath();ctx.moveTo(r*.75,-r*.15);ctx.lineTo(r*1.18,-r*.05);ctx.lineTo(r*.7,r*.08);ctx.fill();ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-r*.55,-r*.1);ctx.lineTo(-r*1.35,-r*.42);ctx.lineTo(-r*.9,r*.3);ctx.fill()}else{disk(r*.8,-r*.18,r*.17,'#756c5a')}ctx.restore()}
// Version 0.6: deterministic hand-painted terrain detailing (no external assets).
function terrainDetail(type,px,py,size,i,season){
 if(size<9)return;
 const rnd=n=>hash(i*13+n*977), winter=season===3;
 ctx.save();ctx.beginPath();ctx.rect(px,py,size+.3,size+.3);ctx.clip();
 if(type==='water'){
  let g=ctx.createLinearGradient(px,py,px+size,py+size);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(.55,'rgba(0,50,86,.08)');g.addColorStop(1,'rgba(255,255,255,.04)');ctx.fillStyle=g;ctx.fillRect(px,py,size,size);
  ctx.strokeStyle='rgba(226,250,250,.3)';ctx.lineWidth=Math.max(.6,size*.022);
  for(let n=0;n<3;n++){let xx=px+size*rnd(n+2), yy=py+size*rnd(n+8);ctx.beginPath();ctx.moveTo(xx-size*.11,yy);ctx.quadraticCurveTo(xx,yy-size*.05,xx+size*.17,yy);ctx.stroke()}
 }else if(type==='path'){
  for(let n=0;n<9;n++){ctx.fillStyle=n%3===0?'rgba(86,65,43,.23)':'rgba(246,218,167,.34)';let x=px+size*rnd(n+3),y=py+size*rnd(n+15);ctx.beginPath();ctx.ellipse(x,y,size*(.018+rnd(n+21)*.025),size*.018,0,0,7);ctx.fill()}
 }else if(type==='mountain'){
  ctx.strokeStyle='rgba(255,255,255,.19)';ctx.lineWidth=Math.max(.7,size*.03);ctx.beginPath();ctx.moveTo(px+size*.16,py+size*.82);ctx.lineTo(px+size*.56,py+size*.19);ctx.stroke();
 }else{
  let count=size<18?3:size<40?8:16;
  for(let n=0;n<count;n++){
   let x=px+size*rnd(n+1),y=py+size*rnd(n+45),v=rnd(n+89);
   if(type==='field'){
    ctx.strokeStyle=winter?'rgba(247,247,238,.27)':'rgba(77,86,39,.34)';ctx.lineWidth=Math.max(.5,size*.018);ctx.beginPath();ctx.moveTo(x,y+size*.065);ctx.lineTo(x+size*.018,y-size*.06);ctx.stroke();
   }else if(type==='flowers'||type==='meadow'||type==='wetland'){
    ctx.strokeStyle=winter?'rgba(255,255,255,.55)':'rgba(31,95,39,.4)';ctx.lineWidth=Math.max(.6,size*.015);ctx.beginPath();ctx.moveTo(x,y+size*.045);ctx.lineTo(x+size*(v-.5)*.07,y-size*.08);ctx.stroke();
    if(type==='flowers'&&!winter&&n%3===0){ctx.fillStyle=['#f5df78','#f9f3e7','#dc93a8','#f4c2e0'][n%4];ctx.beginPath();ctx.arc(x,y-size*.075,Math.max(.8,size*.037),0,7);ctx.fill()}
   }else if(type==='deciduous'||type==='conifer'||type==='hedge'||type==='deadwood'){
    ctx.fillStyle=winter?'rgba(239,243,231,.18)':n%3?'rgba(15,58,25,.16)':'rgba(230,213,141,.19)';ctx.beginPath();ctx.ellipse(x,y,size*.045,size*.018,v*6,0,7);ctx.fill();
   }
  }
 }
 if(winter&&type!=='water'&&type!=='path'&&type!=='conifer'&&size>16){ctx.fillStyle='rgba(243,247,246,.15)';ctx.fillRect(px,py,size,size)}
 ctx.restore();
}
// Damp earth and sedges: wetland stays distinct from open blue water.
function wetlandFloor(px,py,size,i,season){ctx.save();ctx.beginPath();ctx.rect(px,py,size+.5,size+.5);ctx.clip();const winter=season===3;for(let n=0;n<8;n++){const x=px+hash(i+n*37)*size,y=py+hash(i+73+n*53)*size,r=size*(.07+hash(i+n*89)*.1);ctx.fillStyle=n%2?(winter?'#66674726':'#433c272e'):(winter?'#c1bba32c':'#a2a75f35');ctx.beginPath();ctx.ellipse(x,y,r,r*.4,hash(i+n)*2,0,Math.PI*2);ctx.fill();}for(let n=0;n<6;n++){const x=px+hash(i+211+n*41)*size,y=py+hash(i+351+n*61)*size;ctx.strokeStyle=winter?'#77764e':'#4f633b';ctx.lineWidth=Math.max(.7,size*.012);ctx.beginPath();ctx.moveTo(x-size*.025,y-size*.07);ctx.lineTo(x,y);ctx.lineTo(x+size*.035,y-size*.1);ctx.moveTo(x,y);ctx.lineTo(x+size*.005,y-size*.12);ctx.stroke();}ctx.restore();}
// 0.7: image artwork, layered scenery and a cached terrain pass.
const art={}; let groundCache=null,sceneCache=null,sceneKey='',groundKey='',actors=[],drawnActors=[],sceneryBands=[],woodActors=[];
for(const name of ['woodland','wildlife','wildlife-more','trees-a','trees-b','trees-c','young','deer-stages','mallard-female']){const im=new Image();art[name]=im;im.onload=()=>{groundKey='';draw()};im.src='assets/art/'+name+'.webp'}
function sprite(atlas,col,row,x,y,w,h,flip=false){
 const im=art[atlas];if(!im||!im.complete||!im.naturalWidth)return false;
 let xs=atlas==='woodland'?[0,392,735,1102,1448]:atlas==='wildlife-more'?[0,430,835,1175,1655,1984].map(x=>x*im.naturalWidth/1984):[0,768,1536];
 let ys=atlas==='woodland'?[0,418,710,1086]:atlas==='wildlife-more'?[0,445*im.naturalHeight/784,im.naturalHeight]:[0,512,1024];
 if(atlas.startsWith('trees-')){const cols=atlas==='trees-b'?4:3,rows=atlas==='trees-a'?3:2;xs=Array.from({length:cols+1},(_,i)=>i*im.naturalWidth/cols);ys=Array.from({length:rows+1},(_,i)=>i*im.naturalHeight/rows);}
 const sw=xs[col+1]-xs[col],sh=ys[row+1]-ys[row],scale=Math.min(w/sw,h/sh);
 const dw=sw*scale,dh=sh*scale;
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
 ctx.drawImage(im,xs[col],ys[row],sw,sh,-dw/2,-dh,dw,dh);ctx.restore();return true;
}
// Cache small, season-tinted tree sprites once instead of filtering a large atlas
// hundreds of times during every pan frame.
const treeSprites=new Map();
// Keep the central tree, not the detached fragments belonging to adjacent atlas cells.
// Runs once per cached species/season, not on every animation frame.
function cleanTreeSprite(tile){
 const c=tile.getContext('2d'),w=tile.width,h=tile.height,im=c.getImageData(0,0,w,h),p=im.data,labels=new Int32Array(w*h),queue=new Int32Array(w*h);let largest=0,best=0,label=0;
 for(let start=0;start<w*h;start++){
  if(labels[start]||p[start*4+3]<20)continue;label++;let head=0,tail=1;queue[0]=start;labels[start]=label;
  while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;const j=yy*w+xx;if(!labels[j]&&p[j*4+3]>=20){labels[j]=label;queue[tail++]=j;}}}
  if(tail>largest){largest=tail;best=label;}
 }
 if(!best)return;
 // A two-pixel fringe keeps antialiased leaves around the connected silhouette.
 const keep=new Uint8Array(w*h);for(let i=0;i<w*h;i++)if(labels[i]===best){const x=i%w,y=Math.floor(i/w);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<w&&yy<h)keep[yy*w+xx]=1;}}
 for(let i=0;i<w*h;i++)if(!keep[i])p[i*4+3]=0;c.putImageData(im,0,0);
}
function treeSprite(t,season,x,y,w,h,flip){
 const im=art[t.atlas];if(!im?.complete||!im.naturalWidth)return false;
 const key=t.id+':'+season;let tile=treeSprites.get(key);
 if(!tile){tile=document.createElement('canvas');tile.width=192;tile.height=192;const c=tile.getContext('2d'),cols=t.atlas==='trees-b'?4:3,rows=t.atlas==='trees-a'?3:2,sw=im.naturalWidth/cols,sh=im.naturalHeight/rows,scale=Math.min(192/sw,192/sh);if(season===0&&(t.type==='deciduous'||t.id==='lärche'))c.filter='saturate(.8) brightness(1.14)';if(season===2&&(t.type==='deciduous'||t.id==='lärche'))c.filter='sepia(.65) saturate(1.4)';if(season===3)c.filter='saturate(.35) brightness(1.15)';c.drawImage(im,t.col*sw,t.row*sh,sw,sh,(192-sw*scale)/2,192-sh*scale,sw*scale,sh*scale);c.filter='none';cleanTreeSprite(tile);if(season===3&&(t.type==='deciduous'||t.id==='lärche'))world.bareTree(c,t.id);c.globalCompositeOperation='source-atop';const light=c.createLinearGradient(0,0,192,192);light.addColorStop(0,'#fff3c52b');light.addColorStop(.4,'#ffffff00');light.addColorStop(1,'#102f375c');c.fillStyle=light;c.fillRect(0,0,192,192);c.globalCompositeOperation='source-over';treeSprites.set(key,tile);}
 const size=Math.min(w,h);ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(tile,-size/2,-size,size,size);ctx.restore();return true;
}
function queueDraw(){if(framePending)return;framePending=true;requestAnimationFrame(()=>{framePending=false;draw();});}

function draw(){
 const size=S*zoom,visible=V/size,season=[3,3,0,0,0,1,1,1,2,2,2,3][state.month%12];
 const sx=Math.max(0,Math.floor(viewX)-2),sy=Math.max(0,Math.floor(viewY)-5),ex=Math.min(N,Math.ceil(viewX+visible)+2),ey=Math.min(N,Math.ceil(viewY+visible)+5);
 const key=[viewX,viewY,zoom,season,life.weather(state).wet?'wet':'dry'].join(':');
 if(!groundCache){groundCache=document.createElement('canvas');groundCache.width=V;groundCache.height=V}
 const rebuild=groundKey!==key||dirty||sceneKey!==key;
 if(rebuild){
 ctx.clearRect(0,0,V,V);
 for(let y=sy;y<ey;y++)for(let x=sx;x<ex;x++){
 const i=y*N+x,type=state.tiles[i],px=(x-viewX)*size,py=(y-viewY)*size;
 ctx.fillStyle=colorFor(['hedge','flowers','deadwood','deciduous','conifer','mountain'].includes(type)?'meadow':type,season);ctx.fillRect(px,py,size+.7,size+.7);
 terrainDetail(type,px,py,size,i,season);window.RevierBridges.draw(ctx,state,x,y,px,py,size);if(type==='wetland')wetlandFloor(px,py,size,i,season);forest.floor(ctx,state,i,px,py,size,season);
 // Quiet irregular ground shading; no visible tile outlines.
 ctx.fillStyle='rgba(26,50,28,'+(hash(i)*.045)+')';ctx.fillRect(px,py,size+.3,size+.3);
 if(type==='water'){
 for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=N||ny>=N||window.RevierBridges.water(state,nx,ny))continue;
 ctx.fillStyle='rgba(208,211,155,.48)';ctx.fillRect(px+(dx===1?size*.87:0),py+(dy===1?size*.87:0),dx?size*.13:size,dy?size*.13:size)}
 }
 }
 const gc=groundCache.getContext('2d');gc.clearRect(0,0,V,V);gc.drawImage(canvas,0,0);groundKey=key;
 }
 ctx.clearRect(0,0,V,V);ctx.drawImage(groundCache,0,0);
 const objects=[];
 if(rebuild&&size>5)for(let y=sy;y<ey;y++)for(let x=sx;x<ex;x++){
 const i=y*N+x,type=state.tiles[i],h=hash(i);let cell=null,m=1;
 if(type==='deciduous'){cell=season===3?[3,0]:season===2?[2,0]:h>.72?[1,2]:[0,0];m=1.5}
 if(type==='conifer'){cell=season===3?[2,2]:[1,0];m=1.55}
 if(type==='hedge'){cell=[0,1];m=1.1}
 if(type==='deadwood'){cell=[1,1];m=forest.standing(state,i)?1.8:1.15}
 if(type==='flowers'&&season!==3){cell=[2,1];m=.8}
 if(type==='wetland'){cell=[3,1];m=.85}
 if(type==='mountain'){cell=[0,2];m=1.25}
 if(type==='field'&&season!==3&&h>.45){cell=[3,2];m=.7}
 if(type==='meadow'&&h>.975&&season!==3){cell=[2,1];m=.4}
 if(cell){const t=trees.byId[state.trees[i]];if(t)m=(t.type==='conifer'?2.35:2.05)*(.85+hash(i+41)*.32)*world.scale(state,i);objects.push({x:(x-viewX+.5+(h-.5)*.5)*size,y:(y-viewY+.88)*size,cell,m,h,tree:t,index:i,type});}
 }
 if(rebuild){
 // Cache transparent, tightly cropped depth bands. Moving actors can be inserted
 // between them without redrawing individual trees every animation frame.
 ctx.clearRect(0,0,V,V);ctx.drawImage(groundCache,0,0);
 for(const o of objects)if(o.tree||o.cell[1]===0||o.cell[1]===2){
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(.36);ctx.scale(1,.35);const r=size*o.m*.49,g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#12291f66');g.addColorStop(1,'#12291f00');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(r*.25,0,r,r*.7,0,0,7);ctx.fill();ctx.restore();
 }
 const gc=groundCache.getContext('2d');gc.clearRect(0,0,V,V);gc.drawImage(canvas,0,0);
 sceneryBands=[];woodActors=objects.filter(o=>o.type==='deadwood');
 const rows=new Map();for(const o of objects){const row=rows.get(o.y)||[];row.push(o);rows.set(o.y,row);}
 for(const [depth,row] of [...rows].sort((a,b)=>a[0]-b[0])){
  ctx.clearRect(0,0,V,V);
  for(const o of row){if(o.type==='deadwood'){if(!forest.standing(state,o.index)&&sprite('woodland',1,1,o.x,o.y,size*o.m,size*o.m,o.h>.5))continue;forest.drawWood(ctx,state,o.index,o.x,o.y,size);continue;}const t=o.tree;if(!t||!treeSprite(t,season,o.x,o.y,size*o.m,size*o.m,o.h>.5))sprite('woodland',...o.cell,o.x,o.y,size*o.m,size*o.m,o.h>.5);}
  const top=Math.max(0,Math.floor(depth-Math.max(...row.map(o=>size*o.m))-2)),bottom=Math.min(V,Math.ceil(depth+2));if(bottom<=top)continue;
  const image=document.createElement('canvas');image.width=V;image.height=bottom-top;const c=image.getContext('2d');c.drawImage(canvas,0,top,V,bottom-top,0,0,V,bottom-top);
  sceneryBands.push({depth,top,image,alpha:c.getImageData(0,0,V,bottom-top).data});
 }
 sceneKey=key;
 }
 ctx.clearRect(0,0,V,V);ctx.drawImage(groundCache,0,0);
 study.draw(ctx,state,viewX,viewY,size,inspect);
 drawnActors=[];
 for(const a of actors){
 const motion=locomotion.get(a.id);const phase=(motion?.phase||a.phase);let wx=a.flee?a.flee.x:a.x,wy=a.flee?a.flee.y:a.y;
 if(wx<viewX-2||wx>viewX+visible+2||wy<viewY-2||wy>viewY+visible+2)continue;

 drawnActors.push({kind:a.kind,wx,wy,x:(wx-viewX)*size,y:(wy-viewY)*size,flip:a.flee?a.flee.dx<0:(motion?.dx||1)<0,phase,moving:!!a.flee||!!motion?.moving,actor:a});
 }
 drawnActors.sort((a,b)=>a.y-b.y);
 const people=visitors.positions(state),layers=sceneryBands.map(b=>{b.shear=life.sway(state,b.depth,animationTime);return{depth:b.depth,paint:()=>{ctx.save();ctx.transform(1,0,b.shear,1,-b.shear*b.depth,0);ctx.drawImage(b.image,0,b.top);ctx.restore();}};});
 // Safety circles lie on the ground; people themselves share the scene depth.
 if(hunting)for(const p of people){const x=(p.x-viewX)*size,y=(p.y-viewY)*size;ctx.save();ctx.strokeStyle='#bb593688';ctx.fillStyle='#eaa14c0b';ctx.lineWidth=1.5;ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(x,y,size*visitors.safetyRadius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 for(const o of drawnActors){const extra=EXTRA_BY_ID[o.kind],c=extra?[extra[4],extra[5]]:{deer:[0,0],hare:[1,0],fox:[0,1],boar:[1,1]}[o.kind];const m=(['hare','eichhornchen','stockente'].includes(o.kind)?.8:1.1)*life.stage(o.actor,state).scale;o.w=size*m;o.h=size*m;
  layers.push({depth:o.y,paint:()=>{groundShadow(o.x,o.y,size*m*.38);if(!(['fischotter','biber'].includes(o.kind)?window.RevierHomesteadArt.drawAnimal(ctx,o.kind,o.x,o.y,o.w,o.flip,o.phase):window.RevierAnimalMotion.draw(ctx,art[extra?'wildlife-more':'wildlife'],o.kind,...c,!!extra,o.x,o.y,o.w,o.h,o.flip,o.phase,o.moving,!!o.actor.flee,locomotion.get(o.actor.id)?.behavior||'roam',state.tiles[Math.floor(o.wy)*N+Math.floor(o.wx)]==='water',{roe:o.kind==='deer'?window.RevierRoe.look(o.actor,state):null,graphic:life.graphic(o.actor,state),art,coat:life.coat(o.actor,state),onHitRegion:region=>{o.hitRegion=region;}})))animalSprite(o.x,o.y,size*.35,o.kind);if(hunting&&state.event?.kind===o.kind){ctx.strokeStyle='#f4d77d';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(o.x,o.y-size*.35,size*.55,size*.55,0,0,Math.PI*2);ctx.stroke();}}});
 }
 for(const p of people)if(p.x>=viewX-1&&p.x<=viewX+visible+1&&p.y>=viewY-1&&p.y<=viewY+visible+1)layers.push({depth:(p.y-viewY)*size,paint:()=>drawPerson(p,size)});
 for(const [slot,kennel] of window.RevierDogs.kennels(state).entries())if(kennel.x!==null)layers.push({depth:(kennel.z+.98-viewY)*size,paint:()=>{const x=(kennel.x+.5-viewX)*size,y=(kennel.z+.98-viewY)*size;window.RevierDogArt.drawKennel(ctx,x,y,size*.85);const id=state.adventure.dogs.owned[slot];if(id){const art=window.RevierDogArt,p=art.signLayout;art.drawNameSign(ctx,window.RevierDogs.name(state,id),(kennel.x+p.x-viewX)*size,(kennel.z+p.z-viewY)*size,size);}}});
 if(window.RevierAdventureUI.placing==='kennel'&&state.cabin){ctx.save();ctx.strokeStyle='#f6d582';ctx.fillStyle='#f4dd8a18';ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();ctx.arc((state.cabin.x+.5-viewX)*size,(state.cabin.z+.5-viewY)*size,window.RevierDogs.RADIUS*size,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 if(state.cabin){const c=state.cabin;layers.push({depth:(c.z+.98-viewY)*size,paint:()=>cabin.drawMap(ctx,state,(c.x+.5-viewX)*size,(c.z+.98-viewY)*size,size)});}
 for(const p of adventure.ensure(state).workshop.campfires)if(p.x!==null)layers.push({depth:(p.z+.6-viewY)*size,paint:()=>window.RevierWorkshop.draw(ctx,state,p,(p.x+.5-viewX)*size,(p.z+.5-viewY)*size,size,performance.now())});
 const hs=adventure.ensure(state).highseat;if(hs.x!==null)layers.push({depth:(hs.z+.98-viewY)*size,paint:()=>window.RevierHighseat.drawMap(ctx,state,(hs.x+.5-viewX)*size,(hs.z+.98-viewY)*size,size)});
 for(const f of adventure.mushrooms(state))if(f.x>=viewX&&f.x<=viewX+visible&&f.z>=viewY&&f.z<=viewY+visible)layers.push({depth:(f.z-viewY)*size,paint:()=>window.RevierAdventureArt.mushroomMap(ctx,(f.x-viewX)*size,(f.z-viewY)*size,size,adventure.fungi[f.id])});
 const boat=adventure.ensure(state).boat;if(boat.x!==null&&boat.x>=viewX-1&&boat.x<=viewX+visible+1&&boat.z>=viewY-1&&boat.z<=viewY+visible+1)layers.push({depth:(boat.z-viewY)*size,paint:()=>window.RevierAdventureArt.boat(ctx,(boat.x-viewX)*size,(boat.z-viewY)*size,size,boat.yaw)});
 const quad=adventure.ensure(state).quad;if(quad.x!==null&&quad.x>=viewX-1&&quad.x<=viewX+visible+1&&quad.z>=viewY-1&&quad.z<=viewY+visible+1)layers.push({depth:(quad.z-viewY)*size,paint:()=>window.RevierCabinPuzzlesArt.quad(ctx,(quad.x-viewX)*size,(quad.z-viewY)*size,size,quad.yaw)});
 layers.push({depth:1e6,paint:()=>window.RevierHomesteadArt.drawMap(ctx,state,viewX,viewY,size)});
 for(const o of woodActors)layers.push({depth:o.y+.1,paint:()=>forest.fauna(ctx,state,o.index,o.x,o.y,size,animationTime)});
 layers.sort((a,b)=>a.depth-b.depth);for(const layer of layers)layer.paint();
 // Soft directional daylight, kept subtle so shaded animals stay visible.
 const light=ctx.createLinearGradient(0,0,V,V);light.addColorStop(0,'#ffeac00b');light.addColorStop(.45,'#ffffff00');light.addColorStop(1,'#152b3a1a');ctx.fillStyle=light;ctx.fillRect(0,0,V,V);
 const edge=ctx.createRadialGradient(V*.48,V*.43,V*.22,V*.5,V*.5,V*.77);edge.addColorStop(0,'#14251e00');edge.addColorStop(1,'#14251e37');ctx.fillStyle=edge;ctx.fillRect(0,0,V,V);life.draw(ctx,state,V,animationTime);world.light(ctx,state,V);world.minimap(state,viewX,viewY,visible);
}
function groundShadow(x,y,r){ctx.save();ctx.translate(x,y);ctx.scale(1,.3);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#10261f70');g.addColorStop(1,'#10261f00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.restore();}
function sceneryCovers(o,x,y){
 for(const b of sceneryBands){if(b.depth<=o.y||y<b.top||y>=b.top+b.image.height||x<0||x>=V)continue;const sourceX=x-(b.shear||0)*(y-b.depth);if(sourceX<0||sourceX>=V)continue;const i=(Math.floor(y-b.top)*V+Math.floor(sourceX))*4+3;if(b.alpha[i]>80)return true;}return false;
}
function drawPerson(p,size){const x=(p.x-viewX)*size,y=(p.y-viewY)*size,scale=Math.max(10,size*.72);groundShadow(x,y,scale*.4);window.RevierWardrobeArt.visitor(ctx,x,y,scale,p.id,p.phase);}

function populateActors(report=null){
 const kept=[];visitors.reconcile(state);
 for(const spec of eco.species){const locations=eco.locations(state,spec.kind),allowed=new Set(locations);if(!locations.length)continue;
 const existing=state.animals.filter(a=>a.kind===spec.kind).slice(0,state.populations[spec.kind]);
 while(existing.length<state.populations[spec.kind]){const id=state.nextAnimalId++;existing.push({id,kind:spec.kind,x:-1,y:-1,phase:hash(id+81)*6.28});const newborn=report&&report.birthsByKind[spec.kind]>0;hunt.assign(existing[existing.length-1],state.month,newborn);if(newborn)report.birthsByKind[spec.kind]--;}
 for(const a of existing){hunt.assign(a,state.month);if(!a.flee&&!allowed.has(Math.floor(a.y)*N+Math.floor(a.x))){let i=locations[Math.floor(hash(a.id*317)*locations.length)];for(let attempt=0;attempt<8;attempt++){const candidate=locations[Math.floor(hash(a.id*317+attempt*43)*locations.length)];if(!kept.some(b=>Math.hypot(b.x-(candidate%N+.5),b.y-(Math.floor(candidate/N)+.5))<1.2)){i=candidate;break;}}a.x=i%N+.5;a.y=Math.floor(i/N)+.5;}kept.push(a);}
 }
 state.animals=kept;const sets=Object.fromEntries(eco.species.map(a=>[a.kind,new Set(eco.locations(state,a.kind))]));actors=kept.map(a=>({...a,allowed:sets[a.kind]}));
}

let mapVisible=true;new IntersectionObserver(entries=>{mapVisible=entries[0].isIntersecting}).observe(canvas);
let lastFrame=0;
function animate(t){const seconds=lastFrame?Math.min(.25,(t-lastFrame)/1000):0;lastFrame=t;animationTime=t;if(!window.RevierExpedition?.active&&!painting&&!panStart&&mapVisible&&document.visibilityState==='visible'&&!$('hunt-result').open&&!$('month-dialog').open&&!$('trace-dialog').open&&!$('transfer-dialog').open&&!$('armory-dialog').open&&!$('forest-dialog').open&&!$('starter-dialog').open&&!$('profile-dialog').open&&!$('cabin-dialog').open&&!document.querySelector('#adventure-quiz[open],#adventure-shop[open],#cabin-puzzles[open]')){stepTime(seconds);life.step(state);visitors.step(state,seconds);stepAnimals(seconds);study.tick(state,actors,seconds);stepFlight(seconds);draw();}setTimeout(()=>requestAnimationFrame(animate),33)}requestAnimationFrame(animate);
function stepAnimals(seconds){
 const originals=new Map(state.animals.map(a=>[a.id,a]));
 for(const a of actors){const original=originals.get(a.id);if(!original)continue;
  let m=locomotion.get(a.id);if(!m||m.original!==original){m={original,phase:a.phase,wait:hash(a.id+32)*1.4,dx:hash(a.id+8)>.5?1:-1,moving:false,target:null,turn:0};locomotion.set(a.id,m);}
  if(original.flee){a.flee=original.flee;m.phase+=seconds*15;m.moving=true;m.behavior='flight';continue;}
  const terrain=state.tiles[Math.floor(a.y)*N+Math.floor(a.x)],person=visitors.positions(state).find(p=>Math.hypot(p.x-a.x,p.y-a.y)<6),isForest=t=>['deciduous','conifer','hedge'].includes(t);
  m.behavior=person?'cover':terrain==='water'&&['stockente','biber','fischotter'].includes(a.kind)?'swim':['deer','hare','damwild','rotwild'].includes(a.kind)&&['field','meadow','flowers','hedge'].includes(terrain)?'feed':a.kind==='boar'&&(a.sex==='f'||state.month-a.bornMonth<12)?'group':m.wait>0?'rest':'roam';
  if(person&&m.wait>0)m.wait=0;
  if(m.wait>0){m.wait-=seconds*world.activity(state,a.kind);m.moving=false;continue;}
  if(m.target&&!a.allowed.has(Math.floor(m.target.y)*N+Math.floor(m.target.x)))m.target=null;
  if(!m.target){const x=Math.floor(a.x),y=Math.floor(a.y),choices=[];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=N||ny>=N||!a.allowed.has(ny*N+nx))continue;if(dx&&dy&&(!a.allowed.has(y*N+nx)||!a.allowed.has(ny*N+x)))continue;choices.push({x:nx+.5,y:ny+.5});}
   if(!choices.length){m.wait=1;m.moving=false;continue;}
   let leader=null;if(m.behavior==='group'){leader=actors.filter(b=>b.kind==='boar'&&b.sex==='f'&&b.id<a.id&&Math.hypot(b.x-a.x,b.y-a.y)<14).sort((u,v)=>u.id-v.id)[0];}
   const rank=p=>{const tile=state.tiles[Math.floor(p.y)*N+Math.floor(p.x)];let v=hash(a.id*17+m.turn*53+Math.floor(p.x)*11+Math.floor(p.y)*19)*.7+life.coverScore(state,a.kind,tile);if(person)v+=Math.hypot(p.x-person.x,p.y-person.y)*1.8+(isForest(tile)?3:0);else if(leader)v-=Math.hypot(p.x-leader.x,p.y-leader.y)*1.6;else if(['deer','hare','damwild'].includes(a.kind))v+=['flowers','field','meadow'].includes(tile)?1.1:0;else if(['stockente','biber','fischotter'].includes(a.kind))v+=tile==='water'?1.4:0;return v;};
   choices.sort((u,v)=>rank(v)-rank(u));m.target=choices[0];m.turn++;
  }
  const dx=m.target.x-a.x,dy=m.target.y-a.y,distance=Math.hypot(dx,dy),speed=['hare','eichhornchen'].includes(a.kind)?.8:['stockente','graureiher'].includes(a.kind)?.32:.48,travel=Math.min(distance,seconds*speed*(person?1.8:world.activity(state,a.kind)));
  if(distance>.001){a.x+=dx/distance*travel;a.y+=dy/distance*travel;original.x=a.x;original.y=a.y;if(Math.abs(dx)>.01)m.dx=dx;m.phase+=travel*10;m.moving=true;}
  if(distance<=travel+.001){m.target=null;m.wait=hash(a.id+m.turn*31)>.6?(m.behavior==='feed'?2.5:.4)+hash(a.id+m.turn*73)*2:0;}
 }
 for(const [id,m] of locomotion)if(originals.get(id)!==m.original)locomotion.delete(id);
}

function clampView(){let visible=V/(S*zoom);viewX=Math.max(0,Math.min(N-visible,viewX));viewY=Math.max(0,Math.min(N-visible,viewY))}
function updateView(){$('zoomlevel').textContent='Nahansicht · fester Zoom';$('coords').textContent=`Ausschnitt: ${Math.floor(viewX)+1}, ${Math.floor(viewY)+1} · ${(Math.pow(V/(S*zoom),2)*eco.TILE_HA).toFixed(1)} ha`}
function evaluate(){let c=Object.fromEntries(TYPES.map(t=>[t[0],0]));for(const t of state.tiles)c[t]++;let edges=0,habitatEdges=0,waterAdj=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let i=y*N+x,a=state.tiles[i];for(const j of [x<N-1?i+1:-1,y<N-1?i+N:-1])if(j>=0){let b=state.tiles[j];if(a!==b)edges++;if((a==='meadow'||a==='field')&&(b==='deciduous'||b==='conifer'||b==='hedge')||(b==='meadow'||b==='field')&&(a==='deciduous'||a==='conifer'||a==='hedge'))habitatEdges++;if(a==='water'&&b!=='water'||b==='water'&&a!=='water')waterAdj++}}
const actual={...c},areaFactor=90000/AREA;for(const k of Object.keys(c))c[k]*=areaFactor;habitatEdges/=SCALE;waterAdj/=SCALE;
let forest=c.deciduous+c.conifer+c.clearing,open=c.meadow+c.field;let deerScore=Math.max(0,Math.min(100,Math.round(20+Math.min(35,habitatEdges*.045)+Math.min(20,forest*.00065)+Math.min(15,(c.hedge+c.wetland)*.0018)+Math.min(10,waterAdj*.016)-Math.max(0,forest-65000)*.0008)));
let hareScore=Math.max(0,Math.min(100,Math.round(10+Math.min(38,open*.00085)+Math.min(35,(c.hedge+c.wetland)*.008)+Math.min(17,habitatEdges*.018)-Math.max(0,c.conifer-28000)*.0006)));
return {c,forest,open,edges,habitatEdges,waterAdj,deerScore,hareScore,actual}}
function calendarMonth(){
 const report=eco.advance(state);populateActors(report);let cycle={grew:0,died:0,recycled:0};
 if(state.month%12===0){cycle=forest.year(state,N);world.invalidate();eco.invalidate(state);}
 return cycle;
}
function stepTime(seconds){
 const report=world.step(state,seconds,calendarMonth);
 if(window.RevierHomestead.settle(state)){persist();window.RevierAdventureUI.update();notify("Fisch fertig gebraten: +50 Taler.");}
 if(report.days){life.step(state);if(report.months)render();else renderDate();persist();}
}
function advance(months){const hadEvent=!!state.event,visited=[];let grown=0,died=0,recycled=0;world.ensure(state);const preferredDay=state.day;
 for(let m=0;m<months;m++){if(state.month>=100000)break;if(!world.skipMonth(state,()=>{const cycle=calendarMonth();grown+=cycle.grew;died+=cycle.died;recycled+=cycle.recycled;},preferredDay))break;life.step(state);visited.push(state.month);if(!hadEvent&&state.event)break;}
 persist();render();if(state.event){notify('Bestandswarnung: '+eco.byKind[state.event.kind].name+'. Der Zeitsprung wurde bei der Meldung angehalten.');}else{notify(visited.length+' Spielmonat(e) vergangen.'+(grown?' '+grown+' Bäume sind natürlich nachgewachsen.':'')+(died?' '+died+' alte Bäume sind zu Totholz geworden.':'')+(recycled?' '+recycled+' Totholzstellen sind zersetzt.':''));if(learning&&state.month>0&&state.month%4===0)showQuiz();}if(visited.length)window.RevierCalendar.open(visited,grown);
}
function writeSave(value,key){
 let written=false,bytes,previous;
 try{
  const source=readSaveSource();
  if(source.key!==saveSource.key||source.bytes!==saveSource.bytes){
   storageError='Der Spielstand wurde in einem anderen Fenster geändert. Mit „Laden“ öffnest du den gespeicherten Stand.';
   return false;
  }
  previous=key===source.key?source.bytes:null;
  bytes=JSON.stringify(value);
  localStorage.setItem(key,bytes);written=true;
  if(localStorage.getItem(key)!==bytes)throw Error('Rückleseprüfung fehlgeschlagen.');
  saveSource={key,bytes};storageError='';
  return true;
 }catch{
  try{
   // A concurrent write may already have replaced ours. Leave it intact.
   if(written&&localStorage.getItem(key)===bytes){
    if(previous===null)localStorage.removeItem(key);
    else localStorage.setItem(key,previous);
   }
  }catch{storageBlocked=true;}
  storageError='Browserspeicher blockiert, voll oder Rückleseprüfung fehlgeschlagen.';
  return false;
 }
}
function snapshotFamily(group,active,details,view){
 const members=group.profiles.slice();
 members[group.active]={...members[group.active],...details,state:profiles.pack(state),view};
 return {...group,active,profiles:members};
}
function persist({group=family,active=group?.active,details,view=[viewX,viewY]}={}){
 if(storageBlocked)return false;
 const oldTime=state.lastSavedAt;
 try{
  adventure.ensure(state);rewards.ensure(state);armory.ensure(state);world.ensure(state);forest.ensure(state);
  eco.reconcile(state);populateActors();
  if(window.RevierExpedition?.active)window.RevierExpedition.save();
  window.RevierHomestead.settle(state);
  if(!valid(state)){
   storageError='Der aktuelle Stand ist nicht vollständig ladbar. Die bisherige Sicherung bleibt erhalten.';
   return false;
  }
  state.lastSavedAt=Date.now();
  const next=group&&snapshotFamily(group,active,details,view);
  if(writeSave(next||state,next?profiles.KEY:KEY)){family=next;return true;}
 }catch{
  storageError='Der aktuelle Spielstand konnte nicht gespeichert werden.';
 }
 if(oldTime===undefined)delete state.lastSavedAt;else state.lastSavedAt=oldTime;
 return false;
}

function notify(t){$('notice').textContent=t}
const QUESTIONS=[['Wann ist die Blattzeit des Rehwilds?',['Juli/August','Januar/Februar','November/Dezember'],0,'reh'],['Wann liegt die Hauptranzzeit des Rotfuchses?',['Mai/Juni','Januar/Februar','September/Oktober'],1,'fuchs'],['Wie heißen die Früchte der Rotbuche?',['Eicheln','Bucheckern','Zapfen'],1,'buche'],['Welche Aussage trifft auf den Feldhasen zu?',['Junge kommen sehend zur Welt','Junge schlüpfen aus Eiern','Er lebt nur in geschlossenen Wäldern'],0,'hase'],['Welche Zapfenform ist typisch für die Fichte?',['Aufrecht stehend','Hängend','Keine Zapfen'],1,'fichte'],['Welcher Nadelbaum wirft im Herbst seine Nadeln ab?',['Europäische Lärche','Weißtanne','Waldkiefer'],0,'lärche'],['Welche Art lebt oft in unterirdischen Koloniebauen?',['Feldhase','Wildkaninchen','Rehwild'],1,'kaninchen'],['Welche Aussage trifft auf die Weißtanne zu?',['Zapfen stehen aufrecht','Zapfen hängen herab','Sie trägt keine Zapfen'],0,'tanne'],['Wie heißen die Jungen beim Schwarzwild?',['Kitze','Frischlinge','Welpen'],1,'schwarzwild'],['Welche Wildart zeigt einen auffälligen Schnepfenstrich?',['Waldschnepfe','Stockente','Ringeltaube'],0,'waldschnepfe'],['Wann brunftet Rotwild überwiegend?',['September/Oktober','April/Mai','Januar/Februar'],0,'rotwild']];
function showSpecies(id){study.recordTree(id);window.RevierLearning.show(id)}
function showQuiz(){
 if(!learning)return;
 const available=QUESTIONS.filter(q=>window.RevierLearning.quizAllowed(q[3]));
 if(!available.length){$('quiz').replaceChildren();return}
 const q=available[Math.max(0,Math.floor(state.month/4-1))%available.length];
 $('quiz').innerHTML='<div class="quiz-card"><strong>🧠 Revierfrage (freiwillig)</strong><p>'+q[0]+'</p>'+q[1].map((a,i)=>'<button type="button" data-answer="'+i+'">'+a+'</button>').join('')+'<div id="quiz-feedback" role="status"></div><button type="button" id="quiz-close">Später</button></div>';
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.answer)===q[2];$('quiz-feedback').textContent=ok?'✓ Richtig!':'Noch nicht. Richtig: '+q[1][q[2]];showSpecies(q[3]);document.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true)});
 $('quiz-close').onclick=()=>{$('quiz').innerHTML=''};
}
function renderDate(){let month=state.month%12,year=1+Math.floor(state.month/12),months=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];$('date').textContent=(state.day??1)+'. '+months[month]+' · Jahr '+year;$('season-month').textContent=$('date').textContent;$('season').textContent=['Winter','Winter','Frühling','Frühling','Frühling','Sommer','Sommer','Sommer','Herbst','Herbst','Herbst','Winter'][month];}
function render(){adventure.ensure(state);adventure.invalidate(state);window.RevierAdventureUI?.update();syncCabin();rewards.render(state);syncStarter();armory.ensure(state);armory.render(state);world.ensure(state);forest.ensure(state);forest.render(state);world.invalidate();const caps=eco.reconcile(state),habitat=eco.habitat(state);groundKey='';populateActors();draw();const e=evaluate();renderDate();
let metrics=[['Wald',e.forest],['Offenland',e.open],['Wasser',e.c.water],['Hecken',e.c.hedge],['Feuchtgebiet',e.c.wetland],['Waldwege',e.c.path],['Totholz',e.c.deadwood],['Blumenwiesen',e.c.flowers]];$('metrics').innerHTML=metrics.map(([n,v])=>`<div class="metric"><div><span>${n}</span><b>${(v/900).toFixed(1)} %</b></div><div class="track"><div class="fill" style="width:${v/900}%"></div></div></div>`).join('');$('animals').replaceChildren();
for(const a of eco.species.filter(a=>state.populations[a.kind]>0)){const button=document.createElement('button');button.type='button';button.dataset.observe=a.kind;button.textContent=a.name+' · '+state.populations[a.kind];button.title=a.name+': '+state.populations[a.kind]+' im Revier · Lebensraumziel im Spiel: '+caps[a.kind];button.onclick=()=>{focusAnimal(a.kind);const observed=actors.find(b=>b.kind===a.kind);study.observe(observed,locomotion.get(observed?.id)?.behavior||'rest');if(observed)notify(life.describe(observed,state));if(learning)showSpecies(a.id)};$('animals').append(button)}
const present=eco.species.filter(a=>state.populations[a.kind]>0).length;$('wildlife-title').querySelector('small').textContent=present+' Arten';if(!present)$('animals').textContent='Noch keine Wildtiere im Revier.';
$('population-level').value=state.populationPercent;$('population-value').value=state.populationPercent+' %';$('population-budget').textContent='Bis zu '+Math.ceil(eco.populationFactor(state))+' Zuwanderer pro Spielmonat. Neue Bestände entwickeln sich schrittweise.';$('visitor-count').textContent=state.walkers.length+' Spaziergänger auf deinen Waldwegen';$('wildlife-summary').textContent=Object.values(state.populations).reduce((a,b)=>a+b,0)+' Tiere auf '+(AREA*eco.TILE_HA).toFixed(1)+' ha Gesamtfläche. Die Zahlen gelten für die ganze Karte.';$('habitat-summary').textContent=habitat.forestHa.toFixed(1)+' ha Wald · größte zusammenhängende Waldfläche '+habitat.largestForest.toFixed(1)+' ha · '+habitat.waterHa.toFixed(1)+' ha Gewässer/Feuchtgebiete.';$('habitat-targets').replaceChildren();for(const a of eco.species){const li=document.createElement('li');li.textContent=a.name+': '+caps[a.kind];$('habitat-targets').append(li);}updateHunt();$('harvest-total').textContent=Object.values(state.harvest).reduce((a,b)=>a+b,0);$('harvest-list').replaceChildren();for(const a of eco.species){const li=document.createElement('li');li.textContent=a.name+' · '+state.harvest[a.kind];$('harvest-list').append(li);}let tips=[];if(e.habitatEdges<650)tips.push('Schaffe mehr Übergänge zwischen Wald und Offenland.');if(e.c.hedge<200)tips.push('Hecken und Säume können die Strukturvielfalt verbessern.');if(e.c.water===0)tips.push('Wasserflächen und Feuchtgebiete fehlen.');if(e.forest<15000)tips.push('Einige zusammenhängende Waldflächen können Deckung bieten.');if(e.open<18000)tips.push('Offene Flächen sind für viele Arten wichtig.');if(!tips.length)tips.push('Dein Revier hat bereits verschiedene Lebensraumstrukturen. Beobachte die Entwicklung.');study.render();RevierHabitatTips.render(state);$('advice').innerHTML=tips.map(t=>`<div class="advice">${t}</div>`).join('')}
function focusAnimal(kind){const a=actors.find(a=>a.kind===kind);if(a){viewX=a.x-V/(S*zoom)/2;viewY=a.y-V/(S*zoom)/2;clampView();draw();updateView();canvas.scrollIntoView({block:'center',behavior:'smooth'})}notify(a?'Beobachtung: '+eco.byKind[kind].name:'Noch keine '+eco.byKind[kind].name+' im Revier. Ausreichend passenden Lebensraum schaffen und mehrere Monate abwarten.');}
function setHunting(on){cancelGesture();hunting=!!on;if(on)window.RevierAdventureUI?.cancelPlacement();canvas.classList.toggle('hunting',on);$('hunt-toggle').classList.toggle('active',on);$('hunt-toggle').setAttribute('aria-pressed',String(on));$('hunt-toggle-label').textContent=on?'Gewehr ablegen':'Gewehr nehmen';if(on){inspect=false;syncExplore();pan=false;$('inspect').classList.remove('active');$('inspect').textContent='🔎 Natur erkunden';$('pan').classList.remove('active');$('pan').textContent='✋ Karte verschieben';}draw();}
function updateHunt(){const e=state.event,compact=$('fullscreen-hunt-alert');compact.hidden=!e;compact.textContent=e?'⚠ '+eco.byKind[e.kind].name+': '+e.remaining+' über dem Spielziel · Tier zeigen':'';compact.title=e?'Bestandswarnung: Zum gemeldeten Tier wechseln':'';$('hunt-alert').hidden=!e;$('hunt-focus').hidden=!e;$('hunt-message').textContent=e?'Bestandswarnung: '+eco.byKind[e.kind].name+' – '+e.remaining+' Tier(e) über dem Spielziel. Wähle „Gewehr nehmen“ und tippe auf ein Tier auf der Karte. Alternativ kannst du in der 3D-Welt jagen.':'';}
function startFlight(shotX,shotY){
 const visible=V/(S*zoom);let count=0;
 for(const o of drawnActors){if(o.actor.flee||Math.hypot(o.wx-shotX,o.wy-shotY)>8||o.x<0||o.x>V||o.y<0||o.y>V)continue;
  let dx=o.wx-shotX,dy=o.wy-shotY,len=Math.hypot(dx,dy);if(len<.01){dx=1;dy=0;len=1;}
  const a=state.animals.find(a=>a.id===o.actor.id);if(!a)continue;
  a.flee={x:o.wx,y:o.wy,dx:dx/len,dy:dy/len,left:viewX,top:viewY,right:viewX+visible,bottom:viewY+visible};o.actor.flee=a.flee;count++;
 }
 if(count)persist();return count;
}
function stepFlight(seconds){
 const escaped=new Set();
 for(const a of state.animals){const f=a.flee;if(!f)continue;f.x+=f.dx*7*seconds;f.y+=f.dy*7*seconds;
  // Allow the whole sprite to pass the edge before removing it.
  if(f.x<f.left-1.5||f.x>f.right+1.5||f.y<f.top-1.5||f.y>f.bottom+1.5)escaped.add(a.id);
 }
 if(!escaped.size)return;
 for(const a of state.animals)if(escaped.has(a.id)&&a.flee?.reason==='proximity'){
  const f=a.flee,locations=eco.locations(state,a.kind);
  if(locations.length){
   let best=locations[0],distance=-1;
   for(const i of locations){const d=Math.hypot(i%N+.5-f.hunterX,Math.floor(i/N)+.5-f.hunterY);if(d>distance){distance=d;best=i;}}
   a.x=best%N+.5;a.y=Math.floor(best/N)+.5;
  }else{a.x=Math.max(.5,Math.min(N-.5,f.x));a.y=Math.max(.5,Math.min(N-.5,f.y));}
  delete a.flee;escaped.delete(a.id);
 }
 if(!escaped.size){persist();render();return;}
 for(const a of state.animals)if(escaped.has(a.id))state.populations[a.kind]=Math.max(0,state.populations[a.kind]-1);
 state.animals=state.animals.filter(a=>!escaped.has(a.id));persist();render();notify(escaped.size+' Tier(e) haben den Kartenausschnitt verlassen. Keine Abschüsse gezählt.');
}

function shoot(ev){
 $('ammo-result').hidden=true;
 const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*V/r.width,y=(ev.clientY-r.top)*V/r.height;
 const hit=[...drawnActors].reverse().find(a=>(a.hitRegion?window.RevierAnimalMotion.hit(a.hitRegion,x,y):Math.abs(a.x-x)<a.w*.5&&y>a.y-a.h&&y<a.y+4)&&!sceneryCovers(a,x,y));
 const shotX=hit?hit.wx:viewX+x/(S*zoom),shotY=hit?hit.wy:viewY+y/(S*zoom);
 resolveShot(hit,shotX,shotY);
}
function openHuntResult(){const d=$('hunt-result'),host=document.fullscreenElement||document.webkitFullscreenElement||document.body;if(d.parentElement!==host)host.append(d);if(!d.open)d.showModal();}
function resolveShot(hit,shotX,shotY,onMiss=startFlight){
 $('reward-shot').hidden=true;
 $('ammo-result').hidden=true;
 // The safety check also applies to missed shots.
 if(visitors.near(state,shotX,shotY)){$('hunt-result-title').textContent='Alarm! Menschen im Gefahrenbereich';$('hunt-result-message').textContent='Schuss aus Sicherheitsgründen gesperrt: Ein Spaziergänger ist im 50-Spielmeter-Umkreis (5 Felder). Kein Tier wurde getroffen oder aufgescheucht.';$('hunt-season-info').hidden=true;$('hunt-card').replaceChildren();$('hunt-result').classList.add('warning');openHuntResult();return;}
 if(!hit){const count=onMiss(shotX,shotY);notify(count?'Fehlschuss! '+count+' Tier(e) flüchten aus dem Kartenausschnitt.':'Kein Tier getroffen. Keine Tiere in unmittelbarer Nähe.');return;}
 const live=state.animals.find(a=>a.id===hit.actor.id&&a.kind===hit.kind);if(!live)return;hit={...hit,actor:live};
 const lesson=window.RevierHuntingClock.explain(hit.actor,state),name=eco.byKind[hit.kind].name,ammunition=armory.check(state,hit.kind);
 if(ammunition.level==='invalid')return;
 eco.reconcile(state);if(!eco.take(state,hit.kind))return;state.animals=state.animals.filter(a=>a.id!==hit.actor.id);state.harvest[hit.kind]++;
 const result=rewards.record(state,hit.kind,lesson.open);
 const saved=persist();render();
 $('reward-shot').hidden=false;$('reward-shot').textContent=(result.delta>0?'+1 Wertungspunkt: Jagdzeit und Tageszeit passend.':'−1 Wertungspunkt: '+(lesson.nightForbidden?'Nachtjagdverbot.':'Abschuss außerhalb der Jagdzeit.'))+(result.taler?' +'+result.taler+' Reviertaler in deiner Geldbörse.':'')+(!saved?' Speichern nicht möglich; bitte sichere deinen Spielstand per Export.':'')+' '+name+': '+result.points+' Punkte.'+(result.gained?' '+result.medal.name+' erreicht!':result.lost?' Medaillenstufe: '+(result.medal?.name||'noch keine Medaille')+'.':'');$('hunt-result-title').textContent=ammunition.warning?(ammunition.level==='law'?'Alarm! Falsche Munition':ammunition.level==='protected'?'Alarm! Geschützte Wildart':'Achtung! Munition im Lernprofil ungeeignet'):lesson.title;$('hunt-result-message').textContent=(ammunition.warning&&lesson.warning?lesson.title+' ':'')+name+' – '+lesson.text+' Das Tier wurde aus dem Revier entfernt und in der Abschussliste gezählt.';$('hunt-season-info').hidden=false;$('ammo-result').hidden=false;$('ammo-result-title').textContent=ammunition.level==='law'?'Munitionsverstoß':ammunition.level==='advice'?'Eignungshinweis – kein pauschales gesetzliches Verbot':ammunition.level==='protected'?'Artenschutz':'Munition: Lernprofil passend';$('ammo-result-description').textContent=ammunition.weapon.name+' · '+ammunition.ammo.name+'\n'+ammunition.text;$('ammo-result-advice').textContent=ammunition.recommendation;$('hunt-result').classList.toggle('warning',lesson.warning||ammunition.warning);window.RevierLearning.renderInto($('hunt-card'),eco.byKind[hit.kind].id);openHuntResult();
}

$('forest-close').onclick=()=>$('forest-dialog').close();
$('hunt-toggle').onclick=()=>setHunting(!hunting);$('hunt-focus').onclick=()=>{if(state.event)focusAnimal(state.event.kind)};$('hunt-result-close').onclick=()=>$('hunt-result').close();
function paint(ev){const cr=canvas.getBoundingClientRect(),cx=Math.floor(viewX+(ev.clientX-cr.left)/cr.width*V/(S*zoom)),cz=Math.floor(viewY+(ev.clientY-cr.top)/cr.height*V/(S*zoom));if(window.RevierAdventureUI?.placing){window.RevierAdventureUI.placeAt(cx,cz);return;}if(tool==='cabin'&&adventure.protectsTile(state,cz*N+cx,'cabin')){notify('Der Stellplatz oder Einstieg ist belegt. Wähle eine andere Stelle.');return;}if(tool==='cabin'){if(cabin.build(state,cx,cz)){dirty=true;groundKey='';syncCabin();notify('Jagdhütte gebaut. Antippen oder in der Jagdansicht durch die Tür auf der unteren Kartenseite hineingehen.');draw();}else notify(state.cabin?'Es kann nur eine Jagdhütte geben. Zum Versetzen zuerst abreißen.':'Baue auf freiem Land; auch das Feld direkt unterhalb muss für den Eingang frei sein.');return;}if(!inspect&&window.RevierDogs.kennels(state).some(k=>k.x===cx&&k.z===cz)){window.RevierDogsUI.openShop();return;}if(state.cabin&&cx===state.cabin.x&&cz===state.cabin.z){cabin.open();return;}if(state.cabin&&cx===state.cabin.x&&cz===state.cabin.z+1&&!['meadow','flowers','field','path'].includes(tool)&&!inspect){notify('Der Eingang der Jagdhütte muss frei bleiben. Zum Versetzen zuerst abreißen.');return;}if(inspect){const r=canvas.getBoundingClientRect(),wx=viewX+(ev.clientX-r.left)/r.width*V/(S*zoom),wy=viewY+(ev.clientY-r.top)/r.height*V/(S*zoom),trace=study.hit(state,wx,wy);if(trace){study.open(trace);return;}const tx=Math.floor(wx),ty=Math.floor(wy),j=ty*N+tx;if(tx>=0&&tx<N&&ty>=0&&ty<N&&['deciduous','conifer','deadwood'].includes(state.tiles[j])){if(learning&&state.trees[j])study.recordTree(state.trees[j]);forest.open(state,j,learning);return;}}if(inspect){if(!learning){notify('Im Kindermodus sind Lernkarten deaktiviert.');return;}const r=canvas.getBoundingClientRect(),x=Math.floor(viewX+(ev.clientX-r.left)/r.width*V/(S*zoom)),y=Math.floor(viewY+(ev.clientY-r.top)/r.height*V/(S*zoom));if(x>=0&&x<N&&y>=0&&y<N){const animal=drawnActors.find(a=>Math.hypot(a.wx-x-.5,a.wy-y-.5)<1.2);if(animal){notify(life.describe(animal.actor,state));study.observe(animal.actor,locomotion.get(animal.actor.id)?.behavior||'rest');showSpecies(({deer:'reh',hare:'hase',fox:'fuchs',boar:'schwarzwild'})[animal.kind]||animal.kind);return}const kind=state.tiles[y*N+x];if(state.trees[y*N+x])notify(trees.byId[state.trees[y*N+x]].name+' · '+Math.floor(Math.max(0,state.month-state.treePlanted[y*N+x])/12)+' Spieljahre · '+(world.maturity(state,y*N+x)>=1?'ausgewachsen':'Jungbaum'));showSpecies(state.trees[y*N+x]|| (kind==='deciduous'?'eiche':kind==='conifer'?'fichte':kind==='hedge'?'hasel':kind==='meadow'?'reh':kind==='field'?'hase':kind==='water'?'stockente':kind==='wetland'?'schilf':'fuchs'))}return;}const rect=canvas.getBoundingClientRect(),x=Math.floor(viewX+(ev.clientX-rect.left)/rect.width*V/(S*zoom)),y=Math.floor(viewY+(ev.clientY-rect.top)/rect.height*V/(S*zoom));if(x<0||x>=N||y<0||y>=N)return;let i=y*N+x;if(adventure.protectsTile(state,i,tool)){notify('Der Stellplatz oder Einstieg ist belegt. Wähle eine andere Stelle.');return;}const species=selectedTrees[tool]||null;if(state.tiles[i]!==tool||state.trees[i]!==species){state.tiles[i]=tool;state.trees[i]=species;world.plant(state,i,species);forest.paint(state,i,tool);adventure.invalidate(state);eco.invalidate(state);visitors.invalidate(state);visitors.reconcile(state);dirty=true;draw()}}
// One release = one action. Movement always pans; holding never paints.
const pressedPointers=new Set(),DRAG_PX=7,HOLD_MS=450;
function cancelGesture(){panStart=null;painting=false;pressedPointers.clear();canvas.classList.remove('dragging');}
canvas.addEventListener('pointerdown',ev=>{
 if(ev.pointerType==='mouse'&&ev.button!==0)return;
 pressedPointers.add(ev.pointerId);if(pressedPointers.size>1){if(panStart)panStart.cancelled=true;canvas.setPointerCapture(ev.pointerId);ev.preventDefault();return;}
 panStart={id:ev.pointerId,x:ev.clientX,y:ev.clientY,vx:viewX,vy:viewY,time:performance.now(),dragged:false,cancelled:false,panOnly:pan||ev.shiftKey};
 canvas.setPointerCapture(ev.pointerId);ev.preventDefault();
});
canvas.addEventListener('pointermove',ev=>{
 const g=panStart;if(!g||ev.pointerId!==g.id||g.cancelled)return;
 const dx=ev.clientX-g.x,dy=ev.clientY-g.y;
 if(Math.hypot(dx,dy)>DRAG_PX)g.dragged=true;
 if(!g.dragged)return;
 const r=canvas.getBoundingClientRect(),size=S*zoom*r.width/V;
 viewX=g.vx-dx/size;viewY=g.vy-dy/size;clampView();canvas.classList.add('dragging');queueDraw();updateView();ev.preventDefault();
});
canvas.addEventListener('pointerup',ev=>{
 pressedPointers.delete(ev.pointerId);const g=panStart;if(!g||ev.pointerId!==g.id)return;
 panStart=null;canvas.classList.remove('dragging');
 const r=canvas.getBoundingClientRect(),inside=ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;
 const tap=inside&&!g.cancelled&&!g.dragged&&Math.hypot(ev.clientX-g.x,ev.clientY-g.y)<=DRAG_PX&&performance.now()-g.time<HOLD_MS;
 if(tap){const wx=viewX+(ev.clientX-r.left)/r.width*V/(S*zoom),wz=viewY+(ev.clientY-r.top)/r.height*V/(S*zoom);if(window.RevierAdventureUI?.placing)paint(ev);else if(hunting&&!g.panOnly)shoot(ev);else if(cabin.hitMap(state,wx,wz))cabin.open();else if(!g.panOnly){paint(ev);}}
 if(dirty){persist();render();dirty=false;}painting=false;
});
for(const evt of ['pointercancel','lostpointercapture'])canvas.addEventListener(evt,ev=>{pressedPointers.delete(ev.pointerId);if(panStart?.id===ev.pointerId){panStart=null;canvas.classList.remove('dragging');}});
window.addEventListener('blur',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture();});
canvas.addEventListener('contextmenu',ev=>ev.preventDefault());

$('population-level').oninput=()=>{$('population-value').value=$('population-level').value+' %';};
$('population-level').onchange=()=>{state.populationPercent=Number($('population-level').value);const saved=persist();render();notify('Tierpopulation auf '+state.populationPercent+' % eingestellt. Die Bestände passen sich über die nächsten Spielmonate an.'+(saved?'':' Bitte exportieren; Browserspeicher ist blockiert.'));};
$('visitor-focus').onclick=()=>{const p=visitors.positions(state)[0];if(!p){notify('Lege mindestens zwei benachbarte Waldwegfelder an, damit Spaziergänger kommen.');return;}viewX=p.x-V/(S*zoom)/2;viewY=p.y-V/(S*zoom)/2;clampView();draw();updateView();canvas.scrollIntoView({block:'center',behavior:'smooth'});};
$('learning').checked=learning;$('learning').onchange=()=>{learning=$('learning').checked;try{localStorage.setItem('revier-learning-v04',learning?'on':'off')}catch{notify('Lernmodus gilt nur für diese Sitzung; Browserspeicher ist blockiert.');}$('learningpanel').hidden=!learning;if(!learning){$('quiz').innerHTML='';$('species').innerHTML=''}else showSpecies('reh');window.RevierLearning.sync();notify(learning?'Lernmodus aktiviert.':'Kindermodus: Fragen ausgeschaltet.');};$('learningpanel').hidden=!learning;$('inspect').onclick=()=>{setHunting(false);inspect=!inspect;pan=false;$('pan').classList.remove('active');$('pan').textContent='✋ Karte verschieben';syncExplore();$('inspect').classList.toggle('active',inspect);$('inspect').textContent=inspect?'🔎 Erkunden: AN':'🔎 Natur erkunden';notify(inspect?'Tippe auf ein Feld, um Artenwissen zu sehen.':'Bearbeitungsmodus aktiv.');};$('pan').onclick=()=>{setHunting(false);inspect=false;syncExplore();$('inspect').classList.remove('active');$('inspect').textContent='🔎 Natur erkunden';pan=!pan;$('pan').textContent=pan?'✋ Verschieben: AN':'✋ Karte verschieben';$('pan').classList.toggle('active',pan)};canvas.addEventListener('wheel',e=>{e.preventDefault();cancelGesture()},{passive:false});

// 0.25: one shared control bar in normal view and fullscreen, including mobile fallback.
function syncExplore(){const b=$('explore-toggle');b.classList.toggle('active',inspect);b.setAttribute('aria-pressed',String(inspect));b.textContent=inspect?'🔎 Erkunden: AN':'🔎 Erkunden';}
$('explore-toggle').onclick=()=>$('inspect').click();
$('minimap-toggle').onclick=()=>{const hidden=playView.classList.toggle('hide-mini');$('minimap-toggle').setAttribute('aria-pressed',String(!hidden));requestAnimationFrame(fitScene);};
const playView=$('play-view'),fullButton=$('fullscreen-toggle'),mapWrap=canvas.parentElement;
const plantingSlot=$('fullscreen-planting'),toolsHome=$('tools').parentElement,treeHome=$('tree-picker').parentElement,toolsAnchor=document.createComment('Pflanzwerkzeuge'),treeAnchor=document.createComment('Baumarten');
$('tools').before(toolsAnchor);$('tree-picker').before(treeAnchor);
$('fullscreen-hunt-alert').onclick=()=>$('hunt-focus').click();
let fullActive=false,fullPending=false,previousScroll=0;
function nativeFull(){return document.fullscreenElement||document.webkitFullscreenElement;}
function fitScene(){if(!fullActive){canvas.style.removeProperty('width');canvas.style.removeProperty('height');return;}const r=mapWrap.getBoundingClientRect(),side=Math.max(1,Math.min(r.width,r.height));canvas.style.width=side+'px';canvas.style.height=side+'px';}
function fullState(on){if(on){plantingSlot.append($('tools'),$('tree-picker'));}else{toolsAnchor.after($('tools'));treeAnchor.after($('tree-picker'));}fullActive=on;playView.classList.toggle('expanded',on);document.body.classList.toggle('scene-expanded',on);fullButton.setAttribute('aria-pressed',String(on));$('fullscreen-label').textContent=on?'Zurück':'Vollbild';fullButton.title=on?'Vollbild beenden':'Spiel im Vollbild öffnen';cancelGesture();requestAnimationFrame(fitScene);if(!on){window.scrollTo(0,previousScroll);fullButton.focus({preventScroll:true});}}
fullButton.onclick=async()=>{if(fullPending)return;fullPending=true;try{if(fullActive){if(nativeFull()===playView){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);}fullState(false);return;}previousScroll=window.scrollY;setHunting(false);inspect=false;syncExplore();$('inspect').classList.remove('active');$('inspect').textContent='🔎 Natur erkunden';pan=true;$('pan').classList.add('active');$('pan').textContent='✋ Verschieben: AN';fullState(true);try{const request=playView.requestFullscreen||playView.webkitRequestFullscreen;if(request)await request.call(playView);}catch{/* The fixed viewport view stays available when native fullscreen is unsupported or denied. */}}finally{fullPending=false;}};
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{if(nativeFull()===playView)fullState(true);else if(fullActive)fullState(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&fullActive&&!nativeFull()&&!document.querySelector('dialog[open]')){fullState(false);event.preventDefault();}});
new ResizeObserver(fitScene).observe(mapWrap);window.addEventListener('resize',fitScene);window.visualViewport?.addEventListener('resize',fitScene);

function syncCabin(){const b=document.querySelector('[data-tool="cabin"]');if(b)b.hidden=!!state.cabin;$('cabin-demolish').hidden=!state.cabin;if(state.cabin&&tool==='cabin')setTool('meadow');}
$('cabin-close').onclick=()=>$('cabin-dialog').close();
$('cabin-learn').onclick=cabin.learn;
$('cabin-learning-close').onclick=()=>$('cabin-learning').close();
$('cabin-demolish').onclick=()=>{if(!state.cabin||!confirm('Die Jagdhütte abreißen? Danach kannst du sie an einer anderen Stelle neu bauen.'+(window.RevierDogs.kennels(state).some(k=>k.x!==null)?' Deine Hundehütten werden eingepackt. Gekaufte Hunde bleiben erhalten; stelle ihre Hütten anschließend wieder bei der neuen Jagdhütte auf.':'')))return;const oldCabin=state.cabin,oldDogs=structuredClone(state.adventure.dogs);cabin.demolish(state);if(!persist()){state.cabin=oldCabin;state.adventure.dogs=oldDogs;render();notify('Speichern nicht möglich. Die Hütten bleiben an ihrem bisherigen Platz.');return;}render();notify('Jagdhütte abgerissen. Der Bauknopf ist wieder verfügbar.');};
function syncStarter(){
 $('starter-intro').hidden=true;
 try{$('starter-restore').hidden=!(family?activeProfile().beforeMap:localStorage.getItem(STARTER_BACKUP));}catch{$('starter-restore').hidden=true;}
}
function backUpMap(){
 const backup={version:1,state:family?profiles.pack(state):state,viewX,viewY};
 if(family)return {beforeMap:backup};
 localStorage.setItem(STARTER_BACKUP,JSON.stringify(backup));
 return {};
}
function openStarter(){
 starter.preview($('starter-preview'));$('starter-status').textContent='';
 (nativeFull()||document.body).append($('starter-dialog'));$('starter-dialog').showModal();
}
function applyStarter(){
 if(storageBlocked){$('starter-status').textContent=storageError;return;}
 const previous=state,oldX=viewX,oldY=viewY;
 if(!starter.isEmpty(previous)&&!confirm('Das Beispielrevier ersetzt den aktuellen Spielstand einschließlich seiner Wertung. Der bisherige Stand wird gesichert und kann wiederhergestellt werden. Fortfahren?'))return;
 let details;
 try{details=backUpMap();}
 catch{$('starter-status').textContent='Der bisherige Spielstand konnte nicht gesichert werden. Bitte zuerst exportieren. Dein Revier bleibt erhalten.';return;}
 const map=starter.layout(),next=fresh();next.tiles=map.tiles;next.trees=map.trees;next.month=map.month;next.skyHours=10;next.starterChoice='example';
 next.treePlanted=next.trees.map(id=>id?next.month-360:null);
 if(family)window.RevierKids.toggle(next,window.RevierKids.state(previous).enabled);
 world.ensure(next);forest.ensure(next);armory.ensure(next);eco.invalidate(next);
 const caps=eco.capacities(next),initial={deer:6,hare:4,fox:2,boar:3,stockente:4,eichhornchen:4,fasan:2,dachs:1,damwild:2,waschbaer:1,biber:1,fischotter:1,graureiher:1};
 for(const a of eco.species)next.populations[a.kind]=Math.min(caps[a.kind],eco.balancedCount(a.kind,initial[a.kind]||0));
 state=next;populateActors();
 const first=state.animals.find(a=>a.kind==='deer'),locations=eco.locations(state,'deer');
 if(first&&locations.length){const rank=i=>Math.hypot(i%N-108,Math.floor(i/N)-96)+(['flowers','field','meadow'].includes(state.tiles[i])?0:6);const i=locations.reduce((best,i)=>rank(i)<rank(best)?i:best,locations[0]);first.x=i%N+.5;first.y=Math.floor(i/N)+.5;}
 viewX=map.origin.x-V/(S*zoom)/2;viewY=map.origin.z-V/(S*zoom)/2;clampView();
 if(!persist({details})){state=previous;viewX=oldX;viewY=oldY;render();$('starter-status').textContent='Das Beispielrevier konnte nicht gespeichert werden. Dein bisheriges Revier bleibt erhalten.';return;}
 window.RevierAdventureUI.cancelPlacement();setHunting(false);render();updateView();$('starter-dialog').close();
 notify('Beispielrevier geladen: '+map.developed.toLocaleString('de-DE')+' gestaltete Felder (15 %), September und passende Tiere.');
}
$('starter-intro-open').onclick=openStarter;$('starter-open').onclick=openStarter;
$('starter-close').onclick=()=>$('starter-dialog').close();$('starter-apply').onclick=applyStarter;
$('starter-empty').onclick=()=>{state.starterChoice='empty';const saved=persist();syncStarter();notify(saved?'Leeres Revier gewählt. Die Beispielkarte bleibt unter Simulation verfügbar.':'Auswahl gilt für diese Sitzung; Speichern ist blockiert.');};
$('starter-restore').onclick=()=>{
 let backup,next;
 try{
  backup=family?activeProfile().beforeMap:JSON.parse(localStorage.getItem(STARTER_BACKUP));
  next=readWorld(family?profiles.unpack(backup.state):backup.state);
 }catch{notify('Keine gültige Sicherung vor der Beispielkarte gefunden.');return;}
 if(!confirm('Den gesicherten Spielstand vor der Beispielkarte wiederherstellen?'))return;
 const view=[backup.viewX,backup.viewY].every(Number.isFinite)?[backup.viewX,backup.viewY]:undefined;
 if(!replaceWorld(next,{view})){notify('Wiederherstellen konnte nicht gespeichert werden. Der aktuelle Stand bleibt erhalten.');return;}
 notify('Vorheriges Revier einschließlich Wertung wiederhergestellt.');
};
const toolSymbols=Object.fromEntries(['meadow','water','path','cabin'].map(kind=>[kind,window.RevierMapSymbols.svg(kind)]));
$('tools').innerHTML=TYPES.map(t=>`<button type="button" data-tool="${t[0]}" title="${t[2]}" aria-label="${t[2]}" aria-pressed="false"><span class="tool-art art-${t[0]}" aria-hidden="true">${toolSymbols[t[0]]||''}</span>${t[2]}</button>`).join('')+`<button type="button" data-tool="cabin" title="Jagdhütte bauen" aria-label="Jagdhütte bauen" aria-pressed="false"><span class="tool-art art-cabin" aria-hidden="true">${toolSymbols.cabin}</span> Jagdhütte bauen</button>`;function setTool(t){window.RevierAdventureUI?.cancelPlacement();setHunting(false);pan=false;$('pan').classList.remove('active');$('pan').textContent='✋ Karte verschieben';inspect=false;syncExplore();$('inspect').classList.remove('active');$('inspect').textContent='🔎 Natur erkunden';tool=t;$('tree-picker').hidden=!selectedTrees[t];if(selectedTrees[t]){$('tree-select').replaceChildren();for(const a of trees.species.filter(a=>a.type===t)){const o=document.createElement('option');o.value=a.id;o.textContent=a.name;$('tree-select').append(o);}$('tree-select').value=selectedTrees[t];}document.querySelectorAll('[data-tool]').forEach(b=>{b.classList.toggle('active',b.dataset.tool===tool);b.setAttribute('aria-pressed',String(b.dataset.tool===tool))})}document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));setTool(tool);$('tree-select').onchange=()=>{selectedTrees[tool]=$('tree-select').value;notify('Pflanzen: '+trees.byId[selectedTrees[tool]].name);};$('month-open').onclick=()=>window.RevierCalendar.open([state.month],0);
function showWorld(next,view=[viewX,viewY]){
 window.RevierExpedition?.close({discard:true});
 state=next;[viewX,viewY]=view;clampView();
 locomotion.clear();actors=[];drawnActors=[];groundKey='';
 $('quiz').replaceChildren();setTool('deciduous');render();updateView();
 window.RevierLocalSave.loaded(true);
}
function replaceWorld(next,{view,details,recover=false}={}){
 const previous=state,wasBlocked=storageBlocked;
 if(recover){storageBlocked=false;}
 state=next;
 if(!persist({view,details})){
  state=previous;storageBlocked=wasBlocked||storageBlocked;render();
  return false;
 }
 showWorld(next,view);
 return true;
}
function selectPlayer(index){
 if(family?.active===index)return true;
 const profile=family?.profiles[index];
 let next;
 try{next=readWorld(profiles.unpack(profile.state));}
 catch{storageError='Das Revier für diesen Namen konnte nicht geladen werden.';return false;}
 if(!persist({active:index}))return false;
 showWorld(next,profile.view);
 return true;
}
function addPlayer(rawName){
 if(storageBlocked)return false;
 const name=profiles.cleanName(rawName);
 if(!name||name.length>profiles.MAX_NAME_LENGTH){
  storageError='Gib einen Namen mit bis zu '+profiles.MAX_NAME_LENGTH+' Zeichen ein.';
  return false;
 }
 if(!family){
  const first={name};
  // Keep the old storage keys available to copies of the game opened before this update.
  try{
   const backup=JSON.parse(localStorage.getItem(STARTER_BACKUP));
   if(backup?.state)first.beforeMap={...backup,state:profiles.pack(backup.state)};
  }catch{}
  try{
   const backup=JSON.parse(localStorage.getItem(TRANSFER_BACKUP));
   if(backup)first.beforeTransfer=profiles.pack(backup);
  }catch{}
  const saved=persist({group:{format:profiles.KEY,active:0,profiles:[first]}});
  if(saved)window.RevierLocalSave.loaded(true);
  return saved;
 }
 const index=family.profiles.findIndex(profile=>profiles.nameKey(profile.name)===profiles.nameKey(name));
 if(index>=0)return selectPlayer(index);
 const next=fresh(),center=N/2-V/(S*zoom)/2,view=[center,center];
 next.starterChoice='empty';next.lastSavedAt=Date.now();
 window.RevierKids.toggle(next,false);world.ensure(next);forest.ensure(next);
 const group={...family,profiles:[...family.profiles,{name,state:profiles.pack(next),view}]};
 if(!persist({group,active:group.profiles.length-1}))return false;
 showWorld(next,view);
 return true;
}
$('next').onclick=()=>advance(1);
$('year').onclick=()=>advance(12);
$('save').onclick=()=>window.RevierLocalSave.save('manual');
$('load').onclick=()=>{
 try{
  const source=readSaveSource(),loaded=readSavedWorld(source);
  saveSource=source;family=loaded.group;storageBlocked=false;storageError='';
  showWorld(loaded.state,loaded.view);
  notify('Spielstand geladen.'+(migrationRemoved?' '+migrationRemoved+' Tiere sind bei der Umstellung auf passende Bestände abgewandert.':''));
  migrationRemoved=0;
 }catch{window.RevierLocalSave.loaded(false);notify('Kein gültiger Spielstand vorhanden.');}
};
$('reset').onclick=()=>{
 if(storageBlocked&&saveSource.key===profiles.KEY){notify(storageError);return;}
 if(!confirm('Neue leere Karte starten? Dein aktuelles Revier und dein Fortschritt werden ersetzt. Eine Sicherung wird angelegt.'))return;
 let details;
 try{details=backUpMap();}
 catch{notify('Der bisherige Spielstand konnte nicht gesichert werden. Die Karte bleibt erhalten.');return;}
 const next=fresh(),center=N/2-V/(S*zoom)/2;next.starterChoice='empty';
 if(family)window.RevierKids.toggle(next,window.RevierKids.state(state).enabled);
 if(!replaceWorld(next,{details,view:[center,center],recover:true})){
  notify('Die neue Karte konnte nicht gespeichert werden. Dein bisheriges Revier bleibt erhalten.');return;
 }
 $('local-save-status').textContent='Neue leere Karte lokal gespeichert · '+new Date(state.lastSavedAt).toLocaleString('de-DE');
 notify('Neue leere Karte gestartet.');
};
$('export').onclick=()=>{
 let data;
 try{
  if(storageBlocked)data=localStorage.getItem(saveSource.key);
  else data=family?JSON.stringify(snapshotFamily(family,family.active,{},[viewX,viewY])):JSON.stringify(state,null,2);
  if(!data)throw Error();
 }catch{notify('Die gespeicherten Rohdaten sind gerade nicht lesbar. Bitte den Browser geöffnet lassen.');return;}
 const blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='revier-spielstand.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('import').onchange=async event=>{
 const input=event.target,file=input.files[0],original=state;
 if(!file)return;
 try{
  if(file.size>8000000){notify('Datei ist zu groß.');return;}
  const data=JSON.parse(await file.text());
  if(state!==original){notify('Der aktive Spielstand hat gewechselt. Wähle die Datei erneut aus.');return;}
  if(data?.format===profiles.KEY){
   const group=profiles.parse(data),worlds=group.profiles.map(profile=>readWorld(profiles.unpack(profile.state)));
   if(saveSource.bytes!==null&&!confirm('Alle Spielerprofile aus dieser Datei übernehmen? Der bisherige Spielstand wird dabei ersetzt.'))return;
   if(!writeSave(group,profiles.KEY)){notify(storageError);return;}
   family=group;storageBlocked=false;showWorld(worlds[group.active],activeProfile().view);
  }else{
   if(storageBlocked&&saveSource.key===profiles.KEY){notify('Wähle eine Sicherung mit allen Spielerprofilen aus.');return;}
   if(!replaceWorld(readWorld(data),{recover:true})){notify(storageError);return;}
  }
  notify('Spielstand importiert.'+(migrationRemoved?' '+migrationRemoved+' Tiere sind bei der Umstellung auf passende Bestände abgewandert.':''));
  migrationRemoved=0;
 }catch{notify('Ungültiger Spielstand.');}
 finally{input.value='';}
};
RevierTransfer.init({
 snapshot:()=>{if(!persist())throw Error('Speichern fehlgeschlagen');return JSON.stringify(state);},
 prepare:raw=>{const next=readWorld(JSON.parse(raw));world.ensure(next);forest.ensure(next);armory.ensure(next);study.ensure(next);return next;},
 summary:s=>{const months=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];return months[s.month%12]+' · Jahr '+(1+Math.floor(s.month/12))+' · '+Object.values(s.populations).reduce((a,b)=>a+b,0)+' Tiere · '+s.tiles.filter(t=>t!=='meadow').length+' gestaltete Felder';},
 hasBackup:()=>family?!!activeProfile().beforeTransfer:!!localStorage.getItem(TRANSFER_BACKUP),
 apply:next=>{
  if(storageBlocked)throw Error(storageError);
  const details=family?{beforeTransfer:profiles.pack(state)}:{};
  if(!family)localStorage.setItem(TRANSFER_BACKUP,JSON.stringify(state));
  if(!replaceWorld(next,{details}))throw Error(storageError);
 },
 restore:()=>{
  const raw=family?profiles.unpack(activeProfile().beforeTransfer):JSON.parse(localStorage.getItem(TRANSFER_BACKUP));
  if(!replaceWorld(readWorld(raw)))throw Error(storageError);
 }
});
armory.init({getState:()=>state,persist});window.RevierLearning.init({isLearning:()=>learning,notify});study.init({getState:()=>state,isLearning:()=>learning,persist,notify,startSearch:()=>{if(!inspect)$('inspect').click();notify('Spurensuche aktiv: Markierte Spuren auf der Karte antippen oder im Feldnotizbuch öffnen.');},focusTrace:t=>{viewX=t.x-V/(S*zoom)/2;viewY=t.y-V/(S*zoom)/2;clampView();draw();updateView();}});
window.RevierGame={
 getState:()=>state, origin:()=>({x:viewX+V/(S*zoom)/2,z:viewY+V/(S*zoom)/2}),
 buildTool:()=>tool,
 persist, notify, render, valid, storageInfo:()=>({blocked:storageBlocked,error:storageError,startupLoaded}),
 getPlayers:()=>({names:family?.profiles.map(profile=>profile.name)||[],active:family?.active??-1}),
 addPlayer,selectPlayer,
 preparePlacement:()=>{cancelGesture();setTool('meadow');},
 tick:(seconds,hunter)=>{const startled=window.RevierWildlifeAwareness?.startleWildlife(state,hunter)||[];if(startled.length)notify(startled.length+' Tier(e) haben dich bemerkt und flüchten.');stepTime(seconds);life.step(state);visitors.step(state,seconds);stepAnimals(seconds);stepFlight(seconds);return startled.length;},
 shoot:(id,x,z,onMiss)=>{if(!window.RevierExpedition?.active){notify('Nutze auf der Karte „Gewehr nehmen“ und tippe auf ein Tier oder starte die 3D-Jagdansicht.');return false;}const a=state.animals.find(a=>a.id===id);resolveShot(a?{actor:a,kind:a.kind,wx:a.x,wy:a.y}:null,x,z,onMiss);},
 observe:id=>{const a=state.animals.find(a=>a.id===id);if(!a)return 'Kein Tier anvisiert.';const spec=eco.byKind[a.kind];if(!learning)return spec.name+' · Jagdschein-Lernmodus ausgeschaltet.';study.observe(a,locomotion.get(id)?.behavior||'rest');const r=window.RevierHuntingClock.check(a,state);return spec.name+' · '+r.label+' · '+(r.open?'Jagdzeit und Tageszeit passend':r.nightForbidden?'Nachtjagdverbot':'Keine offene Jagdzeit')+' · '+r.period;},
 focus:(x,z)=>{viewX=x-V/(S*zoom)/2;viewY=z-V/(S*zoom)/2;clampView();render();updateView();},
 prepare:()=>{cancelGesture();setHunting(false);persist();},
};
window.RevierAdventureUI.init(window.RevierGame);window.RevierWardrobeUI.init(window.RevierGame);window.RevierWorkshopUI.init(window.RevierGame);window.RevierFieldGuide.init(window.RevierGame);window.RevierDogsUI.init(window.RevierGame);window.RevierFishingUI.init(window.RevierGame);window.RevierKidsUI.init(window.RevierGame);window.RevierBuilderMap.init(window.RevierGame);window.RevierCodeConsole.init(window.RevierGame);window.RevierLocalSave.init(window.RevierGame);window.RevierHomesteadUI.init(window.RevierGame);window.RevierBuildInventoryUI.init(window.RevierGame);
 if(storageError){notify(storageError);$("local-save-status").textContent=storageError;}
window.RevierBeforeUpdate=()=>window.RevierLocalSave.save('lifecycle');
clampView();render();updateView();if(balanceAdjusted){const saved=persist();notify('Update 0.50: Rehwild, Hasen und Stockenten einmalig um rund 20 % reduziert. Wildschwein, Fuchs und Fischotter wandern bei passendem Lebensraum häufiger zu.'+(saved?'':' Bitte sichere deinen Spielstand per Export; Speichern ist blockiert.'));}if(learning)showSpecies('reh');if(migrationRemoved){const n=migrationRemoved;migrationRemoved=0;const saved=persist();notify('Update 0.13: '+n+' Tiere sind bei der Umstellung auf passende Bestände abgewandert.'+(saved?'':' Bitte Spielstand exportieren; Browserspeicher ist voll.'));}})();
