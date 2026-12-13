/* One purchased kennel and five pets share the existing wallet and save file. */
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
function defaults(a){if(a.dogs===undefined)a.dogs={version:1,kennel:{owned:false,x:null,z:null},owned:[],active:null};return a;}
function state(s){return defaults(root.RevierAdventure.ensure(s)).dogs;}
function ready(s){const k=s.adventure?.dogs?.kennel;return !!k?.owned&&k.x!==null&&k.z!==null&&!!s.cabin;}
function conflicts(s,x,z){const k=s.adventure?.dogs?.kennel;return !!k&&k.x!==null&&x===k.x&&(z===k.z||z===k.z+1);}
function site(s,x,z){
 const c=s.cabin;if(!c||!Number.isInteger(x)||!Number.isInteger(z)||x<0||x>=N||z<0||z>=N-1||Math.hypot(x-c.x,z-c.z)>RADIUS)return false;
 const h=s.adventure?.highseat,q=s.adventure?.quad,fires=s.adventure?.workshop?.campfires||[];
 for(const row of [z,z+1]){
  if(!BARE.includes(s.tiles[row*N+x])||(root.RevierBridges?.height(s,x+.5,row+.5)||0)>.01)return false;
  if(x===c.x&&(row===c.z||row===c.z+1)||h&&h.x!==null&&x===h.x&&(row===h.z||row===h.z+1)||fires.some(f=>f.x===x&&f.z===row))return false;
  if(q&&q.x!==null&&(root.RevierAdventure.quadFootprint?.(q.x,q.z,q.yaw)||[q]).some(p=>Math.floor(p.x)===x&&Math.floor(p.z)===row))return false;
 }
 return true;
}
function valid(s){
 const d=s.adventure?.dogs;if(d===undefined)return true;
 if(!d||Array.isArray(d)||d.version!==1||!d.kennel||Array.isArray(d.kennel)||typeof d.kennel.owned!=='boolean'||!Array.isArray(d.owned)||d.owned.length>catalog.length||new Set(d.owned).size!==d.owned.length||!d.owned.every(id=>typeof id==='string'&&Object.hasOwn(byId,id))||d.active!==null&&(typeof d.active!=='string'||!d.owned.includes(d.active)))return false;
 const k=d.kennel;if(!k.owned&&(d.owned.length||d.active!==null))return false;
 if(k.x===null||k.z===null)return k.x===null&&k.z===null;
 return k.owned&&site(s,k.x,k.z);
}
function cost(s){const d=s.adventure?.dogs;return d?PRICE*((d.kennel?.owned?1:0)+(d.owned?.length||0)):0;}
function buyKennel(s){const a=root.RevierAdventure.ensure(s),d=state(s);if(d.kennel.owned)return {ok:true,duplicate:true};if(a.wallet.balance<PRICE)return {ok:false,reason:'Die Hundehütte kostet 100 Taler.'};a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;d.kennel.owned=true;return {ok:true};}
function place(s,x,z){const d=state(s);if(!d.kennel.owned)return {ok:false,reason:'Kaufe zuerst die Hundehütte im Shop.'};if(!site(s,x,z))return {ok:false,reason:'Wähle freies Land höchstens 30 Spielmeter von der Jagdhütte entfernt. Vor der Hundehütte muss ein freies Feld bleiben; Eingänge, Brücken und andere Bauwerke bleiben frei.'};d.kennel.x=x;d.kennel.z=z;return {ok:true};}
function pack(s){const k=s.adventure?.dogs?.kennel;if(k){k.x=null;k.z=null;}}
function buyDog(s,id){
 const a=root.RevierAdventure.ensure(s),d=state(s);if(typeof id!=='string'||!Object.hasOwn(byId,id))return {ok:false,reason:'Diese Hunderasse ist nicht verfügbar.'};
 if(d.owned.includes(id))return {ok:true,duplicate:true};if(!ready(s))return {ok:false,reason:'Kaufe zuerst die Hundehütte und stelle sie nahe der Jagdhütte auf.'};if(a.wallet.balance<PRICE)return {ok:false,reason:'Ein Hund kostet 100 Taler.'};
 a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;d.owned.push(id);if(d.active===null)d.active=id;return {ok:true};
}
function select(s,id){const d=state(s);if(id!==null&&(!ready(s)||!d.owned.includes(id)))return {ok:false,reason:'Wähle einen gekauften Hund und stelle seine Hundehütte auf.'};d.active=id;return {ok:true};}
function active(s){const d=state(s);return ready(s)?byId[d.active]||null:null;}
function blocks(s,x,z){const k=s.adventure?.dogs?.kennel;return !!k&&k.x!==null&&Math.abs(x-k.x-.5)<.39&&Math.abs(z-k.z-.5)<.39;}
function protectsTile(s,index,type){
 const k=s.adventure?.dogs?.kennel;if(!k||k.x===null||Math.abs(index%N-k.x)>1||Math.abs(Math.floor(index/N)-k.z)>2)return false;
 const old=s.tiles[index];s.tiles[index]=type;try{return !site(s,k.x,k.z);}finally{s.tiles[index]=old;}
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
root.RevierDogs={PRICE,RADIUS,catalog,byId,defaults,state,ready,valid,cost,buyKennel,place,pack,buyDog,select,active,site,conflicts,blocks,protectsTile,walkable,segment,route,createFollower,stepFollower};
})(typeof window==='undefined'?globalThis:window);
