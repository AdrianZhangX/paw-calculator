export type Locale = 'zh' | 'en';

export type DifficultyId = 'easy' | 'normal' | 'hard';

export type GameMode = 'classic' | 'blitz';

export type AnimalTier = 'easy' | 'normal' | 'hard';

export type AnimalCategory =
  | 'mammal'
  | 'bird'
  | 'reptile'
  | 'aquatic'
  | 'insect'
  | 'arachnid';

export interface Animal {
  id: string;
  nameZh: string;
  nameEn: string;
  paws: number;
  tier: AnimalTier;
  category: AnimalCategory;
  image?: string;
  emoji: string;
  funFactZh: string;
  funFactEn: string;
  anatomyNoteZh: string;
  anatomyNoteEn: string;
}

export interface DifficultyConfig {
  id: DifficultyId;
  tiers: AnimalTier[];
  minAnimals: number;
  maxAnimals: number;
  classicRounds: number;
  roundTimeMs: number;
  blitzTotalMs: number;
  pawValuesLabel: string;
}

export interface AnimalPack {
  id: string;
  nameZh: string;
  nameEn: string;
  descriptionZh: string;
  descriptionEn: string;
  source: 'builtin' | 'preset' | 'grok';
  animals: Animal[];
}

export interface QuizRound {
  index: number;
  animals: Animal[];
  totalPaws: number;
  options: number[];
  cardTilts: number[];
}

export interface RoundRecord {
  round: QuizRound;
  selected: number | null;
  correct: boolean;
  elapsedMs: number;
  pointsEarned: number;
}

export type RankGrade = 'S+' | 'S' | 'A' | 'B' | 'C';

export interface GameSummary {
  mode: GameMode;
  difficulty: DifficultyId;
  packName: string;
  score: number;
  correctCount: number;
  totalRounds: number;
  accuracyPct: number;
  avgTimeSec: number;
  maxStreak: number;
  grade: RankGrade;
  records: RoundRecord[];
  isNewBest: boolean;
}

export interface BreakdownItem {
  animal: Animal;
  count: number;
  subtotal: number;
}

export interface GrokConfig {
  apiKey: string;
  model: string;
  endpoint: string;
}
