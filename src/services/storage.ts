import type { AnimalPack, DifficultyId, GameMode, Locale } from '../types';
import { DEFAULT_GROK_ENDPOINT, DEFAULT_GROK_MODEL } from './grokClient';

const BEST_SCORES_KEY = 'paw_calc_best_scores_v1';
const LOCALE_KEY = 'paw_calc_locale_v1';
const MUTE_KEY = 'paw_calc_muted_v1';
const CUSTOM_PACKS_KEY = 'paw_calc_custom_packs_v1';
const GROK_KEY_SESSION = 'paw_calc_grok_key_session';
const GROK_MODEL_KEY = 'paw_calc_grok_model_v1';
const GROK_ENDPOINT_KEY = 'paw_calc_grok_endpoint_v1';

function safeLocalGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

function safeSessionGet(key: string): string | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore session storage errors
  }
}

export function loadInitialLocale(): Locale {
  const saved = safeLocalGet(LOCALE_KEY);
  if (saved === 'zh' || saved === 'en') {
    return saved;
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('zh')) {
    return 'zh';
  }
  return 'en';
}

export function saveLocale(locale: Locale): void {
  safeLocalSet(LOCALE_KEY, locale);
}

export function loadMuted(): boolean {
  return safeLocalGet(MUTE_KEY) === '1';
}

export function saveMuted(muted: boolean): void {
  safeLocalSet(MUTE_KEY, muted ? '1' : '0');
}

export function loadBestScores(): Record<string, number> {
  const raw = safeLocalGet(BEST_SCORES_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function bestScoreKey(mode: GameMode, difficulty: DifficultyId): string {
  return `${mode}:${difficulty}`;
}

export function updateBestScore(mode: GameMode, difficulty: DifficultyId, score: number): boolean {
  const scores = loadBestScores();
  const key = bestScoreKey(mode, difficulty);
  const previous = scores[key] ?? 0;
  if (score > previous && score > 0) {
    scores[key] = score;
    safeLocalSet(BEST_SCORES_KEY, JSON.stringify(scores));
    return true;
  }
  return false;
}

export function loadSavedGrokPacks(): AnimalPack[] {
  const raw = safeLocalGet(CUSTOM_PACKS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AnimalPack[]) : [];
  } catch {
    return [];
  }
}

export function saveGrokPack(pack: AnimalPack): AnimalPack[] {
  const existing = loadSavedGrokPacks().filter((p) => p.id !== pack.id);
  const updated = [pack, ...existing].slice(0, 6);
  safeLocalSet(CUSTOM_PACKS_KEY, JSON.stringify(updated));
  return updated;
}

export function loadGrokSessionSettings() {
  return {
    apiKey: safeSessionGet(GROK_KEY_SESSION) ?? '',
    model: safeLocalGet(GROK_MODEL_KEY) ?? DEFAULT_GROK_MODEL,
    endpoint: safeLocalGet(GROK_ENDPOINT_KEY) ?? DEFAULT_GROK_ENDPOINT,
  };
}

export function saveGrokSessionSettings(apiKey: string, model: string, endpoint: string): void {
  safeSessionSet(GROK_KEY_SESSION, apiKey);
  safeLocalSet(GROK_MODEL_KEY, model || DEFAULT_GROK_MODEL);
  safeLocalSet(GROK_ENDPOINT_KEY, endpoint || DEFAULT_GROK_ENDPOINT);
}
