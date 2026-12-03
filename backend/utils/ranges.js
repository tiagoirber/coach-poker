// =============================================================
// ranges.js — ranges de abertura (RFI) canônicos do app, 6-max ~100bb.
// Aproximados (sem solver): servem de referência única para o conteúdo
// escrito em content/ e para a checagem automática "o Hero abre essa mão?".
// Em MTT com big blind ante os ranges reais ficam um pouco mais largos.
// =============================================================

const RANKS = 'AKQJT98765432';

export const RFI_RANGES = {
  UTG: '22+, A2s+, KTs+, QTs+, JTs, T9s, 98s, ATo+, KJo+',
  HJ:  '22+, A2s+, K9s+, Q9s+, J9s+, T9s, 98s, 87s, 76s, 65s, ATo+, KJo+, QJo',
  CO:  '22+, A2s+, K6s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, A8o+, KTo+, QTo+, JTo',
  BTN: '22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 96s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K8o+, Q9o+, J9o+, T9o, 98o',
  SB:  '22+, A2s+, K2s+, Q5s+, J7s+, T7s+, 97s+, 86s+, 75s+, 64s+, 54s, A2o+, K9o+, Q9o+, J9o+, T9o',
};

const idx = (r) => RANKS.indexOf(r);

// "A2s+" → A2s..AKs; "22+" → 22..AA; "Q9o+" → Q9o..QJo; "T9s" → só T9s.
export function expandRange(text) {
  const hands = new Set();
  for (const raw of text.split(',').map((t) => t.trim()).filter(Boolean)) {
    const plus = raw.endsWith('+');
    const t = plus ? raw.slice(0, -1) : raw;
    const [hi, lo, kind = ''] = [t[0], t[1], t[2]];
    if (hi === lo) {
      if (!plus) { hands.add(hi + lo); continue; }
      for (let i = idx(lo); i >= 0; i--) hands.add(RANKS[i] + RANKS[i]);
      continue;
    }
    if (!plus) { hands.add(hi + lo + kind); continue; }
    for (let i = idx(lo); i > idx(hi); i--) hands.add(hi + RANKS[i] + kind);
  }
  return hands;
}

export const comboCount = (key) => (key.length === 2 ? 6 : key[2] === 's' ? 4 : 12);

// Porcentagem das 1326 mãos iniciais que o range cobre.
export function rangePercent(text) {
  const combos = [...expandRange(text)].reduce((n, k) => n + comboCount(k), 0);
  return Math.round((combos / 1326) * 1000) / 10;
}

// "A♠K♦" → "AKo"; "Q♥Q♣" → "QQ"; aceita "10" ou "T".
export function handKey(hand) {
  const cards = [...String(hand).matchAll(/(10|[AKQJT2-9])\s*([♠♥♦♣])/g)].map((m) => ({ r: m[1] === '10' ? 'T' : m[1], s: m[2] }));
  if (cards.length !== 2) return null;
  const [a, b] = idx(cards[0].r) <= idx(cards[1].r) ? cards : [cards[1], cards[0]];
  if (a.r === b.r) return a.r + b.r;
  return a.r + b.r + (a.s === b.s ? 's' : 'o');
}

const expanded = Object.fromEntries(Object.entries(RFI_RANGES).map(([pos, text]) => [pos, expandRange(text)]));

// true/false para as posições que abrem o pote; null no BB (não tem RFI).
export function opensFrom(position, hand) {
  if (!expanded[position]) return null;
  const key = handKey(hand);
  return key ? expanded[position].has(key) : false;
}
