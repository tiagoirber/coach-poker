import { describe, it, expect } from 'vitest';
import { validateReplay, applyReplay, recomputePots, checkBetting, decisionMath, fixCallAmounts, optionsProblem } from './replay.js';
import { makeValidSim } from './replay.fixture.js';

describe('validateReplay', () => {
  it('aceita uma simulação válida', () => {
    expect(validateReplay(makeValidSim())).toEqual({ ok: true, reason: null });
  });

  it('rejeita sem table/replay', () => {
    const sim = makeValidSim();
    delete sim.table;
    expect(validateReplay(sim).ok).toBe(false);
  });

  it('rejeita 5 assentos', () => {
    const sim = makeValidSim();
    sim.table.seats.pop();
    expect(validateReplay(sim)).toMatchObject({ ok: false, reason: expect.stringMatching(/6 assentos/) });
  });

  it('rejeita posição duplicada ou desconhecida', () => {
    const dup = makeValidSim();
    dup.table.seats[0].pos = 'HJ';
    expect(validateReplay(dup).ok).toBe(false);
    const bad = makeValidSim();
    bad.table.seats[0].pos = 'MP';
    expect(validateReplay(bad).ok).toBe(false);
  });

  it('rejeita dois heroes e nenhum hero', () => {
    const two = makeValidSim();
    two.table.seats[0].hero = true;
    expect(validateReplay(two)).toMatchObject({ ok: false, reason: expect.stringMatching(/hero/) });
    const none = makeValidSim();
    delete none.table.seats[3].hero;
    expect(validateReplay(none)).toMatchObject({ ok: false, reason: expect.stringMatching(/hero/) });
  });

  it('rejeita action fora do enum', () => {
    const sim = makeValidSim();
    sim.replay[2].action = 'muck';
    expect(validateReplay(sim)).toMatchObject({ ok: false, reason: expect.stringMatching(/action/) });
  });

  it('rejeita actor inexistente e deal com actor', () => {
    const ghost = makeValidSim();
    ghost.replay[2].actor = 'MP';
    expect(validateReplay(ghost).ok).toBe(false);
    const deal = makeValidSim();
    deal.replay[8].actor = 'BB';
    expect(validateReplay(deal)).toMatchObject({ ok: false, reason: expect.stringMatching(/deal/) });
  });

  it('rejeita amount/pot não numéricos', () => {
    const sim = makeValidSim();
    sim.replay[5].amount = '2.5';
    expect(validateReplay(sim).ok).toBe(false);
  });

  it('rejeita quando o último passo não é decision do hero', () => {
    const noDecision = makeValidSim();
    noDecision.replay.pop();
    expect(validateReplay(noDecision)).toMatchObject({ ok: false, reason: expect.stringMatching(/último passo/) });
    const villain = makeValidSim();
    villain.replay.at(-1).actor = 'BB';
    expect(validateReplay(villain).ok).toBe(false);
  });

  it('rejeita decision antes do último passo', () => {
    const sim = makeValidSim();
    sim.replay[3].action = 'decision';
    expect(validateReplay(sim)).toMatchObject({ ok: false, reason: expect.stringMatching(/decision/) });
  });

  it('rejeita menos de 6 ou mais de 20 passos', () => {
    const short = makeValidSim();
    short.replay = short.replay.slice(-5);
    expect(validateReplay(short).ok).toBe(false);
    const long = makeValidSim();
    const fold = { street: 'preflop', board: '', actor: 'UTG', action: 'fold', amount: 0, pot: 1.5, narration: 'x' };
    long.replay = [...Array(20).fill(fold), long.replay.at(-1)];
    expect(validateReplay(long).ok).toBe(false);
  });
});

describe('applyReplay', () => {
  it('mantém replay válido e normaliza a narração de cada passo', () => {
    const sim = makeValidSim();
    sim.replay[2].narration = 'No fracasso o grande cego pensou.';
    expect(applyReplay(sim, 'teste')).toBe(true);
    expect(sim.replay[2].narration).toBe('No flop o big blind pensou.');
    expect(sim.table).toBeDefined();
  });

  it('remove table e replay quando inválido e retorna false', () => {
    const sim = makeValidSim();
    sim.replay.pop();
    expect(applyReplay(sim, 'teste')).toBe(false);
    expect(sim.replay).toBeUndefined();
    expect(sim.table).toBeUndefined();
    expect(sim.narrative).toBe('Narrativa corrida da mão.');
  });

  it('retorna false quando a IA não mandou replay', () => {
    const sim = makeValidSim();
    delete sim.replay;
    delete sim.table;
    expect(applyReplay(sim, 'teste')).toBe(false);
  });

  it('retorna false para sim ausente', () => {
    expect(applyReplay(undefined, 'teste')).toBe(false);
  });
});

describe('recomputePots', () => {
  it('soma só o incremento de cada ator na street (call de 2.5 do BB acrescenta 1.5)', () => {
    const sim = makeValidSim();
    sim.replay.forEach(s => { s.pot = 0; });
    recomputePots(sim);
    expect(sim.replay.map(s => s.pot)).toEqual([0.5, 1.5, 1.5, 1.5, 1.5, 4, 4, 5.5, 5.5, 5.5, 5.5]);
    expect(sim.pot).toBe('5.5bb');
  });

  it('inclui o big blind ante no pote desde o início', () => {
    const sim = makeValidSim();
    sim.table.ante = 1;
    recomputePots(sim);
    expect(sim.replay[0].pot).toBe(1.5);
    expect(sim.pot).toBe('6.5bb');
  });

  it('zera as apostas ao mudar de street', () => {
    const sim = makeValidSim();
    sim.replay.splice(10, 0,
      { street: 'flop', board: 'A♥7♣2♦', actor: 'BTN', action: 'bet', amount: 2, pot: 0, narration: 'aposta' },
      { street: 'flop', board: 'A♥7♣2♦', actor: 'BB',  action: 'call', amount: 2, pot: 0, narration: 'paga' },
    );
    sim.replay.at(-1).street = 'flop';
    recomputePots(sim);
    expect(sim.replay[11].pot).toBe(9.5);
  });

  it('ante negativo invalida o replay', () => {
    const sim = makeValidSim();
    sim.table.ante = -1;
    expect(validateReplay(sim).ok).toBe(false);
  });
});

describe('checkBetting — legalidade das ações', () => {
  const steps = () => makeValidSim().replay;

  it('aceita a mão válida do fixture', () => {
    expect(checkBetting(steps())).toBeNull();
  });

  it('rejeita bet depois de check-check (street fechada)', () => {
    const r = steps();
    r.splice(10, 0, { street: 'flop', board: 'A♥7♣2♦', actor: 'BTN', action: 'check', amount: 0 },
                    { street: 'flop', board: 'A♥7♣2♦', actor: 'BB',  action: 'bet',   amount: 3 });
    expect(checkBetting(r)).toMatch(/fechar/);
  });

  it('rejeita check enfrentando aposta e call com valor errado', () => {
    const a = steps(); a[7] = { ...a[7], action: 'check', amount: 0 };
    expect(checkBetting(a)).toMatch(/check enfrentando aposta/);
    const b = steps(); b[7] = { ...b[7], amount: 2 };
    expect(checkBetting(b)).toMatch(/call de 2/);
  });

  it('normaliza o call do blind escrito como incremento (1.5 → 2.5)', () => {
    const r = steps(); r[7] = { ...r[7], amount: 1.5 };
    expect(checkBetting(r)).toBeNull();
    expect(r[7].amount).toBe(2.5);
  });

  it('rejeita flop aberto faltando jogador agir e board com cartas erradas', () => {
    const a = steps(); a.splice(4, 1); // CO some do pré-flop
    expect(checkBetting(a)).toMatch(/apostas pendentes/);
    const b = steps(); b[8] = { ...b[8], board: 'A♥7♣' };
    expect(checkBetting(b)).toMatch(/número errado de cartas/);
  });
});

describe('decisionMath + applyReplay', () => {
  it('calcula pote, valor a pagar e equity necessária', () => {
    const sim = makeValidSim();
    sim.replay.splice(9, 2,
      { street: 'flop', board: 'A♥7♣2♦', actor: 'BB',  action: 'bet',      amount: 4, pot: 0, narration: 'BB aposta.' },
      { street: 'flop', board: 'A♥7♣2♦', actor: 'BTN', action: 'decision', amount: 0, pot: 0, narration: 'Sua vez.' });
    recomputePots(sim);
    expect(decisionMath(sim)).toEqual({ pot: 9.5, toCall: 4, heroStack: 97.5, requiredEquity: 29.6 });
  });

  it('applyReplay escreve o stack do Hero e prefixa a conta exata no EV', () => {
    const sim = makeValidSim();
    applyReplay(sim, 'teste');
    expect(sim.stack).toBe('97.5bb');
    expect(sim.analysis.ev).toMatch(/^Conta exata: pote de 5.5bb/);
  });
});

describe('optionsProblem — opções legais na decisão', () => {
  it('sem aposta pendente: check/bet/all-in', () => {
    expect(optionsProblem(['Check', 'Bet 2bb', 'A) Bet 5bb', 'All-in'], 0)).toBeNull();
    expect(optionsProblem(['Fold', 'Check', 'Bet 3bb'], 0)).toMatch(/ilegal sem aposta/);
    expect(optionsProblem(['Check', 'Call 4bb'], 0)).toMatch(/Call/);
  });

  it('enfrentando aposta: fold/call/raise/all-in', () => {
    expect(optionsProblem(['Fold', 'Call 4bb', 'Raise para 12bb', 'All-in'], 4)).toBeNull();
    expect(optionsProblem(['Check', 'Call 4bb', 'Fold'], 4)).toMatch(/enfrentando aposta/);
    expect(optionsProblem(['Fold', 'Call 4.5bb', 'Raise para 11bb'], 5.5)).toMatch(/não bate/);
  });

  it('planos e repetições não são opções', () => {
    expect(optionsProblem(['Check', 'Check-raise via check'], 0)).toMatch(/não é uma ação/);
    expect(optionsProblem(['Check e fold ao bet adversário', 'Bet 2bb'], 0)).toMatch(/não é uma ação/);
    expect(optionsProblem(['Bet 2bb', 'bet 2bb'], 0)).toMatch(/repetidas/);
  });
});

describe('fixCallAmounts — corrige o valor do call', () => {
  it('troca o valor errado pelo valor exato a pagar', () => {
    const fixed = fixCallAmounts(['Fold', 'B) Call 2.4bb', 'Raise para 8bb'], 2);
    expect(fixed).toEqual(['Fold', 'B) Call 2bb', 'Raise para 8bb']);
    expect(optionsProblem(fixed, 2)).toBeNull();
  });

  it('não mexe sem aposta pendente nem em call sem valor', () => {
    expect(fixCallAmounts(['Check', 'Bet 2bb'], 0)).toEqual(['Check', 'Bet 2bb']);
    expect(fixCallAmounts(['Fold', 'Call'], 3)).toEqual(['Fold', 'Call']);
  });
});
