import type { Animal } from '../types';

/**
 * Generates 4 sorted, strictly unique, non-negative answer choices containing `totalPaws`.
 * Candidates emulate realistic human counting mistakes (off by 2/4, mistaking 0-paw animals
 * for 2/4-paw ones, mistaking 6/8-leg invertebrates for 4-paw animals, or +/- 1 creature).
 */
export function generateDistractors(
  animals: Animal[],
  totalPaws: number,
  rng: () => number = Math.random
): number[] {
  const candidates = new Set<number>();

  const addCandidate = (value: number) => {
    if (Number.isInteger(value) && value >= 0 && value !== totalPaws) {
      candidates.add(value);
    }
  };

  // Biological / visual miscount traps
  for (const animal of animals) {
    if (animal.paws === 0) {
      addCandidate(totalPaws + 2);
      addCandidate(totalPaws + 4);
    } else if (animal.paws === 6 || animal.paws === 8) {
      addCandidate(totalPaws + (4 - animal.paws));
      addCandidate(totalPaws + (animal.paws === 8 ? -2 : 2));
    } else if (animal.paws === 2) {
      addCandidate(totalPaws + 2);
      addCandidate(totalPaws - 2);
    } else if (animal.paws === 4) {
      addCandidate(totalPaws - 2);
      addCandidate(totalPaws + 2);
      addCandidate(totalPaws - 4);
      addCandidate(totalPaws + 4);
    } else {
      addCandidate(totalPaws + 2);
      addCandidate(totalPaws - 2);
    }
  }

  // Standard off-by-even offsets so odd/even parity traps stay plausible
  for (const delta of [-4, -2, 2, 4, -6, 6, 8]) {
    addCandidate(totalPaws + delta);
  }

  const pool = Array.from(candidates);
  // Deterministic-friendly Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const picked = pool.slice(0, 3);

  // Fallback fill for edge cases such as totalPaws === 0 or tiny custom packs
  let fallback = totalPaws + 2;
  while (picked.length < 3) {
    if (fallback !== totalPaws && !picked.includes(fallback) && fallback >= 0) {
      picked.push(fallback);
    }
    fallback += 2;
  }

  return [totalPaws, ...picked].sort((a, b) => a - b);
}
