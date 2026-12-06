import { describe, expect, it } from 'vitest';
import { BUILTIN_ANIMALS, BUILTIN_PACK, DIFFICULTY_CONFIGS, PRESET_THEMED_PACKS } from '../src/data/animals';

describe('BUILTIN_ANIMALS & presets', () => {
  it('contains 16 unique illustrated animals covering 0, 2, 4, 6, and 8 paws', () => {
    expect(BUILTIN_ANIMALS).toHaveLength(16);

    const ids = new Set(BUILTIN_ANIMALS.map((a) => a.id));
    expect(ids.size).toBe(16);

    const pawValues = new Set(BUILTIN_ANIMALS.map((a) => a.paws));
    expect(Array.from(pawValues).sort((a, b) => a - b)).toEqual([0, 2, 4, 6, 8]);
  });

  it('uses relative ./animals/*.webp paths for every built-in card', () => {
    for (const animal of BUILTIN_ANIMALS) {
      expect(animal.image).toMatch(/^\.\/animals\/[a-z]+\.webp$/);
      expect(animal.nameZh.trim().length).toBeGreaterThan(0);
      expect(animal.nameEn.trim().length).toBeGreaterThan(0);
      expect(animal.funFactZh.trim().length).toBeGreaterThan(0);
      expect(animal.funFactEn.trim().length).toBeGreaterThan(0);
    }
  });

  it('has valid tier filtering and offline preset decks', () => {
    expect(BUILTIN_PACK.animals.length).toBe(16);
    expect(DIFFICULTY_CONFIGS.easy.tiers).toEqual(['easy']);
    expect(DIFFICULTY_CONFIGS.normal.tiers).toEqual(['easy', 'normal']);
    expect(DIFFICULTY_CONFIGS.hard.tiers).toEqual(['easy', 'normal', 'hard']);

    expect(PRESET_THEMED_PACKS.length).toBeGreaterThanOrEqual(2);
    for (const pack of PRESET_THEMED_PACKS) {
      expect(pack.animals.length).toBeGreaterThanOrEqual(5);
    }
  });
});
