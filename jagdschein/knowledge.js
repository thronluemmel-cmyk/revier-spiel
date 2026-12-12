import {chooseRound,review,statusOf} from './core.js';
import {TOPICS,factFor,promptFor,topicIds} from './facts.js';
export {TOPICS,factFor} from './facts.js';
export function questionPool(species,{category='all',topic='mixed'}={}){
  return species.filter(s=>['animals','plants'].includes(s.kind)&&(category==='all'||s.category===category)).flatMap(s=>topicIds(topic).filter(t=>factFor(s,t)).map(t=>({id:`${s.id}:${t}`,speciesId:s.id,topic:t,kind:s.kind,category:s.category,answer:factFor(s,t),prompt:promptFor(s,t)})));
}
export function selectKnowledgeRound(species,state,{mode='daily',category='all',topic='mixed',count=10,now=Date.now(),rng=Math.random}={}){
  const pool=questionPool(species,{category,topic});
  const proxy={reviews:state.knowledgeReviews||{},favorites:pool.filter(q=>state.favorites.includes(q.speciesId)).map(q=>q.id)};
  const ranked=chooseRound(pool,proxy,{mode,count:pool.length,now,rng}),first=[],rest=[],ids=new Set();
  for(const q of ranked){if(ids.has(q.speciesId))rest.push(q);else{ids.add(q.speciesId);first.push(q);}}
  return [...first,...rest].slice(0,count);
}
export function recordKnowledge(state,key,score,now=Date.now()){
  state.knowledgeReviews||={};return review({reviews:state.knowledgeReviews,days:state.days},key,score,0,now);
}
export function knowledgeSummary(state){
  const out={attempts:0,correct:0,secure:0,errors:0};
  for(const r of Object.values(state.knowledgeReviews||{})){out.attempts+=r.attempts||0;out.correct+=r.correct||0;if(statusOf(r)==='secure')out.secure++;if(r.lastResult!==2||(r.wrong>0&&r.streak<2))out.errors++;}
  return out;
}
