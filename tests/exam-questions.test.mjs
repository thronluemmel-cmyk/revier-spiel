import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../assets/exam-questions.js';
import '../assets/adventure-data.js';
import '../assets/adventure-model.js';
import {EXAM,selectExam,recordExam,examCorrect,examSummary} from '../jagdschein/exam.js';
import {emptyState,sanitizeState,mergeStates,dayKey} from '../jagdschein/core.js';
const M=globalThis.RevierAdventure,world=()=>({month:0,tiles:Array(212*212).fill('meadow')});
test('the initial set has 100 independent practice questions, five balanced subjects and valid answer keys',()=>{
 assert.equal(EXAM.questions.length,100);assert.equal(new Set(EXAM.questions.map(q=>q.id)).size,100);assert(EXAM.provenance.includes('Eigene'));assert(EXAM.provenance.includes('keine amtlichen Originalfragen'));for(const subject of Object.keys(EXAM.subjects))assert.equal(EXAM.questions.filter(q=>q.subject===subject).length,20);
 for(const q of EXAM.questions){assert(q.question.length>20&&q.explanation.length>20);assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.text)).size,4);assert(q.correct.length===1||q.correct.length===2);assert(q.correct.every(k=>q.options.some(o=>o.id===k)));assert(q.sources.every(u=>u.startsWith('https://')));}
 const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');for(const file of ['assets/exam-questions.js','jagdschein/exam.js'])assert(sw.includes(JSON.stringify(file)));
});
test('every exam item pays one coin only for the complete correct selection, with no replay or stale-answer payout',()=>{
 const s=world();for(const [i,item]of EXAM.questions.entries()){
  const requestId='exam_request_'+i,q=M.examQuestion(s,{requestId,id:item.id});assert(q.ok);assert.equal(M.examQuestion(s,{requestId,id:item.id}).token,q.token);const reward=M.examAnswer(s,q.token,requestId,item.correct.slice().reverse());assert.equal(reward.reward,1);assert.equal(M.examAnswer(s,q.token,requestId,item.correct).reward,0);assert(M.valid(JSON.parse(JSON.stringify(s))));
  const nextId='wrong_request_'+i,n=M.examQuestion(s,{requestId:nextId,id:item.id}),wrong=item.options.find(o=>!item.correct.includes(o.id)).id;assert.equal(M.examAnswer(s,q.token,requestId,item.correct).ok,false);assert.equal(M.examAnswer(s,n.token,nextId,[...item.correct,wrong]).reward,0);assert.equal(M.examAnswer(s,n.token,nextId,item.correct).ok,false);
 }
 assert.equal(s.adventure.wallet.balance,100);assert.equal(s.adventure.stats.exam.correct,100);assert.equal(s.adventure.stats.exam.answered,200);assert.equal(M.examQuestion(s,{requestId:'bad_request',id:'__proto__'}).ok,false);
 const q=M.examQuestion(s,{requestId:'valid_request',id:EXAM.questions[0].id});for(const choice of [[],['z'],['a','a'],null,'a'])assert.equal(M.examAnswer(s,q.token,'valid_request',choice).ok,false);
 const forged=structuredClone(s);forged.adventure.stats.exam.correct++;assert.equal(M.valid(forged),false);
});
test('exam selection, error repetition, backups and daily progress remain separate from animal reviews',()=>{
 const state=emptyState(),q=EXAM.questions.find(q=>q.correct.length===2),one=[q.correct[0]];assert.equal(examCorrect(q.id,one),false);assert.equal(recordExam(state,q.id,one),false);assert.equal(state.days[dayKey()].correct,0);assert.equal(selectExam(state,{mode:'errors'}).length,1);assert.deepEqual(state.reviews,{});
 assert.equal(recordExam(state,q.id,q.correct),true);assert.equal(state.days[dayKey()].correct,1);assert.equal(selectExam(state,{mode:'errors'}).length,0);assert.equal(examSummary(state).attempts,2);const imported=sanitizeState(JSON.parse(JSON.stringify(state)),['reh']);assert.deepEqual(imported.examReviews,state.examReviews);assert.deepEqual(mergeStates(emptyState(),imported).examReviews,state.examReviews);
 const selection=selectExam(state,{subject:'waffen',count:100});assert.equal(selection.length,20);assert(selection.every(q=>q.subject==='waffen'));assert.equal(new Set(selectExam(state,{count:100}).map(q=>q.id)).size,100);
});
test('only correct answers count toward the daily bonus and a legacy wallet migrates without a new payout',()=>{
 const learning=emptyState(),s=world(),item=EXAM.questions[0],wrong=item.options.find(o=>!item.correct.includes(o.id)).id;for(let i=0;i<20;i++)recordExam(learning,item.id,[wrong]);for(let i=0;i<9;i++)recordExam(learning,item.id,item.correct);assert.equal(learning.days[dayKey()].attempts,29);assert.equal(learning.days[dayKey()].correct,9);assert.equal(M.claimTrainerDaily(s,dayKey(),learning.days[dayKey()].correct).reward,0);recordExam(learning,item.id,item.correct);assert.equal(M.claimTrainerDaily(s,dayKey(),learning.days[dayKey()].correct).reward,10);assert.equal(M.claimTrainerDaily(s,dayKey(),10).reward,0);assert(M.valid(s));
 const old=world(),a=M.ensure(old);delete a.exam;delete a.stats.exam;assert(M.valid(old));M.ensure(old);assert.equal(a.wallet.balance,0);assert.equal(a.stats.exam.correct,0);assert(M.valid(old));
});
