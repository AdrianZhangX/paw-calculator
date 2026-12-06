import { describe, expect, it } from 'vitest';
import { BUILTIN_ANIMALS } from '../src/data/animals';
import { generateDistractors } from '../src/engine/distractors';

function seededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('generateDistractors', () => {
  it('always returns 4 sorted, unique, non-negative options containing the exact total', () => {
    const rng = seededRng(42);
    for (let i = 0; i < 120; i++) {
      const sampleCount = 2 + (i % 7);
      const animals = Array.from({ length: sampleCount }, () => {
        const idx = Math.floor(rng() * BUILTIN_ANIMALS.length);
        return BUILTIN_ANIMALS[idx];
      });
      const total = animals.reduce((sum, a) => sum + a.paws, 0);
      const options = generateDistractors(animals, total, rng);

      expect(options).toHaveLength(4);
      expect(options).toContain(total);
      expect(new Set(options).size).toBe(4);

      for (let j = 0; j < options.length; j++) {
        expect(Number.isInteger(options[j])).toBe(true);
        expect(options[j]).toBeGreaterThanOrEqual(0);
        if (j > 0) {
          expect(options[j]).toBeGreaterThan(options[j - 1]);
        }
      }
    }
  });

  it('handles edge cases total = 0, total = 2, and total = 64 cleanly', () => {
    const fish = BUILTIN_ANIMALS.find((a) => a.id === 'goldfish')!;
    const snake = BUILTIN_ANIMALS.find((a) => a.id === 'snake')!;
    const chick = BUILTIN_ANIMALS.find((a) => a.id === 'chick')!;
    const octopus = BUILTIN_ANIMALS.find((a) => a.id === 'octopus')!;

    const zeroOpts = generateDistractors([fish, snake], 0, seededRng(1));
    expect(zeroOpts).toHaveLength(4);
    expect(zeroOpts[0]).toBe(0);
    expect(new Set(zeroOpts).size).toBe(4);
    expect(zeroOpts.every((v) => v >= 0)).toBe(true);

    const twoOpts = generateDistractors([chick], 2, seededRng(2));
    expect(twoOpts).toHaveLength(4);
    expect(twoOpts).toContain(2);
    expect(twoOpts.every((v) => v >= 0)).toBe(true);

    const octoBoard = Array.from({ length: 8 }, () => octopus);
    const highOpts = generateDistractors(octoBoard, 64, seededRng(3));
    expect(highOpts).toHaveLength(4);
    expect(highOpts).toContain(64);
    expect(new Set(highOpts).size).toBe(4);
  });
});
