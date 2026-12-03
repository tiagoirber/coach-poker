import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const glossary = require('./poker-glossary.json');

// true quando STRICT_POKER_LANGUAGE=true no ambiente — ativa revisão por IA
// após normalização quando ainda houver issues de severity high.
export const strictPokerLanguageMode = process.env.STRICT_POKER_LANGUAGE === 'true';

// No JavaScript, \b só conhece letras sem acento: em "necessário" havia um
// "limite de palavra" entre o "á" e o "r", e \brio\b casava. Troca cada \b
// do glossário por um limite que entende letras acentuadas.
const WORD = '[\\p{L}\\p{N}_]';
const BOUNDARY = `(?:(?<!${WORD})(?=${WORD})|(?<=${WORD})(?!${WORD}))`;
const termRegex = (pattern) => new RegExp(pattern.replace(/\\b/g, BOUNDARY), 'giu');

// ── validatePokerLanguage ────────────────────────────────────────────────────
// Verifica se o texto contém termos proibidos segundo o glossário canônico.
export function validatePokerLanguage(text) {
  const issues = [];
  for (const entry of glossary.forbidden) {
    if (termRegex(entry.pattern).test(text)) {
      issues.push({
        forbiddenTerm:       entry.term,
        suggestedReplacement: entry.replacement,
        explanation:         entry.explanation,
        severity:            entry.severity,
      });
    }
  }
  return { isValid: issues.length === 0, issues };
}

// ── normalizePokerLanguage ───────────────────────────────────────────────────
// Substitui automaticamente os termos com safeToAutoReplace:true.
// Termos ambíguos (ex: "dobrar", "chamar") são apenas sinalizados pelo validate.
export function normalizePokerLanguage(text) {
  let result = text;
  for (const entry of glossary.forbidden) {
    if (entry.safeToAutoReplace) {
      // Preserva maiúscula inicial ("Verificou" → "Deu check", não "deu check")
      result = result.replace(termRegex(entry.pattern), (match) => {
        const startsUpper = match[0] !== match[0].toLowerCase();
        return startsUpper
          ? entry.replacement[0].toUpperCase() + entry.replacement.slice(1)
          : entry.replacement;
      });
    }
  }
  return result;
}

// ── POKER_VOCAB_RULES ────────────────────────────────────────────────────────
// Regra ÚNICA de vocabulário, usada por todos os prompts (teoria, quiz,
// simulações, treino, chat, Feynman). Antes havia três listas que se
// contradiziam (ex.: "nunca 'aumentar'" num lugar e "aumentou" no outro).
export const POKER_VOCAB_RULES = `
VOCABULÁRIO DE POKER (português do Brasil, como jogadores brasileiros falam):
- Substantivos e jargão técnico SEMPRE em inglês: call, fold, raise, check, bet, all-in, bluff, range, equity, pot odds, EV, GTO, MDF, ICM, c-bet, barrel, float, squeeze, 3-bet, 4-bet, overbet, check-raise, value bet, draw, outs, blocker, kicker, nuts, showdown, stack, blinds, ante, board, flop, turn, river, small blind, big blind, button, BTN, CO, HJ, UTG, SB, BB, straight, flush, full house, set (par na mão + carta do board), trips (par no board + carta na mão).
- Verbos podem ser em português: pagou / deu call, aumentou / deu raise / relançou, desistiu / foldou, checou / deu check, apostou.
- NUNCA diga "trinca": three of a kind é sempre set (par na mão) ou trips (par no board), ex.: "set de 7", "trips de damas" → "trips de Q".
- NUNCA use traduções literais: "fracasso" (flop), "virada" (turn), "rio" (river), "grande/pequeno cego", "botão do negociante", "tábua", "verificar" (check), "chamar" (call), "mão cheia", "reta" ou "sequência" como nome da mão (straight), "cor" (flush), "ruas" (streets).
- Evite "dobrar": é ambíguo (fold ou raise). Diga a ação pelo nome.
- Use "board" para as cartas comunitárias e "mesa" só para a mesa física.
- Naipes no texto: Espadas (♠), Copas (♥), Ouros (♦), Paus (♣) — nunca "corações".
- Mãos borderline = "mãos marginais". Não invente compostos híbridos ("3-bet-happy", "call feliz").
`.trim();

// ── POKER_BR_NARRATIVE_PROMPT ────────────────────────────────────────────────
// Complemento para narrativas de mão (lesson-exercises, practice-hand).
export const POKER_BR_NARRATIVE_PROMPT = `
NARRATIVAS DE MÃO:
- Tom de comentarista de poker ao vivo, como quem joga e ensina poker no Brasil.
- "Hero" é o jogador principal (você) e "Vilão" o adversário.
- Siga o VOCABULÁRIO DE POKER acima à risca.
`.trim();

// ── POKER_BR_REVIEW_PROMPT_TEMPLATE ─────────────────────────────────────────
// Revisão por IA (só com strictPokerLanguageMode=true e issues high após a
// normalização). Substitua {{NARRATIVE}} pelo texto antes de enviar.
export const POKER_BR_REVIEW_PROMPT_TEMPLATE = `Revise a narrativa abaixo como editor de poker brasileiro.

Tarefas:
1. Troque traduções literais do inglês pelo vocabulário que jogadores brasileiros usam.
2. Preserve o sentido técnico da mão — não altere cartas, posições, stacks, tamanhos de aposta nem a sequência de ações.
3. Retorne apenas a versão revisada, sem comentários.

${POKER_VOCAB_RULES}

Narrativa:
{{NARRATIVE}}`;
