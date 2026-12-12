/* Seasonal achievements start with this update; historic harvest has no dates. */
(()=>{'use strict';
const levels=[{id:'bronze',name:'Bronze',at:5,color:'#bc8754',rank:'III'},{id:'silver',name:'Silber',at:15,color:'#c7ced1',rank:'II'},{id:'gold',name:'Gold',at:30,color:'#e2bc53',rank:'I'}];
const species=()=>window.RevierEcology.species;
function valid(s){
 if(s.rewards===undefined)return true;
 const r=s.rewards;
 return !!r&&r.version===1&&Number.isInteger(r.startedMonth)&&r.startedMonth>=0&&r.startedMonth<=s.month&&r.byKind&&species().every(a=>{
  const row=r.byKind[a.kind];return row&&['inSeason','outOfSeason'].every(k=>Number.isSafeInteger(row[k])&&row[k]>=0&&row[k]<=1e9);
 });
}
function ensure(s){
 if(s.rewards===undefined)s.rewards={version:1,startedMonth:s.month,byKind:Object.fromEntries(species().map(a=>[a.kind,{inSeason:0,outOfSeason:0}]))};
 return s.rewards;
}
function score(s,kind){const row=ensure(s).byKind[kind];return row.inSeason-row.outOfSeason;}
function medal(points){return [...levels].reverse().find(level=>points>=level.at)||null;}
function record(s,kind,inSeason){
 const r=ensure(s),row=r.byKind[kind];if(!row)throw Error('Unbekannte Wildart');
 window.RevierAdventure?.ensure(s);const before=medal(score(s,kind));const key=inSeason?'inSeason':'outOfSeason';if(row[key]>=1e9)throw Error('Wertungsgrenze erreicht');row[key]++;
 const points=score(s,kind),after=medal(points);
 const taler=inSeason?(window.RevierAdventure?.claimHunt(s)||0):0;
 return {delta:inSeason?1:-1,taler,points,medal:after,gained:after&&after.id!==before?.id&&inSeason,lost:before&&before.id!==after?.id&&!inSeason};
}
function totals(s){const rows=Object.values(ensure(s).byKind);return rows.reduce((a,r)=>({inSeason:a.inSeason+r.inSeason,outOfSeason:a.outOfSeason+r.outOfSeason,points:a.points+r.inSeason-r.outOfSeason}),{inSeason:0,outOfSeason:0,points:0});}
function badge(level){
 const color=level?.color||'#546758',rank=level?.rank||'–';
 return '<svg class="reward-medal" viewBox="0 0 64 76" aria-hidden="true"><path d="M17 2h12l8 28-14 3ZM35 2h12l-6 31-14-3Z" fill="#8caa80"/><circle cx="32" cy="47" r="24" fill="'+color+'" stroke="#e9e3cb" stroke-width="2"/><circle cx="32" cy="47" r="18" fill="none" stroke="#283f3270" stroke-width="2"/><text x="32" y="53" text-anchor="middle" fill="#20372a" font-size="18" font-weight="bold">'+rank+'</text></svg>';
}
function render(s){
 const root=document.getElementById('reward-cards');if(!root)return;
 const sum=totals(s);document.getElementById('reward-summary').textContent='Wertung: '+sum.points+' · Gültig: '+sum.inSeason+' · Abzüge: '+sum.outOfSeason;
 root.replaceChildren();
 for(const a of species().filter(a=>a.hunt)){
  const points=score(s,a.kind),level=medal(points),next=levels.find(l=>points<l.at),row=ensure(s).byKind[a.kind];
  const card=document.createElement('article');card.className='reward-card '+(level?.id||'unearned');card.dataset.rewardKind=a.kind;
  card.innerHTML=badge(level)+'<div><h3></h3><strong class="reward-level"></strong><p class="reward-points"></p><progress></progress><small></small></div>';
  card.querySelector('h3').textContent=a.name;card.querySelector('.reward-level').textContent=level?level.name:'Noch keine Medaille';
  card.querySelector('.reward-points').textContent=points+' Punkte · '+row.inSeason+' gültig / '+row.outOfSeason+' Abzüge';
  const bar=card.querySelector('progress');bar.max=next?.at||30;bar.value=Math.max(0,points);bar.setAttribute('aria-label',a.name+': '+points+' Wertungspunkte');
  card.querySelector('small').textContent=next?Math.max(0,next.at-points)+' bis '+next.name:'Gold erreicht';root.append(card);
 }
}
window.RevierRewards={levels,valid,ensure,score,medal,record,totals,render};
})();
