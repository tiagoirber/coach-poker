// Conteúdo mínimo válido para os testes do banco (não é um arquivo de teste).
import { makeValidSim } from './replay.fixture.js';

const LEVELS = ['easy', 'medium', 'hard'];

export function makeQuestion(text, correct) {
  return {
    question: text,
    options: ['A) Fold', 'B) Call', 'C) Raise', 'D) All-in'],
    correct,
    explanation: `A resposta certa é a letra ${'ABCD'[correct]}.`,
  };
}

export function makeLesson(day = 1) {
  return {
    day,
    theory: [
      'Pot odds comparam o preço do call com o pote.',
      'Exemplo: pote de 100 e aposta de 50 — você paga 50 para disputar 200, precisa de 25%.',
      'Compare a equity da sua mão com a equity necessária.',
      'Se a equity for maior, o call é lucrativo no longo prazo.',
    ].join('\n'),
    keyPoints: ['Ponto 1', 'Ponto 2', 'Ponto 3', 'Ponto 4'],
    tip: 'Calcule antes de pagar.',
    feynman: {
      explanation: 'Pot odds é o preço do call dividido pelo pote final.',
      example: 'Pote 100, aposta 50: pago 50 para disputar 200, preciso de 25%.',
      checklist: ['Citou o preço do call', 'Citou o pote final', 'Comparou com a equity'],
    },
    quiz: Object.fromEntries(LEVELS.map((level) => [
      level,
      [0, 1, 2, 3, 0].map((c, i) => makeQuestion(`Pergunta ${level} ${i}?`, c)),
    ])),
  };
}

// Mão "crua" (formato de escrita): sem pote recalculado nem "Conta exata".
export function makeRawSim(heroHand = 'A♠K♦') {
  const sim = makeValidSim();
  sim.heroHand = heroHand;
  sim.position = 'BTN';
  sim.villainPosition = 'BB';
  sim.board = 'A♥7♣2♦';
  sim.streets = [{ name: 'Pré-Flop', actions: ['BTN (Você): Raise 2.5bb', 'BB: Call'] }];
  sim.analysis = { explanation: 'Bet pequeno para valor.', valueReasoning: 'Tira valor de Ax piores.', gto: 'qualitativo' };
  return sim;
}

const HANDS = ['A♠K♦', 'K♠Q♠', 'Q♥Q♣', 'J♠T♠', 'A♣Q♦'];

export function makeSims(day = 1) {
  return { day, sims: Object.fromEntries(LEVELS.map((level) => [level, HANDS.map((h) => makeRawSim(h))])) };
}
