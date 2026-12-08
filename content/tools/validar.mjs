// Valida um dia de content/ sem tocar no Firestore:
//   node content/tools/validar.mjs 3
// Roda o mesmo buildLessonBank do seed e do npm test, e acrescenta checagens
// que o validador do projeto não faz (stacks, all-in, "\n" literal, letras).
// Imprime a "Conta exata" que o servidor mostra em cada simulação: todo
// número de pote, call, equity necessária ou stack na prosa tem de bater com ela.
import { pathToFileURL, fileURLToPath } from 'url';
import { join } from 'path';

// Raiz do projeto: duas pastas acima de content/tools (PC_ROOT sobrescreve).
const ROOT = process.env.PC_ROOT || fileURLToPath(new URL('../..', import.meta.url));
const load = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { buildLessonBank, readContentDay, LEVELS } = await load('backend/utils/contentBank.js');
const { canReplay, stateAt } = await load('frontend/js/handReplay.js');

const day = Number(process.argv[2]);
const { lesson, sims } = readContentDay(day, process.env.PC_CONTENT || undefined);
if (!lesson && !sims) { console.log(`dia ${day}: sem arquivos`); process.exit(1); }

const problems = [];
const warn = [];

// Checagens extras no arquivo cru
const strings = (v, path, acc = []) => {
  if (typeof v === 'string') acc.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, acc));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => strings(x, `${path}.${k}`, acc));
  return acc;
};
for (const [path, s] of strings({ lesson, sims }, '')) {
  if (s.includes('\\n')) problems.push(`${path}: "\\n" literal no texto (use quebra de linha de verdade)`);
  if (/\bundefined\b|\bNaN\b/.test(s)) problems.push(`${path}: texto com undefined/NaN`);
  // Nas simulações as opções aparecem na tela sem letra: cite a ação pelo nome
  if (path.startsWith('.sims') && /(^|[^\p{L}])([A-E]\)? (está|é a|é) (certa|correta|errada|melhor|pior)|(opção|letra|alternativa) [A-E])(?![\p{L}])/u.test(s)) {
    problems.push(`${path}: cita opção por letra; na tela as opções das simulações não têm letra (cite a ação: "Call 4bb é a melhor")`);
  }
}

const POS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
if (sims) {
  const handsOfDay = new Map();
  for (const level of LEVELS) {
    for (const [i, raw] of (sims.sims?.[level] || []).entries()) {
      const at = `sims.${level}[${i}]`;
      // stacks: ninguém põe mais do que tem; all-in = stack inteiro
      const seats = raw.table?.seats || {};
      const left = Object.fromEntries(POS.map((p) => [p, Number(seats[p]?.stack) || 0]));
      left.BB -= Number(raw.table?.ante) || 0;
      let street = 'preflop'; let bets = {};
      for (const [k, st] of (raw.replay || []).entries()) {
        if (st.street !== street) { street = st.street; bets = {}; }
        if (['post', 'call', 'bet', 'raise', 'allin'].includes(st.action) && st.actor) {
          const add = st.amount - (bets[st.actor] || 0);
          left[st.actor] -= Math.max(0, add);
          bets[st.actor] = Math.max(bets[st.actor] || 0, st.amount);
          if (left[st.actor] < -0.05) problems.push(`${at} passo ${k}: ${st.actor} põe mais do que o stack`);
          if (st.action === 'allin' && Math.abs(left[st.actor]) > 0.05) problems.push(`${at} passo ${k}: all-in de ${st.actor} deixa ${left[st.actor].toFixed(1)}bb atrás (amount deve ser o stack inteiro da street)`);
        }
      }
      const hk = String(raw.heroHand || '').replace(/\s/g, '');
      handsOfDay.set(hk, (handsOfDay.get(hk) || 0) + 1);
    }
    const letters = (sims.sims?.[level] || []).map((s) => s.correct);
    if (new Set(letters).size === 1) problems.push(`sims.${level}: resposta certa sempre na mesma opção`);
  }
  for (const [h, n] of handsOfDay) if (n > 1) warn.push(`mão ${h} repetida ${n}x no dia (evite repetir entre níveis)`);
}

const { doc, problems: bankProblems } = buildLessonBank(lesson, sims);
problems.push(...bankProblems);

if (doc?.sims) {
  for (const level of LEVELS) {
    for (const [i, sim] of (doc.sims[level] || []).entries()) {
      if (!sim) continue;
      const at = `sims.${level}[${i}]`;
      if (sim.table) {
        if (!canReplay(sim)) problems.push(`${at}: o player do app recusaria este replay`);
        else for (let k = 0; k < sim.replay.length; k++) stateAt(sim, k);
      }
      const conta = (sim.analysis?.ev || '').split('\n')[0];
      console.log(`${at} ${sim.heroHand} ${sim.position} vs ${sim.villainPosition} | board "${sim.board}" | certa: ${sim.options[sim.correct]}`);
      console.log(`   ${conta}`);
    }
  }
}

if (warn.length) console.log(`\navisos:\n${warn.map((w) => `  - ${w}`).join('\n')}`);
if (problems.length) {
  console.log(`\nDIA ${day}: ${problems.length} problema(s)\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`\nDIA ${day}: OK (${lesson ? 'lição' : 'sem lição'}${sims ? ' + 15 simulações' : ''})`);
