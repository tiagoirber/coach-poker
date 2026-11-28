// =============================================================
// pokerFacts.js — fatos de poker que a IA erra com frequência (outs, pot odds,
// regra do 2 e do 4) e a revisão de fatos.
//
// A revisora NÃO reescreve o texto: devolve trechos exatos a trocar
// ({ find, replace }) e o servidor aplica. Assim a resposta é curta (rápida),
// e o que estava certo não muda.
// =============================================================

export const POKER_FACTS_RULES = `FATOS DE POKER (use exatamente; nunca invente números):
- Outs: flush draw = 9 outs; open-ended straight draw (OESD) = 8; gutshot = 4; dois overcards = 6; flush draw + OESD = 15.
- Regra do 2 e do 4: equity ≈ outs × 2 com UMA carta a vir (turn → river) e ≈ outs × 4 com DUAS cartas a vir (flop → river). Acima de 8 outs o ×4 superestima: use ×4 menos (outs − 8).
- Pot odds: equity necessária = valor a pagar ÷ (pote + valor a pagar). Pote 100 e call de 25 = 4:1 = precisa de 20%. Diga sempre se o "pote" citado já inclui a aposta do adversário.
- Nada de frequências de solver inventadas e nada de "correções" sem sentido numa conta (ex.: "9 outs menos 1").`;

export const FACT_REVIEW_SYSTEM = `Você é um revisor técnico de poker. Confere SOMENTE fatos e contas, nunca estilo, tom ou tamanho.

${POKER_FACTS_RULES}`;

export function buildFactReviewPrompt(what, content) {
  return `Revise os fatos e as contas de poker deste conteúdo (${what}).

Para cada erro factual ou matemático, devolva uma correção:
- "problem": o erro, em uma frase.
- "find": o trecho EXATO do texto errado, copiado caractere por caractere (o menor trecho que contém o erro, com pelo menos 4 caracteres).
- "replace": o mesmo trecho corrigido, no mesmo estilo e idioma.

Se houver uma frase sem sentido numa conta, corrija o trecho. Se o texto está correto, devolva "fixes": [] — nunca inclua um item dizendo que não há erro.
Não corrija estilo, vocabulário nem opinião de estratégia — só fatos e contas.

<conteudo>
${JSON.stringify(content)}
</conteudo>`;
}

const NO_ERROR = /nenhum erro|sem erro|não há erro|nada a corrigir/i;
const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Troca cada "find" em todos os textos do conteúdo (arrays e objetos aninhados).
// A busca ignora diferença de espaços/quebras de linha. Retorna o conteúdo novo e
// quantas correções acharam (ou não) o trecho. Itens do tipo "nenhum erro" são ignorados.
export function applyFixes(content, fixes) {
  let out = content;
  let applied = 0;
  let missed = 0;
  const missedFinds = [];

  for (const fix of fixes) {
    if (NO_ERROR.test(fix.find) || NO_ERROR.test(fix.problem)) continue;
    if (typeof fix.find !== 'string' || fix.find.length < 4 || fix.find === fix.replace) { missed++; missedFinds.push(String(fix.find)); continue; }
    const pattern = new RegExp(escapeRegex(fix.find.trim()).replace(/\s+/g, '\\s+'), 'g');
    let hit = false;
    const walk = (v) => {
      if (typeof v === 'string') {
        if (!pattern.test(v)) return v;
        pattern.lastIndex = 0;
        hit = true;
        return v.replace(pattern, () => fix.replace);
      }
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
      return v;
    };
    out = walk(out);
    if (hit) applied++; else { missed++; missedFinds.push(fix.find); }
  }
  return { content: out, applied, missed, missedFinds };
}
