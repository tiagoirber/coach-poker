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
- Nuts: a melhor mão possível dado o board. "Nut flush draw" SÓ existe quando o Hero tem o Ás do naipe (ex.: A♠5♠ com 2 espadas no board). Com 9♠8♠, K♠J♠ etc. é apenas "flush draw" (pode dizer "flush draw de 9-high"); confira as cartas reais do Hero antes de usar nuts, nut flush ou nut straight.
- Draws só existem com as cartas reais: flush draw = 4 cartas do naipe somando mão e board (2 na mão + 2 no board, ou 1 na mão + 3 no board); com só 3 do naipe é backdoor. Gutshot/open-ended exigem as cartas certas do straight. Confira Hero + board carta por carta antes de citar qualquer draw; se não há draw, diga "mão sem draw" ou "backdoor".
- Nada de frequências de solver inventadas e nada de "correções" sem sentido numa conta (ex.: "9 outs menos 1").`;

export const FACT_REVIEW_SYSTEM = `Você é um revisor técnico de poker. Confere SOMENTE fatos e contas, nunca estilo, tom ou tamanho.

${POKER_FACTS_RULES}`;

export function buildFactReviewPrompt(what, content) {
  return `Revise os fatos e as contas de poker deste conteúdo (${what}).

Para cada erro factual ou matemático, devolva uma correção:
- "problem": o erro, em uma frase.
- "realError": true SOMENTE se você tem certeza de que o texto está factual ou matematicamente errado. Se ao descrever você concluiu que está certo, não inclua o item.
- "find": o trecho EXATO do texto errado, copiado caractere por caractere (o menor trecho que contém o erro, com pelo menos 4 caracteres).
- "replace": o mesmo trecho corrigido, no mesmo estilo e idioma.

Só no quiz: se a opção marcada em "correct" (índice a partir de 0) NÃO é a resposta certa segundo a conta e a explicação da própria pergunta, devolva em "correctFixes" {problem, level, question (índice da pergunta dentro do nível), correct (índice certo)}. Na teoria, "correctFixes" é sempre [].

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
    // Sem erro real, sem trecho ou dizendo que não há erro: não é correção (nem falha)
    if (fix.realError === false || !String(fix.find ?? '').trim() || NO_ERROR.test(fix.find) || NO_ERROR.test(fix.problem)) continue;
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

// Quiz: corrige o índice da resposta certa quando a revisora aponta que "correct"
// não bate com a conta/explicação. Só aceita índices que existem.
export function applyCorrectFixes(quiz, correctFixes = []) {
  let out = quiz;
  let applied = 0;
  let missed = 0;
  for (const f of correctFixes) {
    const q = out?.[f.level]?.[f.question];
    if (!q || !Number.isInteger(f.correct) || f.correct < 0 || f.correct >= (q.options?.length ?? 0)) { missed++; continue; }
    if (f.correct === q.correct) continue;
    out = { ...out, [f.level]: out[f.level].map((x, i) => (i === f.question ? { ...x, correct: f.correct } : x)) };
    applied++;
  }
  return { content: out, applied, missed };
}
