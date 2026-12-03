import { describe, it, expect } from 'vitest';
import { RFI_RANGES, expandRange, rangePercent, handKey, opensFrom } from './ranges.js';

describe('ranges de abertura', () => {
  it('as listas batem com as porcentagens citadas no conteúdo', () => {
    expect(rangePercent(RFI_RANGES.UTG)).toBeCloseTo(17.3, 1);
    expect(rangePercent(RFI_RANGES.HJ)).toBeCloseTo(20.1, 1);
    expect(rangePercent(RFI_RANGES.CO)).toBeCloseTo(27.6, 1);
    expect(rangePercent(RFI_RANGES.BTN)).toBeCloseTo(43.9, 1);
    expect(rangePercent(RFI_RANGES.SB)).toBeCloseTo(39.7, 1);
  });

  it('expande a notação', () => {
    expect([...expandRange('QQ+')]).toEqual(['QQ', 'KK', 'AA']);
    expect([...expandRange('K9s+')]).toEqual(['K9s', 'KTs', 'KJs', 'KQs']);
    expect([...expandRange('Q9o+, 54s')]).toEqual(['Q9o', 'QTo', 'QJo', '54s']);
  });

  it('identifica a mão', () => {
    expect(handKey('K♦A♠')).toBe('AKo');
    expect(handKey('T♥J♥')).toBe('JTs');
    expect(handKey('10♣10♦')).toBe('TT');
  });

  it('diz se a posição abre a mão', () => {
    expect(opensFrom('BTN', '6♣4♦')).toBe(false);
    expect(opensFrom('BTN', '6♣4♣')).toBe(true);
    expect(opensFrom('UTG', 'K♠T♦')).toBe(false);
    expect(opensFrom('HJ', '7♠6♠')).toBe(true);
    expect(opensFrom('BB', '7♣2♦')).toBeNull();
  });
});
