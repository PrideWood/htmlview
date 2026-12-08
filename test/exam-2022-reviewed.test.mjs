import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {builtins,publicLesson,metadata} from '../lib/storage.mjs';
import {validateLesson} from '../lib/lesson.mjs';
import {presentationMaterials} from '../public/lesson-materials.js';
import {readAllBuiltinSources,auditQuestionBank} from '../scripts/audit-question-bank.mjs';
const source=JSON.parse(fs.readFileSync(new URL('../seed/exam-2022-reviewed.json',import.meta.url)));
const doc=publicLesson(builtins.get(source.id));
const q=n=>doc.questions[n-1];
test('照片校对卷替换既有2022年条目，55题100分，目录、ID和题序稳定',()=>{
 assert.equal(doc.id,'builtin-9fbaa83333a55ec7');assert.equal(doc.topic,'29 单招真题套题');
 assert.equal([...builtins.values()].filter(d=>d.id===doc.id).length,1);
 assert.equal(doc.questions.length,55);assert.equal(validateLesson(doc).questions.length,55);
 assert.deepEqual(doc.questions.map(q=>q.label),Array.from({length:55},(_,i)=>String(i+1)));
 assert.equal(doc.questions.reduce((n,q)=>n+q.score,0),100);
 assert.equal(metadata(builtins.get(doc.id)).pending,4);
 assert.deepEqual(doc.questions.filter(q=>q.invalid).map(q=>q.label),['20','34','43','52']);
 const all=readAllBuiltinSources();assert.equal(all.filter(d=>d.id===doc.id).length,1);
 assert.equal(all.find(d=>d.id===doc.id).sourceRevision,source.sourceRevision);
 assert.deepEqual(auditQuestionBank(all).issues,[]);
});
test('恢复原照片题干选项，旧整理版擅改的词及空数已校正',()=>{
 assert.equal(q(20).options[2].text,'My pleasure');assert.equal(q(43).options[3].text,'轻的');
 assert.deepEqual(q(33).options.map(o=>o.text),['tired','surprised','difficult','happy']);
 assert.match(q(12).stem,/Mary/);assert.match(q(17).stem,/— ____\. I really don't mind/);
 assert.match(q(51).stem,/____ Jim ____.*yesterday\?/);assert.equal(q(51).answer,'Did go');
 assert.match(q(52).stem,/Either of Tom ____ Judy ____/);assert.equal(q(52).invalid,true);
 assert.equal(q(54).stem.match(/____/g).length,2);assert.equal(q(54).answer,'Both and');
 assert.match(q(55).stem,/yesterday night/);
 for(const n of [20,34,43,52]){assert.deepEqual(q(n).accepted,[]);assert.equal(q(n).reviewed,false);assert.ok(q(n).examNote);}
 for(const question of doc.questions)assert.ok(question.reason.length>50,question.label);
});
test('四组共享材料包含跨页末段，每空保留全部原选项，点评不混入原文',()=>{
 const prepared=presentationMaterials(doc);
 for(let n=26;n<=35;n++){
  const text=prepared.questions[n-1].context.map(b=>b.text).join('\n');
  for(let k=26;k<=35;k++)assert.ok(text.includes('____('+k+')'));
  assert.match(text,/go to school by bus every day happily\.$/);
 }
 const frog=prepared.questions[35].context.map(b=>b.text).join('\n');assert.match(frog,/medical purpose\.$/);assert.match(frog,/50 times its body length \(5\.5 centimetres\)/);assert.doesNotMatch(frog,/不一致|阅读说明/);
 const meals=prepared.questions[40].context.map(b=>b.text).join('\n');assert.match(meals,/Then comes the dessert\.$/);
 for(let n=46;n<=50;n++){const question=prepared.questions[n-1];assert.equal(question.options.length,5);assert.match(question.context.at(-1).text,/check-out time\.$/);assert.equal(question.questionType,'matching');}
 assert.deepEqual(prepared.questions.slice(45,50).map(q=>q.answer),['B','C','E','A','D']);
});
