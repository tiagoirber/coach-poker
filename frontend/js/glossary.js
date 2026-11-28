// glossary.js — Dicionário de termos de poker com tooltips

const GLOSSARY = {
  'GTO': 'Game Theory Optimal — estratégia matematicamente impossível de explorar.',
  'EV': 'Expected Value (Valor Esperado) — lucro médio esperado de uma ação ao longo do tempo.',
  'Pot Odds': 'Relação entre o tamanho do pote e o custo de uma call.',
  'Equity': 'Sua fatia do pote se todas as cartas fossem abertas agora (chance de ganhar no showdown).',
  'Range': 'O conjunto de todas as mãos possíveis que um jogador pode ter em determinada situação.',
  'C-Bet': 'Continuation Bet — aposta no flop feita por quem foi o agressor no pré-flop.',
  'VPIP': 'Voluntarily Put money In Pot — % de mãos em que o jogador entra voluntariamente.',
  'PFR': 'Pre-Flop Raise — % de mãos em que o jogador faz raise pré-flop.',
  'ICM': 'Independent Chip Model — modelo que converte fichas em valor monetário em torneios.',
  'SPR': 'Stack-to-Pot Ratio — relação entre o stack efetivo e o tamanho do pote.',
  'MDF': 'Minimum Defense Frequency — frequência mínima para não ser explorado por blefes.',
  'Fold Equity': 'Valor adicional de uma aposta que vem da chance de o oponente dar fold.',
  'Blocker': 'Carta na sua mão que reduz as combinações de certas mãos do oponente.',
  'Polarizado': 'Range composto por mãos muito fortes e blefes, sem meio-termo.',
  'Linear': 'Range composto por mãos fortes de forma contínua (sem blefes puros).',
  'Nut': 'A melhor mão possível dado o board.',
  'Overbet': 'Aposta maior que o tamanho do pote.',
  'Donk Bet': 'Aposta do jogador fora de posição contra o agressor da street anterior, antes que ele aja.',
  'Float': 'Pagar uma aposta com mão fraca, em posição, planejando ganhar o pote numa street seguinte.',
  'Semi-Bluff': 'Blefe com uma mão que tem outs para melhorar (ex: draw).',
  'Board': 'As cartas comunitárias na mesa (flop + turn + river).',
  'Flop': 'As três primeiras cartas comunitárias reveladas.',
  'Turn': 'A quarta carta comunitária.',
  'River': 'A quinta e última carta comunitária.',
  'BTN': 'Button — melhor posição pós-flop; age por último em todas as streets pós-flop.',
  'BB': 'Big Blind — posição que posta a aposta grande forçada.',
  'SB': 'Small Blind — posição que posta metade da aposta grande.',
  'UTG': 'Under the Gun — primeira posição a agir pré-flop (pior posição).',
  'CO': 'Cutoff — segunda melhor posição, à direita do BTN.',
  'HJ': 'Hijack — terceira posição a partir do BTN.',
  'OESD': 'Open-Ended Straight Draw — 8 outs para completar o straight por qualquer ponta.',
  'Gutshot': 'Straight draw interno — 4 outs para completar o straight pelo meio.',
  'Slow Play': 'Jogar mão muito forte de forma passiva para disfarçar sua força.',
  'Value Bet': 'Aposta feita com mão forte esperando ser chamado por mãos piores.',
  'Bluff': 'Aposta feita com mão fraca esperando que o oponente dê fold.',
  'Check-Raise': 'Dar check e, quando o oponente apostar, responder com raise.',
  'Downswing': 'Período de resultados negativos causado por má sorte ou erro.',
  'Winrate': 'Taxa de lucro, geralmente medida em bb/100 mãos.',
  'Squeeze': '3-bet feito depois de um open raise e de pelo menos um call (pode ser de qualquer posição, inclusive dos blinds).',
};

// Busca sem diferenciar maiúscula: os textos da IA escrevem "range", "equity",
// "check-raise" em minúscula e antes só as siglas ganhavam tooltip.
const BY_LOWER = Object.fromEntries(Object.entries(GLOSSARY).map(([k, v]) => [k.toLowerCase(), v]));
const TERMS    = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length); // mais longos primeiro ("Pot Odds" antes de "Odds")
const PATTERN  = new RegExp(
  `(?<![\\w♠♥♦♣-])(${TERMS.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w-])`,
  'gi'
);

export function applyGlossary(text) {
  if (!text) return text;
  return text.replace(PATTERN, (match) => {
    const def = BY_LOWER[match.toLowerCase()];
    if (!def) return match;
    return `<span class="gl-term" tabindex="0" data-tip="${def.replace(/"/g, '&quot;')}">${match}</span>`;
  });
}
