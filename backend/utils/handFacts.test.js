import { describe, it, expect } from 'vitest';
import { drawFacts, drawClaimsProblem } from './handFacts.js';

describe('handFacts', () => {
  it('9♠T♠ em K♠7♦2♣ não tem flush draw nem gutshot', () => {
    expect(drawFacts('9♠T♠', 'K♠7♦2♣')).toMatchObject({ flushDraw: false, backdoorFlush: true, outRanks: 0 });
  });
  it('flush draw e gutshot reais', () => {
    expect(drawFacts('9♠T♠', 'K♠7♠J♦')).toMatchObject({ flushDraw: true });
    expect(drawFacts('9♥8♦', 'Q♣6♠2♦').outRanks).toBe(0);
    expect(drawFacts('9♥8♦', 'T♣7♠2♦').outRanks).toBe(2); // 6 e J: open-ended
    expect(drawFacts('9♥8♦', 'T♣6♠2♦').outRanks).toBe(1); // só o 7: gutshot
  });
  it('rejeita texto que cita draw inexistente e aceita negação', () => {
    const base = { heroHand: '9♠T♠', board: 'K♠7♦2♣', options: [], analysis: {}, streets: [] };
    expect(drawClaimsProblem({ ...base, narrative: 'Você tem um flush draw e gutshot.' })).toMatch(/flush draw/);
    expect(drawClaimsProblem({ ...base, narrative: 'Você tem só um backdoor flush draw, sem gutshot.' })).toBeNull();
    expect(drawClaimsProblem({ ...base, narrative: 'O vilão pode ter flush draw no board.' })).toBeNull();
  });
});
