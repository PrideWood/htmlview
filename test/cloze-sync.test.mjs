import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {builtins,publicLesson} from '../lib/storage.mjs';
import {validateLesson} from '../lib/lesson.mjs';
import {presentationMaterials} from '../public/lesson-materials.js';
const docs=JSON.parse(fs.readFileSync(new URL('../seed/cloze-sync-supplement.json',import.meta.url)));
test('五篇同步完形按教材原题号接入内置题库，跨页材料在每题可用',()=>{
 assert.equal(docs.length,5);
 const endings=['findings were similar.','the next morning.','a child-like parent?','leads to the fatness.','she said.'];
 for(const [i,source] of docs.entries()){
  assert.equal(source.id,'builtin-cloze-sync-'+(i+1));
  assert.equal(builtins.get(source.id).topic,'20 完形填空');
  const doc=validateLesson(publicLesson(builtins.get(source.id)));
  const presented=presentationMaterials(doc);
  assert.equal(doc.questions.length,10);
  assert.deepEqual(doc.questions.map(q=>q.label),Array.from({length:10},(_,j)=>String(j+1)));
  for(const q of presented.questions){
   assert.equal(q.questionType,'cloze');assert.equal(q.options.length,4);
   assert.ok(q.options.some(o=>o.key===q.answer));assert.ok(q.reason.length>50);
   const text=q.context.map(b=>b.text).join('\n');
   for(let n=1;n<=10;n++)assert.ok(text.includes('____('+n+')'),source.id+'/'+n);
   assert.ok(text.endsWith(endings[i]));
  }
 }
});
test('原卷文字问题保留说明，多解题不参与唯一判分',()=>{
 assert.deepEqual(docs.flatMap(d=>d.questions.filter(q=>q.invalid).map(q=>[d.id,q.label])),[['builtin-cloze-sync-4','6']]);
 const pending=docs[3].questions[5];assert.equal(pending.answer,'B');assert.deepEqual(pending.accepted,[]);assert.equal(pending.reviewed,false);
 assert.match(pending.reason,/A、B均/);
 assert.match(docs[1].notes.join(' '),/two inches long/);
 assert.match(docs[3].notes.join(' '),/couch potato/);
 assert.ok(!docs.some(d=>d.materials[0].context.some(b=>b.text.includes('The trip was wonderful'))));
});
