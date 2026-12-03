// =============================================================
// seedLessonBank.js — grava o conteúdo de content/ em lessonBank/day_N.
//
//   node backend/scripts/seedLessonBank.js --days 1-7 --dry-run
//   node backend/scripts/seedLessonBank.js --days 1,2,3
//   node backend/scripts/seedLessonBank.js            (todos os dias em content/)
//
// Valida TODOS os dias pedidos antes de gravar qualquer um: um problema em
// qualquer dia aborta sem escrever nada. Usa as credenciais do Admin SDK
// (backend/config/firebase.js), ou seja, grava no Firestore de produção.
// =============================================================

import { buildLessonBank, contentDays, readContentDay } from '../utils/contentBank.js';

function parseDays(arg) {
  if (!arg) return contentDays();
  const days = new Set();
  for (const part of arg.split(',')) {
    const [a, b] = part.split('-').map(Number);
    for (let d = a; d <= (b || a); d++) days.add(d);
  }
  return [...days].sort((x, y) => x - y);
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const daysArg = args[args.indexOf('--days') + 1];
const days = parseDays(args.includes('--days') ? daysArg : null);

const built = [];
let failed = false;
for (const day of days) {
  const { lesson, sims } = readContentDay(day);
  if (!lesson && !sims) {
    console.log(`dia ${day}: sem arquivos em content/ — pulado`);
    continue;
  }
  const { doc, problems } = buildLessonBank(lesson, sims);
  if (problems.length) {
    failed = true;
    console.error(`dia ${day}: ${problems.length} problema(s)`);
    problems.forEach((p) => console.error(`  - ${p}`));
    continue;
  }
  const kb = Math.round(Buffer.byteLength(JSON.stringify(doc)) / 1024);
  console.log(`dia ${day}: ok — ${lesson ? 'teoria+quiz' : 'sem lição'}, ${sims ? 'simulações' : 'sem simulações'} (${kb} KB)`);
  built.push(doc);
}

if (failed) {
  console.error('\nNada foi gravado: corrija os problemas acima.');
  process.exit(1);
}
if (dryRun || !built.length) {
  console.log(`\n${dryRun ? '[dry-run] ' : ''}${built.length} dia(s) prontos; nada gravado.`);
  process.exit(0);
}

const { db } = await import('../config/firebase.js');
const seededAt = new Date().toISOString();
for (const doc of built) {
  // set sem merge: o documento é derivado por inteiro dos arquivos
  // JSON ida e volta: o Firestore rejeita campos undefined
  await db.collection('lessonBank').doc(`day_${doc.day}`).set(JSON.parse(JSON.stringify({ ...doc, seededAt })));
}
console.log(`\n${built.length} dia(s) gravados em lessonBank.`);
process.exit(0);
