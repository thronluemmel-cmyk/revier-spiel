import '../assets/exam-questions.js';
const EXAM_IDS=new Set(globalThis.RevierExamData.questions.map(q=>q.id));
import {TOPICS} from './facts.js';
export const STORAGE_KEY = 'reviertrainer-v1';
export const DAY = 86400000;
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function emptyState() { return {version:1,reviews:{},knowledgeReviews:{},examReviews:{},days:{},favorites:[],goal:10}; }
export function sanitizeState(input, validIds) {
  const state=emptyState();
  if (!input || input.version!==1 || typeof input.reviews!=='object' || Array.isArray(input.reviews)) throw new Error('Das ist keine gültige Reviertrainer-Sicherung.');
  const ids=new Set(validIds);
  for (const [id,r] of Object.entries(input.reviews||{})) {
    if (!ids.has(id) || !r || typeof r!=='object') continue;
    const n=(v,max=100000)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
    state.reviews[id]={attempts:n(r.attempts),correct:n(r.correct),wrong:n(r.wrong),level:n(r.level,5),streak:n(r.streak),last:n(r.last,Date.now()+DAY),due:n(r.due,Date.now()+365*DAY),lastImage:n(r.lastImage,100),successDays:[...new Set((Array.isArray(r.successDays)?r.successDays:[]).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))].slice(-30),lastResult:n(r.lastResult,2)};
  }
  if(input.knowledgeReviews&&typeof input.knowledgeReviews==='object'&&!Array.isArray(input.knowledgeReviews)){
    for(const [key,r] of Object.entries(input.knowledgeReviews)){
      const [id,topic,...rest]=key.split(':');
      if(rest.length||!ids.has(id)||!Object.hasOwn(TOPICS,topic))continue;
      const clean=sanitizeState({version:1,reviews:{[id]:r}},validIds).reviews[id];
      if(clean)state.knowledgeReviews[key]=clean;
    }
  }
  for(const [id,r] of Object.entries(input.examReviews||{})){if(!EXAM_IDS.has(id))continue;const clean=sanitizeState({version:1,reviews:{[id]:r}},[id]).reviews[id];if(clean)state.examReviews[id]=clean;}
  for (const [d,v] of Object.entries(input.days||{})) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(d) && v && typeof v==='object') state.days[d]={attempts:Math.max(0,Math.min(100000,Number(v.attempts)||0)),correct:Math.max(0,Math.min(100000,Number(v.correct)||0))};
  }
  state.favorites=[...new Set((Array.isArray(input.favorites)?input.favorites:[]).filter(id=>ids.has(id)))];
  state.goal=[5,10,15,20].includes(input.goal)?input.goal:10;
  return state;
}
export function mergeStates(current,incoming) {
  const result=structuredClone(current);
  for (const [id,r] of Object.entries(incoming.reviews)) if (!result.reviews[id] || r.last>result.reviews[id].last) result.reviews[id]=r;
  result.examReviews||={};for(const [id,r] of Object.entries(incoming.examReviews||{}))if(!result.examReviews[id]||r.last>result.examReviews[id].last)result.examReviews[id]=r;
  result.knowledgeReviews||={};
  for(const [id,r] of Object.entries(incoming.knowledgeReviews||{}))if(!result.knowledgeReviews[id]||r.last>result.knowledgeReviews[id].last)result.knowledgeReviews[id]=r;
  for (const [d,v] of Object.entries(incoming.days)) { const a=result.days[d]||{attempts:0,correct:0}; result.days[d]={attempts:Math.max(a.attempts,v.attempts),correct:Math.max(a.correct,v.correct)}; }
  result.favorites=[...new Set([...result.favorites,...incoming.favorites])];
  return result;
}
export function statusOf(r) {
  if (!r?.attempts) return 'new';
  return r.level>=3 && r.streak>=3 && r.lastResult===2 && (r.successDays?.length||0)>=2 ? 'secure':'learning';
}
export function needsWork(r) { return !!r?.attempts && (r.lastResult!==2 || (r.wrong>0 && r.streak<2)); }
export function review(state,id,score,imageIndex=0,now=Date.now()) {
  const r=state.reviews[id]||{attempts:0,correct:0,wrong:0,level:0,streak:0,successDays:[]};
  r.attempts++;r.last=now;r.lastImage=imageIndex;r.lastResult=score;
  const day=dayKey(new Date(now));
  const daily=state.days[day]||{attempts:0,correct:0};daily.attempts++;
  if (score===2) {
    r.correct++;daily.correct++;r.streak++;r.level=Math.min(5,r.level+1);
    r.successDays=[...new Set([...r.successDays,day])].slice(-30);
    r.due=now+[0,1,3,7,14,30][r.level]*DAY;
  } else {
    if (score===0) r.wrong++;
    r.level=Math.max(0,r.level-1);r.streak=0;r.due=now+(score===0?10:60)*60000;
  }
  state.reviews[id]=r;state.days[day]=daily;
  return r;
}
export function shuffle(items,rng=Math.random) {
  const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function chooseRound(species,state,{kind='all',mode='daily',count=10,now=Date.now(),rng=Math.random}={}) {
  let pool=species.filter(s=>kind==='all'||s.kind===kind);
  if(mode==='errors')pool=pool.filter(s=>needsWork(state.reviews[s.id]));
  if(mode==='favorites')pool=pool.filter(s=>state.favorites.includes(s.id));
  if (!pool.length)return [];
  const weight=s=>{const r=state.reviews[s.id];if(needsWork(r))return 0;if(r && r.due<=now)return 1;if(!r?.attempts)return 2;return 3;};
  return shuffle(pool,rng).sort((a,b)=>weight(a)-weight(b)).slice(0,Math.min(count,pool.length));
}
export function optionsFor(s,species,rng=Math.random) {
  const pool=species.filter(x=>x.kind===s.kind&&x.id!==s.id);
  const pair=pool.find(x=>x.id===s.pair);
  const same=shuffle(pool.filter(x=>x.category===s.category&&x.id!==s.pair),rng);
  const rest=shuffle(pool.filter(x=>x.category!==s.category&&x.id!==s.pair),rng);
  return shuffle([s,...(pair?[pair]:[]),...same,...rest].slice(0,4),rng);
}
export function summary(species,state,now=Date.now()) {
  const result={total:species.length,secure:0,learning:0,new:0,errors:0,due:0,attempts:0,correct:0,streak:0};
  for(const s of species){const r=state.reviews[s.id];result[statusOf(r)]++;if(needsWork(r))result.errors++;if(r?.due<=now)result.due++;result.attempts+=r?.attempts||0;result.correct+=r?.correct||0;}
  const date=new Date(now);
  if(!state.days[dayKey(date)]?.attempts)date.setDate(date.getDate()-1);
  for(let i=0;i<366;i++){if(!state.days[dayKey(date)]?.attempts)break;result.streak++;date.setDate(date.getDate()-1);}
  return result;
}
export function normalize(text){return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');}
