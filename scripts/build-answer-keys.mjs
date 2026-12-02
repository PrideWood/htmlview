import {readFile,writeFile} from 'node:fs/promises';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const papers=[['english-monthly-exam-2024','2024级英语月考'],['mock2027-first-b','2027届第一次模拟联考英语（乙卷）']];
for(const [file,title] of papers){
 const lesson=JSON.parse(await readFile(new URL('../seed/'+file+'.json',import.meta.url),'utf8'));
 const groups=Map.groupBy(lesson.questions,q=>q.section);
 const sections=[...groups].map(([section,questions])=>`<section><h2>${esc(section)} <small>${questions.length} 题</small></h2><div class="answers">${questions.map(q=>`<a class="answer${q.invalid?' pending':''}" href="#q${esc(q.label)}"><span>${esc(q.label)}</span><strong>${esc(q.answer)}</strong>${q.invalid?'<em>多解</em>':''}</a>`).join('')}</div></section>`).join('');
 const details=lesson.questions.map(q=>`<details id="q${esc(q.label)}"><summary><span>第 ${esc(q.label)} 题</span><strong>${esc(q.answer)}</strong>${q.invalid?'<em>参考答案 B；A 也成立，暂不计分</em>':''}</summary><p>${esc(q.reason)}</p></details>`).join('');
 const note=file==='mock2027-first-b'?'已按所附乙卷参考答案核对全部 50 题。第 27 题参考答案为 B（as），A（so）也能构成正确的否定比较结构，题库暂不计分。':'原卷未附答案，以下为逐题整理的参考解答。第 53 题可填 free、spare 或 leisure。';
 const other=papers.find(p=>p[0]!==file);
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · 答案速查</title><link rel="stylesheet" href="/answer-keys/style.css"></head><body><main><nav aria-label="页面导航"><a href="/#library">← 返回题库</a><a href="/player.html?id=${encodeURIComponent(lesson.id)}">进入试卷演示</a><button type="button" id="print">打印 / 存为 PDF</button></nav><header><p class="eyebrow">英语题库 · 教师参考</p><h1>${esc(title)}</h1><p class="subtitle">答案速查 · ${lesson.questions.length} 题 · 原卷满分 ${lesson.totalScore} 分</p><p class="notice">${note}</p></header>${sections}<section class="explanations"><h2>逐题解析 <small>点击题号答案可定位，展开查看</small></h2>${details}</section><footer><a href="/answer-keys/${other[0]}.html">查看${esc(other[1])}答案 →</a></footer></main><script src="/answer-keys/page.js"></script></body></html>\n`;
 await writeFile(new URL('../public/answer-keys/'+file+'.html',import.meta.url),html);
}
