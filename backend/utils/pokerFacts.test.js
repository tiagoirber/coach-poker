import { describe, it, expect } from 'vitest';
import { POKER_FACTS_RULES, buildFactReviewPrompt, applyFixes, applyCorrectFixes } from './pokerFacts.js';
import { validateFactReview } from './lessonSchema.js';

describe('POKER_FACTS_RULES', () => {
  it('traz os fatos que a IA já errou', () => {
    expect(POKER_FACTS_RULES).toContain('flush draw = 9 outs');
    expect(POKER_FACTS_RULES).toContain('OESD) = 8');
    expect(POKER_FACTS_RULES).toContain('gutshot = 4');
    expect(POKER_FACTS_RULES).toMatch(/valor a pagar ÷ \(pote \+ valor a pagar\)/);
  });
});

describe('buildFactReviewPrompt', () => {
  it('começa com o marcador usado para rotear a revisão e inclui o conteúdo', () => {
    const p = buildFactReviewPrompt('teoria', { theory: 'abc' });
    expect(p.startsWith('Revise os fatos')).toBe(true);
    expect(p).toContain('"theory":"abc"');
  });
});

describe('applyFixes', () => {
  const content = { theory: 'flush draw tem 8 outs', keyPoints: ['8 outs é pouco', 'ok'], quiz: { q: ['8 outs?'] }, correct: 1 };

  it('troca o trecho em todos os textos, inclusive aninhados, sem tocar em números', () => {
    const r = applyFixes(content, [{ problem: 'p', realError: true, find: '8 outs', replace: '9 outs' }]);
    expect(r.applied).toBe(1);
    expect(r.missed).toBe(0);
    expect(r.content.theory).toBe('flush draw tem 9 outs');
    expect(r.content.keyPoints[0]).toBe('9 outs é pouco');
    expect(r.content.quiz.q[0]).toBe('9 outs?');
    expect(r.content.correct).toBe(1);
  });

  it('não altera o objeto original', () => {
    applyFixes(content, [{ problem: 'p', realError: true, find: '8 outs', replace: '9 outs' }]);
    expect(content.theory).toBe('flush draw tem 8 outs');
  });

  it('conta como não aplicada: trecho ausente, curto demais ou igual ao novo', () => {
    const r = applyFixes(content, [
      { problem: 'a', realError: true, find: 'não existe aqui', replace: 'x' },
      { problem: 'b', realError: true, find: 'ok', replace: 'xx' },
      { problem: 'c', realError: true, find: '8 outs', replace: '8 outs' },
    ]);
    expect(r.applied).toBe(0);
    expect(r.missed).toBe(3);
    expect(r.content).toEqual(content);
  });
});

describe('applyFixes — tolerância', () => {
  it('acha o trecho mesmo com espaços/quebras diferentes e preserva $ no texto novo', () => {
    const r = applyFixes({ theory: 'pote   de\n100 fichas' }, [{ problem: 'p', realError: true, find: 'pote de 100 fichas', replace: 'pote de $100' }]);
    expect(r.applied).toBe(1);
    expect(r.content.theory).toBe('pote de $100');
  });

  it('ignora itens que dizem que não há erro (nem conta como falha)', () => {
    const r = applyFixes({ theory: 'tudo certo aqui' }, [{ problem: 'Nenhum erro encontrado', find: 'Nenhum erro encontrado', replace: 'x' }]);
    expect(r.applied).toBe(0);
    expect(r.missed).toBe(0);
  });

  it('ignora item sem erro real, com trecho vazio ou "não há erro" no problema', () => {
    const r = applyFixes({ theory: 'abc def ghi' }, [
      { problem: 'talvez', realError: false, find: 'abc def', replace: 'x' },
      { problem: 'vazio', realError: true, find: '', replace: 'x' },
      { problem: 'Não há erro aqui', realError: true, find: 'abc def', replace: 'x' },
    ]);
    expect(r.applied).toBe(0);
    expect(r.missed).toBe(0);
    expect(r.content.theory).toBe('abc def ghi');
  });

  it('informa quais trechos não foram achados', () => {
    const r = applyFixes({ theory: 'abc def' }, [{ problem: 'p', realError: true, find: 'xyz inexistente', replace: 'k' }]);
    expect(r.missedFinds).toEqual(['xyz inexistente']);
  });
});

describe('validateFactReview', () => {
  it('aceita lista de correções (inclusive vazia) e rejeita formato errado', () => {
    expect(validateFactReview({ fixes: [] })).toBe(true);
    expect(validateFactReview({ fixes: [{ problem: 'a', realError: true, find: 'b', replace: 'c' }] })).toBe(true);
    expect(validateFactReview({ fixes: [{ problem: 'a', realError: true, find: 'b' }] })).toBe(false);
    expect(validateFactReview({})).toBe(false);
    expect(validateFactReview(null)).toBe(false);
  });
});

describe('applyCorrectFixes — índice da resposta certa', () => {
  const quiz = { easy: [{ question: 'q', options: ['a', 'b', 'c'], correct: 1, explanation: 'e' }], medium: [], hard: [] };

  it('troca o índice e não altera o original', () => {
    const r = applyCorrectFixes(quiz, [{ problem: 'p', level: 'easy', question: 0, correct: 0 }]);
    expect(r.applied).toBe(1);
    expect(r.content.easy[0].correct).toBe(0);
    expect(quiz.easy[0].correct).toBe(1);
  });

  it('rejeita nível/pergunta/índice inexistente (conta como não aplicada)', () => {
    const r = applyCorrectFixes(quiz, [
      { problem: 'a', level: 'medium', question: 0, correct: 0 },
      { problem: 'b', level: 'easy', question: 0, correct: 9 },
      { problem: 'c', level: 'easy', question: 3, correct: 0 },
    ]);
    expect(r.applied).toBe(0);
    expect(r.missed).toBe(3);
    expect(r.content).toBe(quiz);
  });

  it('índice igual ao atual não é correção', () => {
    expect(applyCorrectFixes(quiz, [{ problem: 'p', level: 'easy', question: 0, correct: 1 }]).applied).toBe(0);
  });
});
