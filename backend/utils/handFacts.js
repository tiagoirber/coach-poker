// Confere os draws citados no texto da simulação contra as cartas reais do
// Hero e do board (a IA já disse "flush draw e gutshot" com 9♠T♠ em K♠7♦2♣).
const RANK_VALUE = { A: 14, K: 13, Q: 12, J: 11, T: 10, 10: 10, 9: 9, 8: 8, 7: 7, 6: 6, 5: 5, 4: 4, 3: 3, 2: 2 };
const CARD_RE = /(10|[AKQJT2-9])\s*([♠♥♦♣])/g;

export function parseCards(text) {
  return [...String(text || '').matchAll(CARD_RE)].map((m) => ({ rank: RANK_VALUE[m[1]], suit: m[2] }));
}

// Ranks que completam um straight usando pelo menos uma carta do Hero.
function straightOutRanks(hero, board) {
  const run = (set, mustUse) => {
    for (let low = 1; low <= 10; low++) {
      const need = [0, 1, 2, 3, 4].map((k) => low + k);
      if (need.every((r) => set.has(r === 1 ? 14 : r))
        && need.some((r) => mustUse.has(r === 1 ? 14 : r))) return true;
    }
    return false;
  };
  const heroRanks = new Set(hero.map((c) => c.rank));
  const base = new Set([...hero, ...board].map((c) => c.rank));
  if (run(base, heroRanks)) return [];
  const outs = [];
  for (let r = 2; r <= 14; r++) {
    if (base.has(r)) continue;
    if (run(new Set([...base, r]), heroRanks)) outs.push(r);
  }
  return outs;
}

export function drawFacts(heroHand, board) {
  const hero = parseCards(heroHand);
  const brd = parseCards(board);
  if (hero.length !== 2 || brd.length < 3 || brd.length > 4) return null;
  const all = [...hero, ...brd];
  const bySuit = (s) => all.filter((c) => c.suit === s).length;
  const heroSuits = [...new Set(hero.map((c) => c.suit))];
  const flushDraw = heroSuits.some((s) => bySuit(s) === 4);
  const backdoorFlush = brd.length === 3 && heroSuits.some((s) => bySuit(s) === 3 && hero.filter((c) => c.suit === s).length === 2);
  const outs = straightOutRanks(hero, brd);
  const nutFlushDraw = heroSuits.some((s) => bySuit(s) === 4 && hero.some((c) => c.suit === s && c.rank === 14));
  return { flushDraw, backdoorFlush, nutFlushDraw, outRanks: outs.length };
}

const collectText = (v, acc = []) => {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectText(x, acc));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectText(x, acc));
  return acc;
};

// Só vale quando o texto atribui o draw ao Hero ("você tem um flush draw",
// "sua mão é um gutshot"): o vilão e o board podem ter draws que o Hero não tem.
// Negações ("sem gutshot") e backdoor não contam.
function claimed(text, term) {
  const re = new RegExp(`(?:você|voce|hero|sua mão|seu draw|seu projeto)\\s+(?:\\S+\\s+){0,3}?[^.!?\\n]{0,45}?(?:${term})`, 'gi');
  for (const m of text.matchAll(re)) {
    const claim = m[0];
    const pos = claim.search(new RegExp(term, 'i'));
    const near = claim.slice(Math.max(0, pos - 28), pos);
    if (!/(sem|não|nem|nenhum|backdoor|quase|vil[ãa]o|advers[áa]rio|board)\b[^.]*$/i.test(near)) return true;
  }
  return false;
}

// Devolve uma frase com o problema, ou null.
export function drawClaimsProblem(sim) {
  const facts = drawFacts(sim.heroHand, sim.board);
  if (!facts) return null;
  const text = collectText([sim.narrative, sim.question, sim.options, sim.analysis, sim.streets, sim.replay?.map((s) => s.narration)]).join('\n');
  if (!facts.flushDraw && claimed(text, 'flush draw|draw de flush|projeto de flush|draw de cor')) {
    return `cita flush draw sem ter (${sim.heroHand} em ${sim.board})`;
  }
  if (!facts.nutFlushDraw && claimed(text, 'nut flush(?: draw)?')) {
    return `cita nut flush draw sem ter o Ás do naipe (${sim.heroHand} em ${sim.board})`;
  }
  if (facts.outRanks < 1 && claimed(text, 'gutshot|gut shot')) {
    return `cita gutshot sem ter (${sim.heroHand} em ${sim.board})`;
  }
  if (facts.outRanks < 2 && claimed(text, 'open[- ]ended|\\boesd\\b')) {
    return `cita open-ended sem ter (${sim.heroHand} em ${sim.board})`;
  }
  return null;
}

// Verdade sobre os draws do Hero, em texto, para a IA corrigir o que escreveu.
export function drawSummary(heroHand, board) {
  const f = drawFacts(heroHand, board);
  if (!f) return '';
  const parts = [
    f.flushDraw ? `TEM flush draw${f.nutFlushDraw ? ' (nut)' : ' (não é o nut: falta o Ás do naipe)'}`
      : f.backdoorFlush ? 'NÃO tem flush draw (só backdoor flush draw)' : 'NÃO tem flush draw',
    f.outRanks >= 2 ? 'TEM open-ended straight draw' : f.outRanks === 1 ? 'TEM gutshot' : 'NÃO tem gutshot nem open-ended',
  ];
  return `Hero ${heroHand} no board ${board}: ${parts.join('; ')}.`;
}
