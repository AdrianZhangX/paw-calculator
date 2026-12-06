import { BUILTIN_ANIMALS, DIFFICULTY_CONFIGS } from '../data/animals';
import type {
  Animal,
  AnimalPack,
  BreakdownItem,
  DifficultyId,
  GameMode,
  GameSummary,
  Locale,
  QuizRound,
  RankGrade,
  RoundRecord,
} from '../types';
import { generateDistractors } from './distractors';

const CARD_TILTS = [-2.2, 1.5, -1.2, 2.1, 1.1, -1.8, 1.7, -1.4];

export function getAnimalPool(difficulty: DifficultyId, customPack?: AnimalPack | null): Animal[] {
  if (customPack && customPack.animals.length > 0) {
    return customPack.animals;
  }
  const allowedTiers = new Set(DIFFICULTY_CONFIGS[difficulty].tiers);
  const filtered = BUILTIN_ANIMALS.filter((animal) => allowedTiers.has(animal.tier));
  return filtered.length > 0 ? filtered : BUILTIN_ANIMALS;
}

export function generateRound(
  index: number,
  difficulty: DifficultyId,
  customPack?: AnimalPack | null,
  rng: () => number = Math.random
): QuizRound {
  const cfg = DIFFICULTY_CONFIGS[difficulty];
  const pool = getAnimalPool(difficulty, customPack);
  const countRange = cfg.maxAnimals - cfg.minAnimals + 1;
  const count = cfg.minAnimals + Math.floor(rng() * countRange);

  const selected: Animal[] = [];

  // In Normal & Hard modes, encourage at least one signature trick/multi-leg card in most rounds
  if (!customPack && difficulty !== 'easy') {
    const signatureTier = difficulty === 'hard' ? 'hard' : 'normal';
    const signaturePool = pool.filter((a) => a.tier === signatureTier);
    if (signaturePool.length > 0 && rng() < 0.78) {
      selected.push(signaturePool[Math.floor(rng() * signaturePool.length)]);
    }
  }

  while (selected.length < count) {
    const candidate = pool[Math.floor(rng() * pool.length)];
    // Avoid having more than 3 identical animals in a single board when pool is large
    const sameCount = selected.filter((a) => a.id === candidate.id).length;
    if (pool.length >= 4 && sameCount >= 3) {
      continue;
    }
    selected.push(candidate);
  }

  // Shuffle card placement so signature card isn't always first
  for (let i = selected.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }

  const totalPaws = selected.reduce((sum, animal) => sum + animal.paws, 0);
  const options = generateDistractors(selected, totalPaws, rng);
  const cardTilts = selected.map((_, idx) => CARD_TILTS[(idx + index) % CARD_TILTS.length]);

  return {
    index,
    animals: selected,
    totalPaws,
    options,
    cardTilts,
  };
}

export function calculatePoints(
  correct: boolean,
  elapsedMs: number,
  timeLimitMs: number,
  nextStreak: number
): number {
  if (!correct) return 0;
  const base = 100;
  const clampedElapsed = Math.max(0, Math.min(elapsedMs, timeLimitMs));
  const remainingRatio = timeLimitMs > 0 ? (timeLimitMs - clampedElapsed) / timeLimitMs : 0;
  const speedBonus = Math.round(remainingRatio * 60);
  const streakBonus = Math.min(Math.max(0, nextStreak - 1) * 20, 100);
  return base + speedBonus + streakBonus;
}

export function computeGrade(accuracyPct: number, avgTimeSec: number, correctCount: number): RankGrade {
  if (correctCount === 0) return 'C';
  if (accuracyPct === 100 && avgTimeSec <= 3.8) return 'S+';
  if (accuracyPct >= 90) return 'S';
  if (accuracyPct >= 75) return 'A';
  if (accuracyPct >= 55) return 'B';
  return 'C';
}

export function computeSummary(params: {
  mode: GameMode;
  difficulty: DifficultyId;
  packName: string;
  score: number;
  maxStreak: number;
  records: RoundRecord[];
  isNewBest: boolean;
}): GameSummary {
  const totalRounds = params.records.length;
  const correctCount = params.records.filter((r) => r.correct).length;
  const accuracyPct = totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0;
  const totalElapsedMs = params.records.reduce((sum, r) => sum + r.elapsedMs, 0);
  const avgTimeSec = totalRounds > 0 ? Number((totalElapsedMs / totalRounds / 1000).toFixed(1)) : 0;
  const grade = computeGrade(accuracyPct, avgTimeSec, correctCount);

  return {
    mode: params.mode,
    difficulty: params.difficulty,
    packName: params.packName,
    score: params.score,
    correctCount,
    totalRounds,
    accuracyPct,
    avgTimeSec,
    maxStreak: params.maxStreak,
    grade,
    records: params.records,
    isNewBest: params.isNewBest,
  };
}

export function buildBreakdownGroups(animals: Animal[]): BreakdownItem[] {
  const map = new Map<string, BreakdownItem>();
  for (const animal of animals) {
    const existing = map.get(animal.id);
    if (existing) {
      existing.count += 1;
      existing.subtotal += animal.paws;
    } else {
      map.set(animal.id, {
        animal,
        count: 1,
        subtotal: animal.paws,
      });
    }
  }
  return Array.from(map.values());
}

export function formatBreakdownEquation(animals: Animal[], locale: Locale): string {
  const groups = buildBreakdownGroups(animals);
  const terms = groups.map((item) => {
    const name = locale === 'zh' ? item.animal.nameZh : item.animal.nameEn;
    return `${name} ×${item.count} (${item.subtotal})`;
  });
  const total = animals.reduce((sum, a) => sum + a.paws, 0);
  return `${terms.join(' + ')} = ${total}`;
}

export function formatShareText(summary: GameSummary, locale: Locale): string {
  const tiles = summary.records.map((r) => (r.correct ? '🐾' : r.selected === null ? '⏳' : '❌')).join('');
  if (locale === 'zh') {
    return [
      `🐾 爪子计算器 Paw Calculator [${summary.grade}]`,
      `得分 ${summary.score} · 正确率 ${summary.accuracyPct}% · 最长连击 ${summary.maxStreak} · 均时 ${summary.avgTimeSec}s`,
      `题包：${summary.packName}`,
      tiles,
      `https://adrianzhangx.github.io/paw-calculator/`,
    ].join('\n');
  }
  return [
    `🐾 Paw Calculator [${summary.grade}]`,
    `Score ${summary.score} · Accuracy ${summary.accuracyPct}% · Streak ${summary.maxStreak} · Avg ${summary.avgTimeSec}s`,
    `Deck: ${summary.packName}`,
    tiles,
    `https://adrianzhangx.github.io/paw-calculator/`,
  ].join('\n');
}
