/* One kennel per dog and five pets share the existing wallet and save file. */
(root=>{'use strict';
const N=212,PRICE=100,RADIUS=3,BARE=['meadow','flowers','field','path'];
const catalog=[
 {id:'dalmatian',name:'Dalmatiner',coat:0xf0eee4,accent:0x292c2b,collar:0xb24e3c},
 {id:'golden',name:'Golden Retriever',coat:0xc79548,accent:0xe9c885,collar:0x456d53},
 {id:'shepherd',name:'Schäferhund',coat:0xa97a47,accent:0x302f2a,collar:0xa85c3c},
 {id:'labrador',name:'Labrador',coat:0x343936,accent:0x65685e,collar:0xd9a74f},
 {id:'dachshund',name:'Dackel',coat:0x985e34,accent:0x593b2b,collar:0x447f87}
];
const byId=Object.assign(Object.create(null),Object.fromEntries(catalog.map(d=>[d.id,d])));
// Keep the first kennel field compatible with old saves; additional kennels have stable slots.
function defaults(a){
 if(a.dogs===undefined)a.dogs={version:2,kennel:{owned:false,x:null,z:null},extraKennels:[],legacyExtra:0,owned:[],active:null};
 else if(a.dogs?.version===1){const d=a.dogs;d.version=2;d.legacyExtra=Math.max(0,d.owned.length-1);d.extraKennels=Array.from({length:d.legacyExtra},()=>({x:null,z:null}));}
 if(a.dogs.names===undefined)a.dogs.names={};return a;
}
function state(s){return defaults(root.RevierAdventure.ensure(s)).dogs;}
function kennels(s){const d=s.adventure?.dogs;return d?.kennel?.owned?[d.kennel,...(d.extraKennels||[])]:[];}
function home(s,id){const d=s.adventure?.dogs,index=d?.owned.indexOf(id);return index>=0?kennels(s)[index]||null:null;}
function ready(s,id){const d=s.adventure?.dogs,k=id===undefined?d?.kennel:home(s,id);return !!k&&k.x!==null&&k.z!==null&&!!s.cabin;}
function pending(s){return kennels(s).findIndex(k=>k.x===null);}
function conflicts(s,x,z){return kennels(s).some(k=>k.x!==null&&x===k.x&&(z===k.z||z===k.z+1));}
function site(s,x,z,index=0){
 const c=s.cabin;if(root.RevierHomestead?.contains(s,x,z)||!c||!Number.isInteger(x)||!Number.isInteger(z)||x<0||x>=N||z<0||z>=N-1||Math.hypot(x-c.x,z-c.z)>RADIUS)return false;
 const h=s.adventure?.highseat,q=s.adventure?.quad,fires=s.adventure?.workshop?.campfires||[];
 for(const row of [z,z+1]){
  if(!BARE.includes(s.tiles[row*N+x])||(root.RevierBridges?.height(s,x+.5,row+.5)||0)>.01)return false;
  if(kennels(s).some((k,i)=>i!==index&&k.x!==null&&k.x===x&&(k.z===row||k.z+1===row)))return false;
  if(x===c.x&&(row===c.z||row===c.z+1)||h&&h.x!==null&&x===h.x&&(row===h.z||row===h.z+1)||fires.some(f=>f.x===x&&f.z===row))return false;
  if(q&&q.x!==null&&(root.RevierAdventure.quadFootprint?.(q.x,q.z,q.yaw)||[q]).some(p=>Math.floor(p.x)===x&&Math.floor(p.z)===row))return false;
 }
 return true;
}
function valid(s){
 const d=s.adventure?.dogs;if(d===undefined)return true;
 if(!d||Array.isArray(d)||![1,2].includes(d.version)||!d.kennel||Array.isArray(d.kennel)||typeof d.kennel.owned!=='boolean'||!Array.isArray(d.owned)||d.owned.length>catalog.length||new Set(d.owned).size!==d.owned.length||!d.owned.every(id=>typeof id==='string'&&Object.hasOwn(byId,id))||d.active!==null&&(typeof d.active!=='string'||!d.owned.includes(d.active)))return false;
 if(d.names!==undefined&&(!d.names||typeof d.names!=='object'||Array.isArray(d.names)||!Object.entries(d.names).every(([id,name])=>d.owned.includes(id)&&validName(name))))return false;
 if(!d.kennel.owned&&(d.owned.length||d.active!==null))return false;
 if(d.version===2&&(!Array.isArray(d.extraKennels)||d.extraKennels.length>4||!Number.isInteger(d.legacyExtra)||d.legacyExtra<0||d.legacyExtra>Math.max(0,d.owned.length-1)||d.legacyExtra>d.extraKennels.length||!d.kennel.owned&&(d.extraKennels.length||d.legacyExtra)||d.owned.length>kennels(s).length))return false;
 const list=d.kennel.owned?kennels(s):[d.kennel];
 return list.every((k,i)=>k&&typeof k==='object'&&!Array.isArray(k)&&(k.x===null||k.z===null?k.x===null&&k.z===null:d.kennel.owned&&site(s,k.x,k.z,i)));
}
function cost(s){const d=s.adventure?.dogs;return d?PRICE*((d.kennel?.owned?1:0)+(d.extraKennels?.length||0)-(d.legacyExtra||0)+(d.owned?.length||0)):0;}
function buyKennel(s,expected){const a=root.RevierAdventure.ensure(s),d=state(s);if(expected!==undefined&&expected!==kennels(s).length)return {ok:false,reason:'Diese Hundehütte wurde bereits gekauft. Wähle die nächste freie Hütte.'};if(kennels(s).length>=catalog.length)return {ok:false,reason:'Du besitzt bereits fünf Hundehütten – eine für jede Rasse.'};if(a.wallet.balance<PRICE)return {ok:false,reason:'Eine Hundehütte kostet 100 Taler.'};a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;if(!d.kennel.owned)d.kennel.owned=true;else d.extraKennels.push({x:null,z:null});return {ok:true,index:kennels(s).length-1};}
function place(s,x,z,index){const d=state(s),slot=index===undefined?(pending(s)>=0?pending(s):0):index,k=kennels(s)[slot];if(!Number.isInteger(slot)||!k)return {ok:false,reason:'Kaufe zuerst eine Hundehütte im Shop.'};if(!site(s,x,z,slot))return {ok:false,reason:'Wähle freies Land höchstens 30 Spielmeter von der Jagdhütte entfernt. Vor jeder Hundehütte bleibt ein freies Feld; Hütten und andere Bauwerke dürfen sich nicht überschneiden.'};k.x=x;k.z=z;return {ok:true};}
function pack(s){for(const k of kennels(s)){k.x=null;k.z=null;}}
function buyDog(s,id){
 const a=root.RevierAdventure.ensure(s),d=state(s);if(typeof id!=='string'||!Object.hasOwn(byId,id))return {ok:false,reason:'Diese Hunderasse ist nicht verfügbar.'};
 if(d.owned.includes(id))return {ok:true,duplicate:true};const k=kennels(s)[d.owned.length];if(!s.cabin||!k||k.x===null)return {ok:false,reason:'Jeder Hund braucht eine eigene Hundehütte. Kaufe eine weitere Hütte und stelle sie nahe der Jagdhütte auf.'};if(a.wallet.balance<PRICE)return {ok:false,reason:'Ein Hund kostet 100 Taler.'};
 a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;d.owned.push(id);if(d.active===null)d.active=id;return {ok:true};
}
function validName(value){return typeof value==='string'&&value===value.trim()&&Array.from(value).length>=1&&Array.from(value).length<=24&&!/[\u0000-\u001f\u007f]/.test(value);}
function name(s,id){return s.adventure?.dogs?.names?.[id]||byId[id]?.name||'Hund';}
function rename(s,id,value){const d=state(s);if(!d.owned.includes(id))return {ok:false,reason:'Kaufe zuerst diesen Hund.'};const text=typeof value==='string'?value.trim():'';if(!validName(text))return {ok:false,reason:'Wähle einen Namen mit 1 bis 24 Zeichen ohne Zeilenumbrüche.'};d.names[id]=text;return {ok:true};}
function select(s,id){const d=state(s);if(id!==null&&(!ready(s,id)||!d.owned.includes(id)))return {ok:false,reason:'Stelle zuerst die eigene Hundehütte dieses Hundes auf.'};d.active=id;return {ok:true};}
function active(s){const d=state(s);return ready(s,d.active)?byId[d.active]||null:null;}
function residents(s){const d=state(s),following=active(s)?.id;return d.owned.filter(id=>id!==following&&ready(s,id)).map(id=>({id,home:home(s,id)}));}
function blocks(s,x,z){return kennels(s).some(k=>k.x!==null&&Math.abs(x-k.x-.5)<.39&&Math.abs(z-k.z-.5)<.39);}
function protectsTile(s,index,type){
 const list=kennels(s);if(!list.some(k=>k.x!==null&&Math.abs(index%N-k.x)<=1&&Math.abs(Math.floor(index/N)-k.z)<=2))return false;
 const old=s.tiles[index];s.tiles[index]=type;try{return list.some((k,i)=>k.x!==null&&!site(s,k.x,k.z,i));}finally{s.tiles[index]=old;}
}
function walkable(s,x,z){return [[0,0],[-.10,-.10],[-.10,.10],[.10,-.10],[.10,.10]].every(([dx,dz])=>root.RevierAdventure.land(s,x+dx,z+dz));}
function segment(s,a,b){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1));for(let i=1;i<=n;i++)if(!walkable(s,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;}
function nearest(s,p,origin=p){
 const spots=[];if(walkable(s,p.x,p.z))spots.push(p);
 for(const radius of [.25,.5,.75,1,1.5])for(let n=0;n<12;n++){const angle=n*Math.PI/6,q={x:p.x+Math.cos(angle)*radius,z:p.z+Math.sin(angle)*radius};if(walkable(s,q.x,q.z))spots.push(q);}
 return spots.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)+.1*Math.hypot(a.x-origin.x,a.z-origin.z)-Math.hypot(b.x-p.x,b.z-p.z)-.1*Math.hypot(b.x-origin.x,b.z-origin.z))[0]||null;
}
// Small, bounded half-tile A* searches handle tree trunks and routes around water.
function route(s,start,goal){
 const node=p=>{const choices=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const x=Math.round(p.x*2)+dx,z=Math.round(p.z*2)+dz,q={x:x/2,z:z/2};if(walkable(s,q.x,q.z)&&segment(s,p,q))choices.push({x,z,score:Math.hypot(p.x-q.x,p.z-q.z)});}return choices.sort((a,b)=>a.score-b.score)[0];};
 const a=node(start),b=node(goal);if(!a||!b)return [];
 const key=(x,z)=>x+','+z,target=key(b.x,b.z),first={...a,g:0,f:0,parent:null},open=[first],seen=new Map([[key(a.x,a.z),first]]),closed=new Set();let visits=0;
 while(open.length&&visits++<1200){open.sort((a,b)=>b.f-a.f);const n=open.pop(),k=key(n.x,n.z);if(closed.has(k))continue;
  if(k===target){const path=[goal];for(let p=n;p;p=p.parent)path.unshift({x:p.x/2,z:p.z/2});return path;}
  closed.add(k);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dz)continue;const x=n.x+dx,z=n.z+dz,k=key(x,z);if(closed.has(k)||Math.abs(x-a.x)>36||Math.abs(z-a.z)>36||!walkable(s,x/2,z/2)||!segment(s,{x:n.x/2,z:n.z/2},{x:x/2,z:z/2}))continue;
   const g=n.g+Math.hypot(dx,dz),old=seen.get(k);if(old&&old.g<=g)continue;const next={x,z,g,f:g+Math.hypot(x-b.x,z-b.z),parent:n};seen.set(k,next);open.push(next);
  }
 }
 return [];
}
function followGoal(s,p,yaw,side){
 const forward={x:Math.sin(yaw),z:-Math.cos(yaw)},right={x:Math.cos(yaw),z:Math.sin(yaw)};
 for(const sign of [side,-side]){const goal={x:p.x+right.x*sign*.60+forward.x*.12,z:p.z+right.z*sign*.60+forward.z*.12};if(walkable(s,goal.x,goal.z))return goal;}
 return nearest(s,{x:p.x-forward.x*.72,z:p.z-forward.z*.72},p);
}
function createFollower(s,p,yaw=0){const goal=followGoal(s,p,yaw,1);return goal?{...goal,yaw,side:1,elapsed:0,phase:0,route:[],cooldown:0,lastPlayer:{...p},moving:false}:null;}
function stepFollower(s,f,p,yaw,seconds,{boat=false,perched=false}={}){
 if(!f||!Number.isFinite(seconds)||seconds<=0)return f;const dt=Math.min(.1,seconds),travelled=Math.hypot(p.x-f.lastPlayer.x,p.z-f.lastPlayer.z);f.lastPlayer={...p};f.cooldown=Math.max(0,f.cooldown-dt);
 if(travelled>.0001&&!boat&&!perched)f.elapsed+=dt;f.side=Math.floor(f.elapsed/12)%2?-1:1;
 const h=s.adventure?.highseat,goal=boat?{x:f.x,z:f.z}:perched&&h?.x!==null?nearest(s,{x:h.x+.5,z:h.z+1.4}):followGoal(s,p,yaw,f.side);f.moving=false;
 if(!goal||Math.hypot(goal.x-f.x,goal.z-f.z)<.025)return f;
 const origin={x:f.x,z:f.z};let next;
 if(segment(s,origin,goal)){f.route=[];next=goal;}
 else{
  if(f.cooldown===0){f.route=route(s,origin,goal);f.cooldown=.7;}
  while(f.route.length&&Math.hypot(f.route[0].x-f.x,f.route[0].z-f.z)<.12)f.route.shift();next=f.route[0];
 }
 if(!next)return f;const dx=next.x-f.x,dz=next.z-f.z,distance=Math.hypot(dx,dz),speed=Math.hypot(p.x-f.x,p.z-f.z)>1.5?5:2,amount=Math.min(distance,speed*dt,distance*(1-Math.exp(-dt*10))),q={x:f.x+dx/distance*amount,z:f.z+dz/distance*amount};
 if(segment(s,origin,q)){f.x=q.x;f.z=q.z;const angle=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(angle-f.yaw),Math.cos(angle-f.yaw));f.yaw+=delta*Math.min(1,dt*9);f.phase+=amount*18;f.moving=amount>.001;}else{f.route=[];}
 return f;
}
function yardPoint(s,k,n){
 for(let j=0;j<20;j++){const a=(n+j)*2.399963,rad=.5+((n+j)%5)*.12,p={x:k.x+.5+Math.cos(a)*rad,z:k.z+1.25+Math.sin(a)*rad*.65};if(walkable(s,p.x,p.z)&&Math.hypot(p.x-(k.x+.5),p.z-(k.z+.5))<=1.8)return p;}
 return null;
}
function createResident(s,id){const k=home(s,id);if(!ready(s,id))return null;const p=yardPoint(s,k,catalog.findIndex(d=>d.id===id)*7);return p?{...p,yaw:0,phase:0,moving:false,elapsed:0,sequence:0,target:null,homeKey:k.x+','+k.z}:null;}
function stepResident(s,f,id,seconds){
 if(!f||!ready(s,id)||!Number.isFinite(seconds)||seconds<=0)return f;const k=home(s,id),dt=Math.min(.1,seconds);f.moving=false;f.elapsed-=dt;
 if(f.elapsed<=0){const target=yardPoint(s,k,++f.sequence+catalog.findIndex(d=>d.id===id)*7);f.target=target&&segment(s,f,target)?target:null;f.elapsed=3+(f.sequence%4);}
 const t=f.target;if(!t)return f;const dx=t.x-f.x,dz=t.z-f.z,d=Math.hypot(dx,dz);if(d<.04){f.target=null;return f;}const amount=Math.min(d,.35*dt),p={x:f.x+dx/d*amount,z:f.z+dz/d*amount};if(segment(s,f,p)&&Math.hypot(p.x-k.x-.5,p.z-k.z-.5)<=1.8){f.x=p.x;f.z=p.z;f.yaw=Math.atan2(-dx,-dz);f.phase+=amount*18;f.moving=true;}else f.target=null;return f;
}
root.RevierDogs={PRICE,RADIUS,catalog,byId,defaults,state,name,rename,kennels,home,pending,residents,createResident,stepResident,ready,valid,cost,buyKennel,place,pack,buyDog,select,active,site,conflicts,blocks,protectsTile,walkable,segment,route,createFollower,stepFollower};
})(typeof window==='undefined'?globalThis:window);
