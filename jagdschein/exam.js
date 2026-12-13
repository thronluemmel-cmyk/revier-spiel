import '../assets/exam-questions.js';
import {review,shuffle} from './core.js';
export const EXAM=globalThis.RevierExamData;
export const byExamId=id=>EXAM.questions.find(q=>q.id===id);
export function selectExam(state,{subject='all',mode='mixed',count=10}={},rng=Math.random){const pool=EXAM.questions.filter(q=>(subject==='all'||q.subject===subject)&&(mode!=='errors'||state.examReviews?.[q.id]?.lastResult===0));return shuffle(pool,rng).slice(0,Math.max(1,Math.min(100,count)));}
export function examCorrect(id,choice){const q=byExamId(id);return !!q&&Array.isArray(choice)&&choice.length>0&&new Set(choice).size===choice.length&&choice.slice().sort().join(',')===q.correct.slice().sort().join(',');}
export function recordExam(state,id,choice,now=Date.now()){if(!byExamId(id))return null;state.examReviews||={};const correct=examCorrect(id,choice);review({reviews:state.examReviews,days:state.days},id,correct?2:0,0,now);return correct;}
export function examSummary(state){const rows=Object.values(state.examReviews||{});return {seen:rows.length,correct:rows.reduce((n,r)=>n+r.correct,0),attempts:rows.reduce((n,r)=>n+r.attempts,0),errors:rows.filter(r=>r.lastResult===0).length};}
