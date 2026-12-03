import { describe, it, expect } from 'vitest';
import { buildLessonBank, buildLesson, buildSims, contentDays, readContentDay } from './contentBank.js';
import { makeLesson, makeSims, makeRawSim } from './contentBank.fixture.js';

describe('conteúdo escrito em content/ (portão do seed)', () => {
  // Cada dia escrito à mão precisa passar em TODAS as checagens.
  const days = contentDays();
  it.each(days.length ? days : [null])('dia %s passa no buildLessonBank', (day) => {
    if (day === null) return;
    const { lesson, sims } = readContentDay(day);
    const { problems } = buildLessonBank(lesson, sims);
    expect(problems).toEqual([]);
  });
});

describe('buildLesson', () => {
  it('aceita a lição válida', () => {
    expect(buildLesson(makeLesson()).problems).toEqual([]);
  });

  it('exige 5 variações por nível', () => {
    const l = makeLesson();
    l.quiz.medium.pop();
    expect(buildLesson(l).problems.join()).toMatch(/quiz.medium deve ter 5/);
  });

  it('exige opções A) B) C) D)', () => {
    const l = makeLesson();
    l.quiz.easy[0].options[2] = 'Raise';
    expect(buildLesson(l).problems.join()).toMatch(/opção 2 deve começar com "C\) "/);
  });

  it('rejeita resposta certa sempre na mesma letra', () => {
    const l = makeLesson();
    l.quiz.hard.forEach((q) => { q.correct = 1; });
    expect(buildLesson(l).problems.join()).toMatch(/sempre na mesma letra/);
  });

  it('rejeita pergunta repetida e termo proibido', () => {
    const l = makeLesson();
    l.quiz.hard[1].question = l.quiz.easy[0].question;
    l.tip = 'Não pague o grande cego sem pensar.';
    const p = buildLesson(l).problems.join();
    expect(p).toMatch(/pergunta repetida/);
    expect(p).toMatch(/grande cego/);
  });

  it('teoria precisa de 4-6 parágrafos e checklist de 3-5', () => {
    const l = makeLesson();
    l.theory = 'Um parágrafo só.';
    l.feynman.checklist = ['a'];
    const p = buildLesson(l).problems.join();
    expect(p).toMatch(/4-6 parágrafos/);
    expect(p).toMatch(/checklist/);
  });
});

describe('buildSims', () => {
  it('aceita 5 mãos válidas por nível e recalcula pote e "Conta exata"', () => {
    const { sims, problems } = buildSims(makeSims());
    expect(problems).toEqual([]);
    expect(sims.easy).toHaveLength(5);
    expect(sims.easy[0].pot).toBe('5.5bb');
    expect(sims.easy[0].analysis.ev).toMatch(/^Conta exata: pote de 5.5bb/);
    expect(sims.easy[0].table.seats).toHaveLength(6);
  });

  it('não altera o conteúdo original', () => {
    const raw = makeSims();
    buildSims(raw);
    expect(raw.sims.easy[0].analysis.valueReasoning).toBe('Tira valor de Ax piores.');
  });

  it('rejeita mão repetida no mesmo nível', () => {
    const s = makeSims();
    s.sims.hard[3] = makeRawSim('A♠K♦');
    expect(buildSims(s).problems.join()).toMatch(/mão do Hero repetida/);
  });

  it('rejeita abertura fora do range (64o no BTN)', () => {
    const s = makeSims();
    s.sims.easy[1] = makeRawSim('6♣4♦');
    expect(buildSims(s).problems.join()).toMatch(/fora do range de abertura/);
  });

  it('rejeita opção ilegal e draw que o Hero não tem', () => {
    const s = makeSims();
    s.sims.medium[0].options = ['Fold', 'Call 2bb', 'Bet 3bb'];
    s.sims.medium[1].narrative = 'Você tem um flush draw no flop.';
    const p = buildSims(s).problems.join();
    expect(p).toMatch(/opção ilegal/);
    expect(p).toMatch(/flush draw/);
  });

  it('rejeita board diferente do board da decisão e carta repetida', () => {
    const s = makeSims();
    s.sims.easy[2].board = 'K♥7♣2♦';
    s.sims.easy[3].heroHand = 'A♥J♠'; // A♥ já está no board
    const p = buildSims(s).problems.join();
    expect(p).toMatch(/diferente do board na decisão/);
    expect(p).toMatch(/carta repetida/);
  });

  it('dias 86/87 ficam sem replay', () => {
    const s = makeSims(86);
    const { sims, problems } = buildSims(s);
    expect(problems).toEqual([]);
    expect(sims.easy[0].replay).toBeUndefined();
  });
});

describe('buildLessonBank', () => {
  it('junta lição e simulações com a versão do formato', () => {
    const { doc, problems } = buildLessonBank(makeLesson(), makeSims());
    expect(problems).toEqual([]);
    expect(doc.bankVersion).toBe(1);
    expect(doc.quiz.easy).toHaveLength(5);
    expect(doc.sims.hard).toHaveLength(5);
  });

  it('aceita só a lição (simulações escritas depois)', () => {
    const { doc, problems } = buildLessonBank(makeLesson(), null);
    expect(problems).toEqual([]);
    expect(doc.sims).toBeUndefined();
  });

  it('acusa day diferente entre os arquivos', () => {
    expect(buildLessonBank(makeLesson(1), makeSims(2)).problems.join()).toMatch(/day/);
  });
});
