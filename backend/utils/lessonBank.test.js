import { describe, it, expect } from 'vitest';
import { pickUnseen } from './lessonBank.js';

describe('pickUnseen', () => {
  const keys = ['easy:0', 'easy:1', 'easy:2', 'easy:3', 'easy:4'];

  it('não repete até esgotar as 5 variações', () => {
    let seen = [];
    const picks = [];
    for (let i = 0; i < 5; i++) {
      const r = pickUnseen(keys, seen);
      picks.push(r.pick);
      seen = r.seen;
    }
    expect(new Set(picks).size).toBe(5);
  });

  it('esgotou → recomeça esquecendo só as chaves daquele grupo', () => {
    const seen = [...keys, 'hard:1'];
    const r = pickUnseen(keys, seen, () => 0);
    expect(r.pick).toBe('easy:0');
    expect(r.seen).toEqual(['hard:1', 'easy:0']);
  });
});
