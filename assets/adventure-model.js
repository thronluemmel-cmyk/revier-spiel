/* Persistent learning rewards, seasonal mushroom finds and shoreline-only boats. */
(root=>{'use strict';
const D=root.RevierAdventureData,N=212,LIMIT=1000000000,cache=new WeakMap();
const fungi=Object.fromEntries(D.mushrooms.map(x=>[x.id,x])),tracks=Object.fromEntries(D.tracks.map(x=>[x.id,x])),birds=Object.fromEntries(D.birds.map(x=>[x.id,x]));
const trainerAnimals=new Set(D.trainerAnimals||[]),requestId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{8,100}$/.test(id);
const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<=LIMIT,point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
function empty(){return {version:1,wallet:{balance:0,earned:0,spent:0},stats:{tracks:{answered:0,correct:0},eggs:{answered:0,correct:0},mushroom:{answered:0,correct:0},trainer:{answered:0,correct:0}},trainer:{nextQuestion:1,question:null},nextQuestion:1,question:null,collected:[],finds:{},boat:{owned:false,x:null,z:null,yaw:0,aboard:false}};}
function ensure(s){if(s.adventure===undefined)s.adventure=empty();const a=s.adventure;if(a.codeTalers===undefined)a.codeTalers=0;if(a.stats.exam===undefined)a.stats.exam={answered:0,correct:0};if(a.exam===undefined)a.exam={nextQuestion:1,question:null};if(a.stats.trainer===undefined)a.stats.trainer={answered:0,correct:0};if(a.trainer===undefined)a.trainer={nextQuestion:1,question:null};if(a.trainer.dailyBonus===undefined)a.trainer.dailyBonus={awards:0,lastDay:null};root.RevierCabinPuzzles?.defaults(a);root.RevierWardrobe?.ensure(a);root.RevierHighseat?.defaults(a);root.RevierWorkshop?.defaults(a);root.RevierDogs?.defaults(a);root.RevierKids?.defaults(a,root.RevierKidsUI?.preference?.());root.RevierFishing?.defaults(a);root.RevierHomestead?.defaults(a);if(a.hunt===undefined)a.hunt={baseline:positiveHunts(s),credited:0};return a;}
function validTrainer(a){
 const t=a.trainer,r=a.stats?.trainer;if(t===undefined&&r===undefined)return true;
 if(!t||!r||!integer(r.answered)||!integer(r.correct)||r.correct>r.answered||!Number.isSafeInteger(t.nextQuestion)||t.nextQuestion<1||t.nextQuestion>LIMIT)return false;
 const b=t.dailyBonus;if(b!==undefined&&(!b||!integer(b.awards)||b.awards>LIMIT/10||(b.awards===0?b.lastDay!==null:!validDay(b.lastDay))))return false;
 const q=t.question;return q===null||!!(q&&requestId(q.requestId)&&Number.isSafeInteger(q.token)&&q.token>0&&q.token<t.nextQuestion&&trainerAnimals.has(q.id)&&Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4&&q.options.includes(q.id)&&q.options.every(id=>trainerAnimals.has(id))&&typeof q.answered==='boolean'&&(!q.answered||q.choice==='unknown'||q.options.includes(q.choice)));
}
function validDay(day){return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+'T12:00:00Z'))&&new Date(day+'T12:00:00Z').toISOString().slice(0,10)===day;}
function claimTrainerDaily(s,day,correct){
 if(!validDay(day)||!Number.isSafeInteger(correct)||correct<0||correct>100000)return {ok:false,reason:'Kein gültiger Lernfortschritt.'};
 const a=ensure(s),b=a.trainer.dailyBonus;if(correct<10)return {ok:true,reward:0,remaining:10-correct};
 if(b.lastDay!==null&&day<=b.lastDay)return {ok:true,reward:0,duplicate:true};
 if(a.wallet.earned>LIMIT-10)return {ok:false,reason:'Der Talerzähler ist voll.'};b.lastDay=day;b.awards++;a.wallet.balance+=10;a.wallet.earned+=10;return {ok:true,reward:10};
}
const examItem=id=>root.RevierExamData?.questions.find(q=>q.id===id);
function validExam(a){
 const e=a.exam,r=a.stats?.exam;if(e===undefined&&r===undefined)return true;if(!e||!r||!integer(r.answered)||!integer(r.correct)||r.correct>r.answered||!Number.isSafeInteger(e.nextQuestion)||e.nextQuestion<1||e.nextQuestion>LIMIT)return false;
 const q=e.question;if(q===null)return true;const item=q&&examItem(q.id);return !!(item&&requestId(q.requestId)&&Number.isSafeInteger(q.token)&&q.token>0&&q.token<e.nextQuestion&&typeof q.answered==='boolean'&&(!q.answered||validExamChoice(item,q.choice)));
}
function validExamChoice(item,choice){return Array.isArray(choice)&&choice.length>0&&choice.length<=item.options.length&&new Set(choice).size===choice.length&&choice.every(k=>typeof k==='string'&&item.options.some(o=>o.id===k));}
function examQuestion(s,card){
 if(!card||!requestId(card.requestId)||!examItem(card.id))return {ok:false,reason:'Keine gültige Prüfungsaufgabe.'};const e=ensure(s).exam,q=e.question;
 if(q?.requestId===card.requestId)return q.id===card.id?{ok:true,token:q.token,answered:q.answered}:{ok:false,reason:'Diese Aufgabe wurde verändert.'};if(e.nextQuestion>=LIMIT)return {ok:false,reason:'Der Lernzähler ist voll.'};
 e.question={token:e.nextQuestion++,requestId:card.requestId,id:card.id,answered:false};return {ok:true,token:e.question.token,answered:false};
}
function examAnswer(s,token,id,choice){
 const a=ensure(s),q=a.exam.question;if(!q||q.token!==token||q.requestId!==id)return {ok:false,reason:'Starte eine neue Prüfungsfrage.'};const item=examItem(q.id);if(!item||!validExamChoice(item,choice))return {ok:false,reason:'Wähle mindestens eine gültige Antwort aus.'};const key=[...choice].sort().join(','),correct=key===[...item.correct].sort().join(',');
 if(q.answered)return key===[...q.choice].sort().join(',')?{ok:true,correct,reward:0,duplicate:true}:{ok:false,reason:'Diese Aufgabe wurde bereits beantwortet.'};const stats=a.stats.exam;if(stats.answered>=LIMIT||correct&&a.wallet.earned>=LIMIT)return {ok:false,reason:'Der Lernzähler ist voll.'};q.answered=true;q.choice=choice.slice();stats.answered++;if(correct){stats.correct++;a.wallet.balance++;a.wallet.earned++;}return {ok:true,correct,reward:correct?1:0};
}
function positiveHunts(s){return Object.values(s.rewards?.byKind||{}).reduce((n,r)=>n+(Number.isSafeInteger(r?.inSeason)?r.inSeason:0),0);}
function validHunt(s,a){const h=a.hunt;return h===undefined||!!(h&&Number.isSafeInteger(h.baseline)&&h.baseline>=0&&h.baseline<=14*LIMIT&&integer(h.credited)&&h.baseline+h.credited<=positiveHunts(s));}
function claimHunt(s){const a=ensure(s),h=a.hunt;if(positiveHunts(s)<=h.baseline+h.credited||a.wallet.earned>LIMIT-5)return 0;h.credited++;a.wallet.balance+=5;a.wallet.earned+=5;return 5;}
function valid(s){
 const a=s.adventure;if(a===undefined)return true;if(!a||a.version!==1||!a.wallet||!['balance','earned','spent'].every(k=>integer(a.wallet[k]))||a.wallet.balance+a.wallet.spent!==a.wallet.earned)return false;
 if(a.codeTalers!==undefined&&!integer(a.codeTalers))return false;
 if(root.RevierHomestead&&!root.RevierHomestead.valid(s))return false;
 if(root.RevierKids&&!root.RevierKids.valid(s))return false;
 if(!(root.RevierFishing?root.RevierFishing.valid(s):a.fishing===undefined))return false;
 if(!(root.RevierDogs?root.RevierDogs.valid(s):a.dogs===undefined))return false;
 if(!(root.RevierWorkshop?root.RevierWorkshop.valid(s):a.workshop===undefined))return false;
 if(!(root.RevierHighseat?root.RevierHighseat.valid(s):a.highseat===undefined))return false;
 if(!(root.RevierWardrobe?root.RevierWardrobe.valid(s):a.wardrobe===undefined))return false;
 if(!a.stats||!validTrainer(a)||!validExam(a)||!validHunt(s,a)||root.RevierCabinPuzzles&&!root.RevierCabinPuzzles.valid(s)||!['tracks','eggs','mushroom'].every(k=>a.stats[k]&&integer(a.stats[k].answered)&&integer(a.stats[k].correct)&&a.stats[k].correct<=a.stats[k].answered)||['tracks','eggs','mushroom'].reduce((n,k)=>n+a.stats[k].correct,0)+(a.stats.trainer?.correct||0)+(a.stats.exam?.correct||0)+3*(a.stats.detective?.correct||0)+(a.stats.memory?.correct||0)+3*(a.stats.memory?.bonuses||0)+5*(a.hunt?.credited||0)+10*(a.trainer?.dailyBonus?.awards||0)+(a.kids?.earned||0)+(a.codeTalers||0)+50*(a.homestead?.grilled||0)!==a.wallet.earned)return false;
 if(!Number.isSafeInteger(a.nextQuestion)||a.nextQuestion<1||a.nextQuestion>LIMIT||!Array.isArray(a.collected)||a.collected.length>8192||new Set(a.collected).size!==a.collected.length||!a.collected.every(k=>typeof k==='string'&&/^\d+:\d+$/.test(k)&&+k.split(':')[0]<=s.month&&+k.split(':')[1]<N*N))return false;
 if(!a.finds||typeof a.finds!=='object'||Array.isArray(a.finds)||!Object.entries(a.finds).every(([k,v])=>fungi[k]&&integer(v)))return false;
 const b=a.boat;if(!b||typeof b.owned!=='boolean'||typeof b.aboard!=='boolean'||!Number.isFinite(b.yaw)||Math.abs(b.yaw)>LIMIT||a.wallet.spent!==(b.owned?50:0)+(a.quad?.owned?150:0)+(root.RevierWardrobe?.cost(s)||0)+(a.highseat?.owned?100:0)+(root.RevierWorkshop?.cost(s)||0)+(root.RevierDogs?.cost(s)||0)+(root.RevierFishing?.cost(s)||0)+(root.RevierHomestead?.cost(s)||0))return false;
 if(b.x===null||b.z===null){if(b.x!==null||b.z!==null||b.aboard)return false;}else if(!b.owned||!boatWater(s,b.x,b.z))return false;
 const q=a.question;if(q===null)return true;
 if(!q||!Number.isSafeInteger(q.token)||q.token<1||q.token>=a.nextQuestion||typeof q.answered!=='boolean'||!['tracks','eggs','mushroom'].includes(q.kind)||!Array.isArray(q.options))return false;
 if(q.kind==='mushroom')return !!fungi[q.id]&&q.options.length===0&&typeof q.fundKey==='string'&&/^\d+:\d+$/.test(q.fundKey)&&(!q.answered||typeof q.choice==='boolean');
 const pool=q.kind==='tracks'?tracks:birds;return !!pool[q.id]&&q.options.length===4&&new Set(q.options).size===4&&q.options.includes(q.id)&&q.options.every(id=>pool[id])&&(!q.answered||q.options.includes(q.choice));
}
function hash(n){let x=(n^0x9e3779b9)>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296;}
function invalidate(s){cache.delete(s);}
function mushrooms(s){
 let entry=cache.get(s);if(!entry||entry.month!==s.month||entry.tiles!==s.tiles){
  const month=s.month%12+1,list=[];
  for(let i=0;i<s.tiles.length;i++){
   const type=s.tiles[i],eligible=D.mushrooms.filter(f=>f.months.includes(month)&&f.habitats.includes(type));if(!eligible.length||hash(i*79+s.month*103)>.035)continue;
   if(s.cabin&&Math.abs(i%N-s.cabin.x)<2&&Math.abs(Math.floor(i/N)-s.cabin.z)<2)continue;
   const f=eligible[Math.floor(hash(i*17+s.month*13)*eligible.length)],x=i%N+.18+hash(i+37)*.14,z=Math.floor(i/N)+.18+hash(i+71)*.14;
   list.push({key:s.month+':'+i,id:f.id,x,z,rank:hash(i*7+s.month),tile:i});
  }
  list.sort((a,b)=>a.rank-b.rank);entry={month:s.month,tiles:s.tiles,list:list.slice(0,512)};cache.set(s,entry);
 }
 const taken=new Set(ensure(s).collected);return entry.list.filter(f=>!taken.has(f.key));
}
function nearestMushroom(s,p,radius=1.35){return mushrooms(s).filter(f=>Math.hypot(f.x-p.x,f.z-p.z)<=radius).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null;}
function shuffle(items,random){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function question(s,kind,fund=null,random=Math.random){
 const a=ensure(s);if(!['tracks','eggs','mushroom'].includes(kind)||a.nextQuestion>=LIMIT)return null;
 let id,options=[];
 if(kind==='mushroom'){const current=fund&&mushrooms(s).find(f=>f.key===fund.key&&f.id===fund.id);if(!current)return null;id=current.id;}
 else {const pool=kind==='tracks'?D.tracks.filter(p=>!root.RevierLearningPhotos||root.RevierLearningPhotos.tracks[p.id]):D.birds,available=pool.filter(x=>x.id!==a.question?.id),item=available[Math.floor(random()*available.length)];id=item.id;options=item.options?item.options.slice():[id,...shuffle(pool.filter(x=>x.id!==id).map(x=>x.id),random).slice(0,3)];options=shuffle(options,random);}
 const q={token:a.nextQuestion++,kind,id,options,answered:false};if(fund)q.fundKey=fund.key;a.question=q;return q;
}
function answer(s,token,choice){
 const a=ensure(s),q=a.question;if(!q||q.token!==token||q.answered)return {ok:false,reason:'Diese Aufgabe wurde bereits beantwortet.'};
 if(q.kind==='mushroom'?(typeof choice!=='boolean'):!q.options.includes(choice))return {ok:false,reason:'Ungültige Antwort.'};
 if(a.stats[q.kind].answered>=LIMIT||a.wallet.earned>=LIMIT)return {ok:false,reason:'Der Lernzähler ist voll.'};
 if(q.kind==='mushroom'){
  if(!mushrooms(s).some(f=>f.key===q.fundKey&&f.id===q.id))return {ok:false,reason:'Dieser Pilzfund ist nicht mehr verfügbar.'};
  a.collected=a.collected.filter(k=>+k.split(':')[0]>=s.month-11);if(a.collected.length>=8192)return {ok:false,reason:'Das Fundbuch ist für diesen Zeitraum voll.'};
  a.collected.push(q.fundKey);a.finds[q.id]=(a.finds[q.id]||0)+1;
 }
 const correct=q.kind==='mushroom'?choice===fungi[q.id].edible:choice===q.id;
 q.choice=choice;q.answered=true;a.stats[q.kind].answered++;
 if(correct){a.stats[q.kind].correct++;a.wallet.balance++;a.wallet.earned++;}
 return {ok:true,correct,reward:correct?1:0};
}
function trainerQuestion(s,card){
 if(!card||card.kind!=='animals'||!requestId(card.requestId)||!trainerAnimals.has(card.id)||!Array.isArray(card.options)||card.options.length!==4||new Set(card.options).size!==4||!card.options.includes(card.id)||!card.options.every(id=>trainerAnimals.has(id)))return {ok:false,reason:'Keine gültige Tier-Bildaufgabe.'};
 const t=ensure(s).trainer,q=t.question;
 if(q?.requestId===card.requestId){if(q.id!==card.id||q.options.join('|')!==card.options.join('|'))return {ok:false,reason:'Diese Aufgabe wurde verändert.'};return {ok:true,token:q.token,answered:q.answered};}
 if(t.nextQuestion>=LIMIT)return {ok:false,reason:'Der Lernzähler ist voll.'};
 t.question={token:t.nextQuestion++,requestId:card.requestId,id:card.id,options:card.options.slice(),answered:false};return {ok:true,token:t.question.token,answered:false};
}
function trainerAnswer(s,token,id,choice){
 const a=ensure(s),q=a.trainer.question;if(!q||q.token!==token||q.requestId!==id)return {ok:false,reason:'Diese Aufgabe gehört nicht mehr zur aktuellen Lernrunde. Starte eine neue Frage.'};
 if(q.answered)return q.choice===choice?{ok:true,correct:q.choice===q.id,reward:0,duplicate:true}:{ok:false,reason:'Diese Aufgabe wurde bereits beantwortet.'};
 if(choice!=='unknown'&&!q.options.includes(choice))return {ok:false,reason:'Ungültige Tierantwort.'};
 const r=a.stats.trainer,correct=choice===q.id;if(r.answered>=LIMIT||correct&&a.wallet.earned>=LIMIT)return {ok:false,reason:'Der Lernzähler ist voll.'};
 q.choice=choice;q.answered=true;r.answered++;if(correct){r.correct++;a.wallet.balance++;a.wallet.earned++;}return {ok:true,correct,reward:correct?1:0};
}
function land(s,x,z){
 if(!Array.isArray(s.tiles)||!Number.isFinite(x)||!Number.isFinite(z)||x<.2||z<.2||x>=N-.2||z>=N-.2||root.RevierCabin?.blocks(s,x,z)||root.RevierHighseat?.blocks(s,x,z)||root.RevierWorkshop?.blocks(s,x,z)||root.RevierDogs?.blocks(s,x,z)||root.RevierHomestead?.blocks(s,x,z))return false;
 const t=s.tiles[Math.floor(z)*N+Math.floor(x)];if(!t||t==='water'||t==='mountain')return false;
 return !['deciduous','conifer'].includes(t)||Math.hypot(x-Math.floor(x)-.5,z-Math.floor(z)-.5)>=.24;
}
function boatWater(s,x,z){return Array.isArray(s.tiles)&&Number.isFinite(x)&&Number.isFinite(z)&&x>=.2&&z>=.2&&x<N-.2&&z<N-.2&&[-.18,.18].every(dx=>[-.18,.18].every(dz=>(root.RevierBridges?.water(s,Math.floor(x+dx),Math.floor(z+dz))??s.tiles[Math.floor(z+dz)*N+Math.floor(x+dx)]==='water')));}
function landing(s,p,walkable=land){
 if(!point(p))return null;const tx=Math.floor(p.x),tz=Math.floor(p.z),choices=[];
 for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){
  const x=tx+dx,z=tz+dz;if(x<0||z<0||x>=N||z>=N||s.tiles[z*N+x]==='water'||(root.RevierBridges?.height(s,x+.5,z+.5)||0)>.05)continue;
  for(const ox of [.5,.25,.75])for(const oz of [.5,.25,.75]){const q={x:x+ox,z:z+oz};if(walkable(s,q.x,q.z)&&Math.hypot(q.x-p.x,q.z-p.z)<=1.4)choices.push(q);}
 }
 return choices.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null;
}
function redeemCode(s,value){
 const match=typeof value==='string'&&/^rosebud([0-9]{1,10})$/i.exec(value.trim()),amount=match?Number(match[1]):0;
 if(!Number.isSafeInteger(amount)||amount<1||amount>LIMIT)return {ok:false,reason:'Unbekannter Code oder ungültiger Betrag.'};
 const a=ensure(s);if(a.wallet.earned>LIMIT-amount||a.codeTalers>LIMIT-amount)return {ok:false,reason:'Dieser Betrag überschreitet das Talerlimit.'};
 a.codeTalers+=amount;a.wallet.balance+=amount;a.wallet.earned+=amount;return {ok:true,amount};
}
function buyBoat(s){const a=ensure(s);if(a.boat.owned)return {ok:false,reason:'Du besitzt bereits ein Boot.'};if(a.wallet.balance<50)return {ok:false,reason:'Für das Boot brauchst du 50 Reviertaler.'};a.wallet.balance-=50;a.wallet.spent+=50;a.boat.owned=true;return {ok:true};}
function placeBoat(s,x,z){
 const b=ensure(s).boat;if(!b.owned||b.x!==null)return {ok:false,reason:b.owned?'Das Boot ist bereits eingesetzt.':'Kaufe zuerst ein Boot in der Jagdhütte.'};
 if(!Number.isInteger(x)||!Number.isInteger(z)||!boatWater(s,x+.5,z+.5))return {ok:false,reason:'Wähle ein freies Wasserfeld am Ufer.'};
 const p={x:x+.5,z:z+.5},shore=landing(s,p);if(!shore)return {ok:false,reason:'Das Wasserfeld muss direkt an begehbares Land grenzen.'};
 b.x=p.x;b.z=p.z;b.yaw=Math.atan2(p.x-shore.x,-(p.z-shore.z));return {ok:true,position:p};
}
function nearbyDock(s,p){const choices=[];for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const x=Math.floor(p.x)+dx,z=Math.floor(p.z)+dz;if(Math.hypot(x+.5-p.x,z+.5-p.z)<=1.9&&boatWater(s,x+.5,z+.5)&&landing(s,{x:x+.5,z:z+.5}))choices.push({x,z});}return choices.sort((a,b)=>Math.hypot(a.x+.5-p.x,a.z+.5-p.z)-Math.hypot(b.x+.5-p.x,b.z+.5-p.z))[0]||null;}
function board(s,p){const b=ensure(s).boat;if(!b.owned||b.x===null||b.aboard||ensure(s).quad?.aboard||ensure(s).highseat?.occupied||!land(s,p.x,p.z)||(root.RevierBridges?.height(s,p.x,p.z)||0)>.05||Math.abs(Math.floor(p.x)-Math.floor(b.x))+Math.abs(Math.floor(p.z)-Math.floor(b.z))!==1||Math.hypot(p.x-b.x,p.z-b.z)>1.65)return {ok:false,reason:'Steige vom Ufer direkt neben dem Boot ein.'};b.aboard=true;s.expeditionPosition={x:b.x,z:b.z,yaw:b.yaw};return {ok:true,position:{x:b.x,z:b.z},yaw:b.yaw};}
function disembark(s,walkable=land){const b=ensure(s).boat;if(!b.aboard)return {ok:false,reason:'Du sitzt nicht im Boot.'};const shore=landing(s,b,walkable);if(!shore)return {ok:false,reason:'Aussteigen geht nur direkt an begehbarem Land.'};b.aboard=false;s.expeditionPosition={...shore,yaw:b.yaw};return {ok:true,position:shore,yaw:b.yaw};}
function moveBoat(s,p,dx,dz,yaw){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));let {x,z}=p;
 for(let i=0;i<steps;i++){if(boatWater(s,x+dx/steps,z))x+=dx/steps;if(boatWater(s,x,z+dz/steps))z+=dz/steps;}
 const b=ensure(s).boat;b.x=x;b.z=z;b.yaw=yaw;return {x,z};
}
function protectsTile(s,index,type){if(!Number.isInteger(index)||index<0||index>=s.tiles.length)return false;if(root.RevierHomestead?.protectsTile(s,index,type))return true;if(root.RevierDogs?.protectsTile(s,index,type))return true;if(root.RevierWorkshop?.protectsTile(s,index,type))return true;if(root.RevierHighseat?.protectsTile(s,index,type))return true;if(root.RevierCabinPuzzles?.protectsTile(s,index,type))return true;const b=ensure(s).boat;if(b.x===null)return false;const before=s.tiles[index];s.tiles[index]=type;try{return !boatWater(s,b.x,b.z);}finally{s.tiles[index]=before;}}
root.RevierAdventure={empty,ensure,valid,positiveHunts,claimHunt,hash,invalidate,mushrooms,nearestMushroom,question,answer,trainerQuestion,trainerAnswer,examQuestion,examAnswer,claimTrainerDaily,redeemCode,buyBoat,placeBoat,nearbyDock,board,disembark,moveBoat,boatWater,landing,land,protectsTile,fungi,tracks,birds};
})(typeof window==='undefined'?globalThis:window);
