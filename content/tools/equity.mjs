// Calculadora de equity por Monte Carlo (Hold'em), para escrever e revisar
// as simulações sem chutar números.
//
//   node content/tools/equity.mjs --hero "A♥K♦" --villain "22+, A2s+, KTs+" --board "7♠6♠5♦"
//   node content/tools/equity.mjs --hero "Q♣T♦" --villain random
//   node content/tools/equity.mjs --hero-range "22+, A2s+" --villain "TT+, AK" --board "A♦8♣3♠"
//   node content/tools/equity.mjs --hero "J♠T♠" --villain "K♠Q♦" --board "9♠8♦2♠" --n 400000
//
// Ranges na sintaxe de backend/utils/ranges.js ("22+, A2s+, KTo+, T9s").
// Também aceita mãos sem naipe ("AK" = AKs + AKo) e mãos exatas ("K♠Q♦").
// Saída: equity (vitórias + metade dos empates) e a margem de erro (±2 desvios).
import { pathToFileURL, fileURLToPath } from 'url';
import { join } from 'path';

// Raiz do projeto: duas pastas acima de content/tools (PC_ROOT sobrescreve).
const ROOT = process.env.PC_ROOT || fileURLToPath(new URL('../..', import.meta.url));
const { expandRange } = await import(pathToFileURL(join(ROOT, 'backend/utils/ranges.js')).href);

const RANKS = '23456789TJQKA';
const SUITS = '♠♥♦♣';
const rv = (ch) => RANKS.indexOf(ch) + 2;

export function parseCards(text) {
  return [...String(text || '').matchAll(/(10|[AKQJT2-9])\s*([♠♥♦♣])/g)]
    .map((m) => ({ r: rv(m[1] === '10' ? 'T' : m[1]), s: SUITS.indexOf(m[2]) }));
}
const key = (c) => c.r * 4 + c.s;

// Valor comparável da melhor mão de 5 entre 5 a 7 cartas.
export function rank(cards) {
  const cnt = new Array(15).fill(0);
  const bySuit = [[], [], [], []];
  for (const c of cards) { cnt[c.r]++; bySuit[c.s].push(c.r); }
  const straightHigh = (ranks) => {
    const has = new Set(ranks);
    if (has.has(14)) has.add(1);
    for (let hi = 14; hi >= 5; hi--) {
      let ok = true;
      for (let k = 0; k < 5; k++) if (!has.has(hi - k)) { ok = false; break; }
      if (ok) return hi;
    }
    return 0;
  };
  const enc = (cat, ks) => ks.slice(0, 5).reduce((a, k) => a * 15 + k, cat) * 15 ** Math.max(0, 5 - ks.length);
  const flushSuit = bySuit.findIndex((b) => b.length >= 5);
  if (flushSuit >= 0) {
    const sf = straightHigh(bySuit[flushSuit]);
    if (sf) return enc(8, [sf]);
  }
  const groups = [];
  for (let r = 14; r >= 2; r--) if (cnt[r]) groups.push([cnt[r], r]);
  groups.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const singles = (excl) => groups.filter(([, r]) => !excl.includes(r)).map(([, r]) => r);
  if (groups[0][0] === 4) return enc(7, [groups[0][1], ...singles([groups[0][1]]).slice(0, 1)]);
  if (groups[0][0] === 3 && groups[1] && groups[1][0] >= 2) return enc(6, [groups[0][1], groups[1][1]]);
  if (flushSuit >= 0) return enc(5, bySuit[flushSuit].sort((a, b) => b - a));
  const st = straightHigh(groups.map(([, r]) => r));
  if (st) return enc(4, [st]);
  if (groups[0][0] === 3) return enc(3, [groups[0][1], ...singles([groups[0][1]]).slice(0, 2)]);
  if (groups[0][0] === 2 && groups[1] && groups[1][0] === 2) {
    const [a, b] = [groups[0][1], groups[1][1]];
    return enc(2, [a, b, ...singles([a, b]).slice(0, 1)]);
  }
  if (groups[0][0] === 2) return enc(1, [groups[0][1], ...singles([groups[0][1]]).slice(0, 3)]);
  return enc(0, singles([]));
}

// Combos concretos de um texto de range ou de mão exata.
export function combos(text) {
  const exact = parseCards(text);
  if (exact.length === 2) return [exact];
  if (/^random$/i.test(String(text).trim())) text = '22+, A2s+, K2s+, Q2s+, J2s+, T2s+, 92s+, 82s+, 72s+, 62s+, 52s+, 42s+, 32s, A2o+, K2o+, Q2o+, J2o+, T2o+, 92o+, 82o+, 72o+, 62o+, 52o+, 42o+, 32o';
  // "AK" sem s/o = os dois
  const parts = String(text).split(',').map((t) => t.trim()).filter(Boolean)
    .flatMap((t) => (/^[AKQJT2-9]{2}\+?$/.test(t) && t[0] !== t[1] ? [t.replace(/^(..)/, '$1s'), t.replace(/^(..)/, '$1o')] : [t]));
  const out = [];
  for (const h of expandRange(parts.join(','))) {
    const [a, b, kind] = [rv(h[0]), rv(h[1]), h[2]];
    for (let s1 = 0; s1 < 4; s1++) for (let s2 = 0; s2 < 4; s2++) {
      if (a === b && s2 <= s1) continue;
      if (kind === 's' && s1 !== s2) continue;
      if (kind === 'o' && s1 === s2) continue;
      out.push([{ r: a, s: s1 }, { r: b, s: s2 }]);
    }
  }
  return out;
}

export function equity({ hero, villain, board = '', dead = '', n = 200000 }) {
  const brd = parseCards(board);
  const deadCards = parseCards(dead);
  const fixed = new Set([...brd, ...deadCards].map(key));
  const ok = (h) => h.every((c) => !fixed.has(key(c))) && key(h[0]) !== key(h[1]);
  const H = combos(hero).filter(ok);
  const V = combos(villain).filter(ok);
  if (!H.length || !V.length) throw new Error('range vazio depois de tirar as cartas conhecidas');
  const deck = [];
  for (let r = 2; r <= 14; r++) for (let s = 0; s < 4; s++) deck.push({ r, s });
  let score = 0, trials = 0, sumSq = 0;
  const need = 5 - brd.length;
  for (let i = 0; i < n; i++) {
    const h = H[Math.floor(Math.random() * H.length)];
    const v = V[Math.floor(Math.random() * V.length)];
    const used = new Set([...fixed, key(h[0]), key(h[1])]);
    if (used.has(key(v[0])) || used.has(key(v[1]))) continue;
    used.add(key(v[0])); used.add(key(v[1]));
    const run = [...brd];
    while (run.length < 5) {
      const c = deck[Math.floor(Math.random() * 52)];
      if (used.has(key(c))) continue;
      used.add(key(c)); run.push(c);
    }
    const a = rank([...h, ...run]);
    const b = rank([...v, ...run]);
    const x = a > b ? 1 : a === b ? 0.5 : 0;
    score += x; sumSq += x * x; trials++;
  }
  const mean = score / trials;
  const sd = Math.sqrt(Math.max(0, sumSq / trials - mean * mean) / trials);
  return { equity: mean, margin: 2 * sd, heroCombos: H.length, villainCombos: V.length, trials, need };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const r = equity({
    hero: arg('--hero') ?? arg('--hero-range'),
    villain: arg('--villain'),
    board: arg('--board') ?? '',
    dead: arg('--dead') ?? '',
    n: Number(arg('--n') ?? 200000),
  });
  const pct = (x) => (100 * x).toFixed(1) + '%';
  console.log(`equity ${pct(r.equity)} ± ${pct(r.margin)}  (Hero ${r.heroCombos} combos, vilão ${r.villainCombos} combos, ${r.trials} rodadas)`);
}
