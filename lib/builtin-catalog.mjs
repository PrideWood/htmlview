// Keep source papers, question IDs and progress keys intact; only regroup their topics.
export function applyBuiltinCatalog(lessons,catalog){
 const byId=new Map(lessons.filter(d=>d.sourceType==='builtin').map(d=>[d.id,d]));
 const assigned=new Set(),topics=new Set();
 for(const entry of catalog){
  if(!entry.topic?.trim()||topics.has(entry.topic)||!Array.isArray(entry.lessonIds)||!entry.lessonIds.length)throw new Error('内置题库目录无效：'+entry.topic);
  topics.add(entry.topic);
  for(const id of entry.lessonIds){
   if(assigned.has(id)||!byId.has(id))throw new Error('内置目录资料重复或不存在：'+id);
   assigned.add(id);
  }
 }
 for(const id of byId.keys())if(!assigned.has(id))throw new Error('内置资料尚未归类：'+id);
 for(const entry of catalog)for(const id of entry.lessonIds){const doc=byId.get(id);doc.originalTopic=doc.originalTopic||doc.topic;doc.topic=entry.topic;}
 return lessons;
}
