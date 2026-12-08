import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {builtins,publicLesson,metadata} from '../lib/storage.mjs';
import {validateLesson} from '../lib/lesson.mjs';
import {presentationMaterials} from '../public/lesson-materials.js';
import {readAllBuiltinSources,auditQuestionBank} from '../scripts/audit-question-bank.mjs';
const source=JSON.parse(fs.readFileSync(new URL('../seed/exam-2023-reviewed.json',import.meta.url)));
const doc=publicLesson(builtins.get(source.id));
const q=n=>doc.questions[n-1];
test('2023照片校对卷沿用原ID并归入完整套题，55题原题序与100分不变',()=>{
 assert.equal(doc.id,'builtin-ae0e011eba3bb19f');assert.equal(doc.topic,'29 单招真题套题');
 assert.equal(doc.questions.length,55);assert.equal(validateLesson(doc).questions.length,55);
 assert.deepEqual(doc.questions.map(q=>q.label),Array.from({length:55},(_,i)=>String(i+1)));
 assert.equal(doc.questions.reduce((n,q)=>n+q.score,0),100);
 assert.deepEqual([doc.questions.slice(0,5),doc.questions.slice(5,25),doc.questions.slice(25,35),doc.questions.slice(35,45),doc.questions.slice(45,50),doc.questions.slice(50)].map(qs=>qs.reduce((n,q)=>n+q.score,0)),[10,20,30,20,10,10]);
 assert.equal(metadata(builtins.get(doc.id)).pending,1);
 assert.deepEqual(doc.questions.filter(q=>q.invalid).map(q=>q.label),['20']);
 const all=readAllBuiltinSources();assert.equal(all.filter(d=>d.id===doc.id).length,1);
 assert.equal(all.find(d=>d.id===doc.id).sourceRevision,source.sourceRevision);
 assert.deepEqual(auditQuestionBank(all).issues,[]);
});
test('2023原选项、画线词与原题表述保留，疑义题不会误判',()=>{
 assert.deepEqual(q(20).options.map(o=>o.text),['You’re fool.','Don’t worry.','My pleasure.','It’s wrong.']);
 assert.equal(q(20).reviewed,false);assert.deepEqual(q(20).accepted,[]);assert.match(q(20).reason,/With pleasure/);
 assert.match(q(15).stem,/jokes to make fun/);assert.match(q(17).stem,/when the National Day comes/);
 assert.equal(q(22).options[1].text,'has left');assert.equal(q(25).options[1].text,'while I can buy some masks');
 assert.equal(q(44).options[3].text,'give him lessons');assert.match(q(43).stem,/cotton/);
 for(const question of doc.questions)assert.ok(question.reason.length>50,question.label);
});
test('2023跨页材料完整，七选项对话与表格填空可用',()=>{
 const prepared=presentationMaterials(doc);
 for(let n=26;n<=35;n++){
  const text=prepared.questions[n-1].context.map(b=>b.text).join('\n');
  for(let k=26;k<=35;k++)assert.ok(text.includes('____('+k+')'));
  assert.match(text,/company culture nowadays\.$/);
 }
 assert.match(prepared.questions[35].context.at(-1).text,/means “very healthy”\.$/);
 assert.match(prepared.questions[40].context.at(-1).text,/he wondered\.$/);
 for(let n=46;n<=50;n++){assert.equal(q(n).options.length,7);assert.equal(q(n).questionType,'matching');assert.match(prepared.questions[n-1].context.at(-1).text,/Really\? ____\(50\)/);}
 assert.deepEqual(doc.questions.slice(45,50).map(q=>q.answer),['C','F','A','B','E']);
 for(let n=51;n<=55;n++){
  const question=prepared.questions[n-1];assert.equal(question.questionType,'short_answer');assert.equal(question.mode,'input');
  const table=question.context.find(b=>b.type==='table');assert.equal(table.rows.length,5);assert.ok(table.rows.every(r=>r.length===2));
  assert.match(question.stem,/Chinese Restaurants\. \(Sichuan cuisine, Shaanxi cuisine\)/);
 }
 assert.deepEqual(doc.questions.slice(50).map(q=>q.answer),['third','six','菜系','Italian','Japanese']);
});
