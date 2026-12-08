import {access} from 'node:fs/promises';
await access(new URL('../public/index.html',import.meta.url));
await access(new URL('../seed/lessons.json',import.meta.url));
await access(new URL('../seed/english-monthly-exam-2024.json',import.meta.url));
await access(new URL('../seed/mock2027-first-b.json',import.meta.url));
await access(new URL('../lib/doc-worker.mjs',import.meta.url));
console.log('Static frontend and server function are ready.');

await access(new URL('../seed/selected-papers.json',import.meta.url));
await access(new URL('../seed/eight-course-lessons.json',import.meta.url));
await access(new URL('../seed/eight-course-teaching.json',import.meta.url));
await access(new URL('../seed/nonfinite-supplement.json',import.meta.url));
await access(new URL('../seed/agreement-supplement.json',import.meta.url));
await access(new URL('../seed/sentence-types-supplement.json',import.meta.url));
await access(new URL('../seed/complex-sentences-supplement.json',import.meta.url));

await access(new URL('../seed/cloze-sync-supplement.json',import.meta.url));

await access(new URL('../seed/builtin-catalog.json',import.meta.url));

await access(new URL('../seed/exam-2022-reviewed.json',import.meta.url));
await access(new URL('../seed/exam-2023-reviewed.json',import.meta.url));
