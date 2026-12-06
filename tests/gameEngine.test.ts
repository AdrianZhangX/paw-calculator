import { describe, expect, it } from 'vitest';
import { BUILTIN_ANIMALS, DIFFICULTY_CONFIGS, PRESET_THEMED_PACKS } from '../src/data/animals';
import {
  buildBreakdownGroups,
  calculatePoints,
  computeGrade,
  computeSummary,
  formatBreakdownEquation,
  formatShareText,
  generateRound,
  getAnimalPool,
} from '../src/engine/gameEngine';

describe('gameEngine', () => {
  it('filters animal pools correctly per difficulty and custom pack', () => {
    const easyPool = getAnimalPool('easy');
    expect(easyPool.every((a) => a.paws === 2 || a.paws === 4)).toBe(true);

    const normalPool = getAnimalPool('normal');
    expect(normalPool.some((a) => a.paws === 0)).toBe(true);
    expect(normalPool.some((a) => a.paws >= 6)).toBe(false);

    const hardPool = getAnimalPool('hard');
    expect(hardPool).toHaveLength(16);

    const oceanPack = PRESET_THEMED_PACKS[0];
    expect(getAnimalPool('easy', oceanPack)).toEqual(oceanPack.animals);
  });

  it('generates rounds with matching counts, exact totals, and 4 unique choices', () => {
    for (const diff of ['easy', 'normal', 'hard'] as const) {
      const cfg = DIFFICULTY_CONFIGS[diff];
      for (let i = 0; i < 15; i++) {
        const round = generateRound(i, diff);
        expect(round.animals.length).toBeGreaterThanOrEqual(cfg.minAnimals);
        expect(round.animals.length).toBeLessThanOrEqual(cfg.maxAnimals);
        const expectedTotal = round.animals.reduce((sum, a) => sum + a.paws, 0);
        expect(round.totalPaws).toBe(expectedTotal);
        expect(round.options).toHaveLength(4);
        expect(round.options).toContain(expectedTotal);
        expect(round.cardTilts).toHaveLength(round.animals.length);
      }
    }
  });

  it('computes points, streaks, grades, and breakdowns accurately', () => {
    expect(calculatePoints(false, 2000, 12000, 0)).toBe(0);
    expect(calculatePoints(true, 0, 10000, 1)).toBe(160);
    expect(calculatePoints(true, 0, 10000, 4)).toBe(220);

    expect(computeGrade(100, 3.2, 10)).toBe('S+');
    expect(computeGrade(90, 5.0, 9)).toBe('S');
    expect(computeGrade(80, 4.0, 8)).toBe('A');
    expect(computeGrade(60, 6.0, 6)).toBe('B');
    expect(computeGrade(0, 0, 0)).toBe('C');

    const cat = BUILTIN_ANIMALS.find((a) => a.id === 'cat')!;
    const duck = BUILTIN_ANIMALS.find((a) => a.id === 'duck')!;
    const fish = BUILTIN_ANIMALS.find((a) => a.id === 'goldfish')!;
    const groups = buildBreakdownGroups([cat, cat, duck, fish]);
    expect(groups).toHaveLength(3);
    expect(formatBreakdownEquation([cat, cat, duck, fish], 'en')).toBe(
      'Tabby Cat ×2 (8) + Yellow Duck ×1 (2) + Fantail Goldfish ×1 (0) = 10'
    );
    expect(formatBreakdownEquation([cat, cat, duck, fish], 'zh')).toBe(
      '橘猫 ×2 (8) + 小鸭子 ×1 (2) + 金鱼 ×1 (0) = 10'
    );
  });

  it('summarizes a completed game and builds shareable text', () => {
    const r1 = generateRound(0, 'easy');
    const r2 = generateRound(1, 'easy');
    const summary = computeSummary({
      mode: 'classic',
      difficulty: 'easy',
      packName: 'Illustrated Naturalist Deck',
      score: 260,
      maxStreak: 1,
      isNewBest: true,
      records: [
        { round: r1, selected: r1.totalPaws, correct: true, elapsedMs: 2500, pointsEarned: 260 },
        { round: r2, selected: r2.totalPaws + 2, correct: false, elapsedMs: 4500, pointsEarned: 0 },
      ],
    });

    expect(summary.totalRounds).toBe(2);
    expect(summary.correctCount).toBe(1);
    expect(summary.accuracyPct).toBe(50);
    expect(summary.avgTimeSec).toBe(3.5);
    expect(summary.grade).toBe('C');

    const share = formatShareText(summary, 'en');
    expect(share).toContain('Paw Calculator [C]');
    expect(share).toContain('🐾❌');
  });
});
