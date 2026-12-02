import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readAllBuiltinSources} from '../scripts/audit-question-bank.mjs';
import {applyBuiltinCatalog} from '../lib/builtin-catalog.mjs';
import {builtins,metadata,publicLesson} from '../lib/storage.mjs';
import {filterLibrary,libraryGroups} from '../public/library-model.js';
import {phoneLibraryRowsHTML} from '../public/phone-library.js';
const catalog=JSON.parse(fs.readFileSync(new URL('../seed/builtin-catalog.json',import.meta.url)));
const originals=readAllBuiltinSources();
test('190份3042题唯一归入28个专题，题目、材料、原资料ID及来源完整保留',()=>{
 assert.equal(catalog.length,28);
 const organized=applyBuiltinCatalog(structuredClone(originals),catalog);
 assert.equal(organized.length,190);
 assert.equal(organized.reduce((n,d)=>n+d.questions.length,0),3042);
 for(const [i,doc] of organized.entries()){
  assert.deepEqual({...doc,topic:originals[i].topic,originalTopic:undefined},{...originals[i],originalTopic:undefined});
  assert.equal(doc.originalTopic,originals[i].topic);
  const loaded=builtins.get(doc.id);assert.equal(loaded.topic,doc.topic);
  assert.deepEqual(publicLesson(loaded).questions,publicLesson(originals[i]).questions);
 }
 assert.deepEqual(applyBuiltinCatalog(organized,catalog),organized);
});
test('同类跨批次资料同目录，阅读、完形与模拟卷归并，旧目录仍能检索',()=>{
 const list=originals.map(d=>metadata(builtins.get(d.id)));
 const groups=libraryGroups(list);assert.equal(groups.length,28);
 for(const [topic,count,questions] of [['03 名词',5,152],['16 复合句',4,118],['20 完形填空',9,140],['21 阅读理解',58,290],['27 模拟试卷',2,126]]){
  assert.deepEqual(groups.find(g=>g.topic===topic),{topic,count,questions});
 }
 const nouns=filterLibrary(list,{topic:'03 名词'});
 assert.ok(nouns.some(d=>d.id==='builtin-danzhao2025-grammar-02'));
 assert.ok(nouns.some(d=>d.id==='builtin-selected-papers-nouns'));
 assert.equal(filterLibrary(list,{topic:'21 单招1000题 · 语法'}).length,14);
 assert.equal(filterLibrary(list,{search:'21 单招1000题 · 语法'}).length,14);
 const html=phoneLibraryRowsHTML(list,{topic:'20 完形填空'});
 assert.match(html,/9 份资料/);assert.match(html,/YOLO/);assert.match(html,/三亚之旅/);
 const courses=[...builtins.values()].filter(d=>d.sourceType==='course');
 assert.ok(courses.every(d=>!d.originalTopic));
});
test('目录拒绝重复、漏分和不存在的资料，失败时不部分修改',()=>{
 for(const broken of [[...catalog,catalog[0]],catalog.slice(1),[{topic:'未知',lessonIds:['missing']}],catalog.map((c,i)=>i?c:{...c,lessonIds:[...c.lessonIds,c.lessonIds[0]]})]){
  const docs=structuredClone(originals);assert.throws(()=>applyBuiltinCatalog(docs,broken));assert.deepEqual(docs,originals);
 }
});
