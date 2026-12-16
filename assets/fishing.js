/* Wall-clock float fishing: 5–120 real seconds, then a 20-second bite window. */
(root=>{'use strict';
const N=212,PRICE=100,MIN_WAIT=5000,MAX_WAIT=120000,NO_BITE_CHANCE=1/15,BITE_WINDOW=20000,LIMIT=1e9;
const species=[
 {id:'perch',name:'Flussbarsch',color:'#77955c',fin:'#c37942',shape:'perch'},
 {id:'roach',name:'Rotauge',color:'#b8bca9',fin:'#c76a4e',shape:'silver'},
 {id:'bream',name:'Brasse',color:'#9c9b78',fin:'#706d51',shape:'deep'},
 {id:'carp',name:'Karpfen',color:'#b49a56',fin:'#8f7046',shape:'deep'},
 {id:'pike',name:'Hecht',color:'#829269',fin:'#bd975c',shape:'long'},
 {id:'zander',name:'Zander',color:'#8c9d81',fin:'#89885d',shape:'perch'},
 {id:'tench',name:'Schleie',color:'#747d43',fin:'#776343',shape:'deep'},
 {id:'rudd',name:'Rotfeder',color:'#b4b490',fin:'#c9573a',shape:'silver'},
 {id:'eel',name:'Aal',color:'#6e7457',fin:'#9b9f70',shape:'eel'},
 {id:'trout',name:'Regenbogenforelle',color:'#98aaa1',fin:'#9e8e87',shape:'trout'}
];
const byId=Object.assign(Object.create(null),Object.fromEntries(species.map(f=>[f.id,f]))),integer=n=>Number.isSafeInteger(n)&&n>=0&&n<=LIMIT;
const sources=['https://www.dafv.de/service/zahlen-und-fakten-rund-um-das-angeln','https://www.av-nds.de/faqs/welche-fischarten-kommen-im-duemmer-duemmer-see-vor'];
function defaults(a){if(a.fishing===undefined)a.fishing={version:2,rod:false,attempts:0,escaped:0,caught:Object.fromEntries(species.map(f=>[f.id,0])),session:null};else if(a.fishing?.version===1){const f=a.fishing;f.version=2;if(f.session)f.session.biteAt=f.session.started+Math.max(MIN_WAIT,Math.min(MAX_WAIT,f.session.biteAt-f.session.started));}return a;}
function state(s){return defaults(root.RevierAdventure.ensure(s)).fishing;}
function water(s,x,z){return Number.isFinite(x)&&Number.isFinite(z)&&x>=0&&z>=0&&x<N&&z<N&&(root.RevierBridges?.water(s,Math.floor(x),Math.floor(z))??s.tiles[Math.floor(z)*N+Math.floor(x)]==='water')&&!(root.RevierBridges?.axis(s,Math.floor(x),Math.floor(z)));}
function onFoot(s,p){const a=s.adventure;if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||a?.boat?.aboard||a?.quad?.aboard||a?.highseat?.occupied||a?.homestead?.active)return false;return root.RevierAdventure.land(s,p.x,p.z)&&!(root.RevierBridges?.height(s,p.x,p.z)>.02);}
function spot(s,p,yaw=0){
 if(!onFoot(s,p))return null;const tx=Math.floor(p.x),tz=Math.floor(p.z),choices=[];
 for(const [dx,dz]of [[-1,0],[1,0],[0,-1],[0,1]]){const x=tx+dx,z=tz+dz;if(!water(s,x+.5,z+.5))continue;
  const edge=dx?(dx>0?x:tx):dz>0?z:tz,distance=dx?Math.abs(p.x-edge):Math.abs(p.z-edge);if(distance>.7)continue;
  const float={x:x+.5,z:z+.5};for(let step=.5;step<=2;step+=.5){const next={x:x+.5+dx*step,z:z+.5+dz*step};if(!water(s,next.x,next.z))break;float.x=next.x;float.z=next.z;}const angle=Math.atan2(float.x-p.x,-(float.z-p.z)),turn=Math.abs(Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw)));choices.push({...float,turn});
 }
 return choices.sort((a,b)=>a.turn-b.turn)[0]||null;
}
function valid(s){
 const f=s.adventure?.fishing;if(f===undefined)return true;if(!f||Array.isArray(f)||![1,2].includes(f.version)||typeof f.rod!=='boolean'||!integer(f.attempts)||!integer(f.escaped)||!f.caught||Array.isArray(f.caught)||Object.keys(f.caught).length!==species.length||!species.every(p=>integer(f.caught[p.id])))return false;
 const total=Object.values(f.caught).reduce((a,b)=>a+b,0);if(total+f.escaped+(f.session!==null?1:0)>f.attempts||!f.rod&&(f.attempts||f.escaped||total||f.session!==null))return false;
 const q=f.session;if(q===null)return true;
 return !!q&&!Array.isArray(q)&&f.rod&&q.token===f.attempts&&q.token>0&&Number.isSafeInteger(q.started)&&q.started>=0&&Number.isSafeInteger(q.biteAt)&&q.biteAt-q.started>=(f.version===1?60000:MIN_WAIT)&&q.biteAt-q.started<=(f.version===1?600000:MAX_WAIT)&&(q.fish===null||typeof q.fish==='string'&&Object.hasOwn(byId,q.fish))&&onFoot(s,q.shore)&&water(s,q.float?.x,q.float?.z)&&Math.hypot(q.shore.x-q.float.x,q.shore.z-q.float.z)<=4.5;
}
function cost(s){return s.adventure?.fishing?.rod?PRICE:0;}
function buy(s){const a=root.RevierAdventure.ensure(s),f=state(s);if(f.rod)return {ok:true,duplicate:true};if(a.wallet.balance<PRICE)return {ok:false,reason:'Die Angel kostet 100 Taler.'};a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;f.rod=true;return {ok:true};}
function phase(s,now=Date.now()){const q=state(s).session;return !q?'idle':now<q.biteAt?'waiting':q.fish===null?'empty':now>=q.biteAt+BITE_WINDOW?'escaped':'bite';}
function cast(s,p,yaw=0,now=Date.now(),random=Math.random){
 const f=state(s);if(!f.rod)return {ok:false,reason:'Kaufe zuerst eine Angel im Shop.'};if(f.session)return {ok:false,reason:'Deine Angel ist bereits ausgeworfen.'};const float=spot(s,p,yaw);if(!float)return {ok:false,reason:'Stelle dich zu Fuß direkt ans Ufer, höchstens 7 Spielmeter von der Wasserkante.'};if(f.attempts>=LIMIT)return {ok:false,reason:'Dein Fangbuch ist voll.'};
 const draw=()=>Math.min(.999999999,Math.max(0,Number(random())||0)),wait=MIN_WAIT+Math.floor(draw()*(MAX_WAIT-MIN_WAIT+1)),fish=draw()<NO_BITE_CHANCE?null:species[Math.floor(draw()*species.length)].id;
 f.attempts++;f.session={token:f.attempts,started:Math.floor(now),biteAt:Math.floor(now)+wait,fish,shore:{x:p.x,z:p.z},float:{x:float.x,z:float.z}};return {ok:true};
}
function finish(s,now=Date.now()){const f=state(s),p=phase(s,now);if(!['escaped','empty'].includes(p))return {ok:false};if(p==='escaped')f.escaped++;f.session=null;return {ok:true,phase:p};}
function reel(s,now=Date.now()){
 const f=state(s),p=phase(s,now);if(p!=='bite')return {ok:false,reason:p==='waiting'?'Noch kein Biss. Warte, bis die Pose abtaucht.':p==='escaped'?'Zu spät: Der Fisch hat sich nach 20 Sekunden befreit.':'Gerade ist kein Fisch am Haken.'};
 const id=f.session.fish;f.caught[id]++;f.session=null;return {ok:true,id,name:byId[id].name};
}
function cancel(s){const f=state(s);f.session=null;return {ok:true};}
function svg(id){
 const f=byId[id],eel=f.shape==='eel',deep=f.shape==='deep',long=f.shape==='long',y=deep?36:20,body=eel?'M24 91Q57 33 115 60Q155 82 195 51Q171 105 112 81Q66 59 24 99Z':`M35 70Q79 ${70-y*1.5} 149 ${70-y}Q183 60 193 70Q177 84 149 ${70+y}Q78 ${70+y*1.5} 35 70Z`;
 return `<svg viewBox="0 0 220 140" class="fish-art" data-fish="${id}" aria-hidden="true"><ellipse cx="109" cy="112" rx="85" ry="8" fill="#23493918"/><path d="M45 70L15 43L20 72L15 99Z" fill="${f.fin}" stroke="#4a5947" stroke-width="2"/><path d="M80 53L91 ${deep?20:long?35:25}L128 49L145 35L152 57M90 87L106 112L125 87" fill="${f.fin}" stroke="#4a5947" stroke-width="2"/><path d="${body}" fill="${f.color}" stroke="#4b5c4c" stroke-width="2"/>${f.shape==='trout'?'<path d="M48 72Q111 57 179 70" fill="none" stroke="#be7a91" stroke-width="7" opacity=".8"/>':''}${['perch','trout'].includes(f.shape)?Array.from({length:6},(_,n)=>f.shape==='perch'?`<path d="M${62+n*15} 53L${68+n*15} 84" stroke="#3e5145" stroke-width="4" opacity=".65"/>`:`<circle cx="${60+n*17}" cy="${n%2?62:78}" r="2" fill="#374c44"/>`).join(''):''}<path d="M159 58Q148 70 160 84" fill="none" stroke="#626d54" stroke-width="2"/><circle cx="175" cy="65" r="5" fill="${id==='roach'||id==='tench'?'#d18b4e':'#d6cc96'}"/><circle cx="176" cy="65" r="2.6" fill="#1f322b"/><path d="M187 75L197 72" stroke="#455348" stroke-width="2"/></svg>`;
}
const rodSVG='<svg viewBox="0 0 220 140" aria-hidden="true"><path d="M29 122Q85 38 183 15" fill="none" stroke="#415d42" stroke-width="5"/><path d="M29 122L53 91" stroke="#b58d57" stroke-width="10" stroke-linecap="round"/><circle cx="55" cy="101" r="12" fill="#a9b5a2" stroke="#3b5140" stroke-width="3"/><path d="M183 15L177 96" stroke="#819485" stroke-width="1"/><ellipse cx="177" cy="106" rx="27" ry="6" fill="#78a6af66"/><path d="M177 78V116" stroke="#eee4bf" stroke-width="3"/><ellipse cx="177" cy="101" rx="5" ry="10" fill="#bd5341"/></svg>';
root.RevierFishing={PRICE,MIN_WAIT,MAX_WAIT,NO_BITE_CHANCE,BITE_WINDOW,species,byId,sources,defaults,state,valid,cost,buy,water,onFoot,spot,phase,cast,finish,reel,cancel,svg,rodSVG};
})(typeof window==='undefined'?globalThis:window);
