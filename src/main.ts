import './styles/tokens.css';
import './styles/main.css';

import { BUILTIN_PACK, DIFFICULTY_CONFIGS, PRESET_THEMED_PACKS } from './data/animals';
import { calculatePoints, computeSummary, formatShareText, generateRound } from './engine/gameEngine';
import { MESSAGES } from './i18n/messages';
import { generateGrokAnimalPack } from './services/grokClient';
import { soundEngine } from './services/sound';
import {
  loadBestScores,
  loadGrokSessionSettings,
  loadInitialLocale,
  loadMuted,
  loadSavedGrokPacks,
  saveGrokPack,
  saveGrokSessionSettings,
  saveLocale,
  saveMuted,
  updateBestScore,
} from './services/storage';
import type { DifficultyId, GameMode, RoundRecord } from './types';
import { renderApp, type AppViewState } from './ui/render';

const rootEl = document.getElementById('app');
if (!rootEl) {
  throw new Error('Root element #app not found');
}
const root: HTMLElement = rootEl;

const initialGrok = loadGrokSessionSettings();
const initialMuted = loadMuted();
soundEngine.setMuted(initialMuted);

const state: AppViewState = {
  screen: 'menu',
  locale: loadInitialLocale(),
  muted: initialMuted,
  mode: 'classic',
  difficulty: 'normal',
  activePack: BUILTIN_PACK,
  savedGrokPacks: loadSavedGrokPacks(),
  bestScores: loadBestScores(),
  currentRound: null,
  roundNumber: 0,
  totalRounds: DIFFICULTY_CONFIGS.normal.classicRounds,
  score: 0,
  streak: 0,
  maxStreak: 0,
  remainingMs: DIFFICULTY_CONFIGS.normal.roundTimeMs,
  roundTimeLimitMs: DIFFICULTY_CONFIGS.normal.roundTimeMs,
  lastSelection: null,
  roundResolved: false,
  lastPointsEarned: 0,
  records: [],
  summary: null,
  copiedShare: false,
  fieldGuideOpen: false,
  guideFilterPaws: 'all',
  grokModalOpen: false,
  grokApiKey: initialGrok.apiKey,
  grokModel: initialGrok.model,
  grokEndpoint: initialGrok.endpoint,
  grokThemeInput: '',
  grokLoading: false,
  grokError: null,
};

let timerHandle: number | null = null;
let lastTickAt = 0;
let roundStartAt = 0;

function stopTimer() {
  if (timerHandle !== null) {
    window.clearInterval(timerHandle);
    timerHandle = null;
  }
}

function updateHudTimerDom() {
  const clockEl = document.getElementById('hud-clock');
  const fillEl = document.getElementById('hud-timer-fill');
  if (!clockEl || !fillEl) return;

  const limit =
    state.mode === 'blitz'
      ? DIFFICULTY_CONFIGS[state.difficulty].blitzTotalMs
      : state.roundTimeLimitMs;
  const pct = limit > 0 ? Math.max(0, Math.min(100, (state.remainingMs / limit) * 100)) : 0;
  clockEl.textContent = `⏱ ${(Math.max(0, state.remainingMs) / 1000).toFixed(1)}s`;
  clockEl.classList.toggle('is-urgent', pct <= 25);

  fillEl.style.width = `${pct.toFixed(1)}%`;
  fillEl.classList.toggle('is-urgent', pct <= 25);
  fillEl.classList.toggle('is-warning', pct > 25 && pct <= 50);
}

function startTimer() {
  stopTimer();
  lastTickAt = performance.now();
  timerHandle = window.setInterval(() => {
    if (state.screen !== 'playing') {
      stopTimer();
      return;
    }
    if (state.mode === 'classic' && state.roundResolved) {
      lastTickAt = performance.now();
      return;
    }

    const now = performance.now();
    const delta = now - lastTickAt;
    lastTickAt = now;
    state.remainingMs = Math.max(0, state.remainingMs - delta);
    updateHudTimerDom();

    if (state.remainingMs <= 0) {
      stopTimer();
      if (state.mode === 'classic') {
        handleAnswer(null);
      } else {
        if (!state.roundResolved && state.currentRound) {
          const elapsed = Math.round(now - roundStartAt);
          state.records.push({
            round: state.currentRound,
            selected: null,
            correct: false,
            elapsedMs: elapsed,
            pointsEarned: 0,
          });
        }
        finishGame();
      }
    }
  }, 80);
}

function render() {
  document.documentElement.lang = state.locale === 'zh' ? 'zh-CN' : 'en';
  document.title = MESSAGES[state.locale].appName + (state.locale === 'zh' ? ' · Paw Calculator' : ' · 爪子计算器');
  renderApp(root, state);
}

function getActivePackName(): string {
  return state.locale === 'zh' ? state.activePack.nameZh : state.activePack.nameEn;
}

function customPackOrNull() {
  return state.activePack.id === BUILTIN_PACK.id ? null : state.activePack;
}

function startGame() {
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  state.screen = 'playing';
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.records = [];
  state.roundNumber = 1;
  state.totalRounds = cfg.classicRounds;
  state.roundTimeLimitMs = cfg.roundTimeMs;
  state.remainingMs = state.mode === 'blitz' ? cfg.blitzTotalMs : cfg.roundTimeMs;
  state.lastSelection = null;
  state.roundResolved = false;
  state.lastPointsEarned = 0;
  state.copiedShare = false;
  state.summary = null;

  state.currentRound = generateRound(0, state.difficulty, customPackOrNull());
  roundStartAt = performance.now();
  soundEngine.playDeal();
  render();
  startTimer();
}

function advanceToNextRound() {
  if (state.screen !== 'playing') return;
  if (state.mode === 'classic' && state.roundNumber >= state.totalRounds) {
    finishGame();
    return;
  }
  if (state.mode === 'blitz' && state.remainingMs <= 0) {
    finishGame();
    return;
  }

  state.roundNumber += 1;
  state.lastSelection = null;
  state.roundResolved = false;
  state.lastPointsEarned = 0;
  if (state.mode === 'classic') {
    state.remainingMs = state.roundTimeLimitMs;
  }
  state.currentRound = generateRound(state.roundNumber - 1, state.difficulty, customPackOrNull());
  roundStartAt = performance.now();
  lastTickAt = roundStartAt;
  soundEngine.playDeal();
  render();
  if (state.mode === 'classic') {
    startTimer();
  }
}

function handleAnswer(selectedValue: number | null) {
  if (state.screen !== 'playing' || state.roundResolved || !state.currentRound) return;

  if (state.mode === 'classic') {
    stopTimer();
  }

  const elapsedMs = Math.max(100, Math.round(performance.now() - roundStartAt));
  const correct = selectedValue !== null && selectedValue === state.currentRound.totalPaws;

  if (correct) {
    state.streak += 1;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
    const pts = calculatePoints(true, elapsedMs, state.roundTimeLimitMs, state.streak);
    state.score += pts;
    state.lastPointsEarned = pts;
    soundEngine.playCorrect(state.streak);
  } else {
    state.streak = 0;
    state.lastPointsEarned = 0;
    soundEngine.playWrong();
  }

  state.lastSelection = selectedValue;
  state.roundResolved = true;

  const record: RoundRecord = {
    round: state.currentRound,
    selected: selectedValue,
    correct,
    elapsedMs,
    pointsEarned: state.lastPointsEarned,
  };
  state.records.push(record);
  render();
}

function finishGame() {
  stopTimer();
  const isNewBest = updateBestScore(state.mode, state.difficulty, state.score);
  state.bestScores = loadBestScores();
  state.summary = computeSummary({
    mode: state.mode,
    difficulty: state.difficulty,
    packName: getActivePackName(),
    score: state.score,
    maxStreak: state.maxStreak,
    records: state.records,
    isNewBest,
  });
  state.screen = 'results';
  soundEngine.playFinish();
  render();
}

function activatePackById(packId: string) {
  if (packId === BUILTIN_PACK.id) {
    state.activePack = BUILTIN_PACK;
    render();
    return;
  }
  const found =
    PRESET_THEMED_PACKS.find((p) => p.id === packId) ??
    state.savedGrokPacks.find((p) => p.id === packId);
  if (found) {
    state.activePack = found;
    state.guideFilterPaws = 'all';
    render();
  }
}

root.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  if (!target) return;

  // Backdrop click closes modal
  if (target.id === 'modal-field-guide') {
    state.fieldGuideOpen = false;
    render();
    return;
  }
  if (target.id === 'modal-grok-pack') {
    state.grokModalOpen = false;
    render();
    return;
  }

  const button = target.closest('button');
  if (!button) return;

  switch (button.id) {
    case 'btn-brand-home':
    case 'btn-quit-game':
    case 'btn-change-mode':
      stopTimer();
      state.screen = 'menu';
      render();
      return;
    case 'btn-locale':
      state.locale = state.locale === 'zh' ? 'en' : 'zh';
      saveLocale(state.locale);
      render();
      return;
    case 'btn-sound':
      state.muted = !state.muted;
      soundEngine.setMuted(state.muted);
      saveMuted(state.muted);
      render();
      return;
    case 'btn-field-guide':
      state.fieldGuideOpen = true;
      state.grokModalOpen = false;
      state.guideFilterPaws = 'all';
      render();
      return;
    case 'btn-close-guide':
      state.fieldGuideOpen = false;
      render();
      return;
    case 'btn-grok-pack':
      state.grokModalOpen = true;
      state.fieldGuideOpen = false;
      state.grokError = null;
      render();
      return;
    case 'btn-close-grok':
      state.grokModalOpen = false;
      render();
      return;
    case 'btn-reset-default-pack':
    case 'btn-modal-restore-builtin':
      state.activePack = BUILTIN_PACK;
      state.guideFilterPaws = 'all';
      render();
      return;
    case 'btn-start-game':
    case 'btn-play-again':
      startGame();
      return;
    case 'btn-next-round':
      advanceToNextRound();
      return;
    case 'btn-copy-share':
      if (state.summary) {
        const text = formatShareText(state.summary, state.locale);
        void navigator.clipboard?.writeText(text).catch(() => undefined);
        state.copiedShare = true;
        render();
      }
      return;
  }

  const action = button.dataset.action;
  if (action === 'select-mode' && button.dataset.mode) {
    state.mode = button.dataset.mode as GameMode;
    render();
  } else if (action === 'select-difficulty' && button.dataset.difficulty) {
    state.difficulty = button.dataset.difficulty as DifficultyId;
    render();
  } else if (action === 'pick-option' && button.dataset.value !== undefined) {
    handleAnswer(Number(button.dataset.value));
  } else if (action === 'guide-filter' && button.dataset.paws !== undefined) {
    state.guideFilterPaws = button.dataset.paws === 'all' ? 'all' : Number(button.dataset.paws);
    render();
  } else if (action === 'activate-pack' && button.dataset.packId) {
    activatePackById(button.dataset.packId);
  } else if (action === 'fill-theme-chip' && button.dataset.theme) {
    state.grokThemeInput = button.dataset.theme;
    const input = document.getElementById('input-grok-theme') as HTMLInputElement | null;
    if (input) {
      input.value = state.grokThemeInput;
      input.focus();
    }
  }
});

root.addEventListener('input', (event) => {
  const target = event.target as HTMLInputElement | null;
  if (!target) return;
  if (target.id === 'input-grok-key') {
    state.grokApiKey = target.value;
    saveGrokSessionSettings(state.grokApiKey, state.grokModel, state.grokEndpoint);
  } else if (target.id === 'input-grok-theme') {
    state.grokThemeInput = target.value;
  } else if (target.id === 'input-grok-model') {
    state.grokModel = target.value;
    saveGrokSessionSettings(state.grokApiKey, state.grokModel, state.grokEndpoint);
  } else if (target.id === 'input-grok-endpoint') {
    state.grokEndpoint = target.value;
    saveGrokSessionSettings(state.grokApiKey, state.grokModel, state.grokEndpoint);
  }
});

root.addEventListener('submit', async (event) => {
  const form = event.target as HTMLFormElement | null;
  if (!form || form.id !== 'grok-pack-form') return;
  event.preventDefault();

  saveGrokSessionSettings(state.grokApiKey, state.grokModel, state.grokEndpoint);
  state.grokLoading = true;
  state.grokError = null;
  render();

  try {
    const newPack = await generateGrokAnimalPack(
      {
        apiKey: state.grokApiKey,
        model: state.grokModel,
        endpoint: state.grokEndpoint,
      },
      state.grokThemeInput
    );
    state.savedGrokPacks = saveGrokPack(newPack);
    state.activePack = newPack;
    state.grokThemeInput = '';
    state.grokError = null;
  } catch (err) {
    state.grokError = err instanceof Error ? err.message : String(err);
  } finally {
    state.grokLoading = false;
    render();
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state.fieldGuideOpen || state.grokModalOpen) {
      state.fieldGuideOpen = false;
      state.grokModalOpen = false;
      render();
      return;
    }
  }

  if (state.fieldGuideOpen || state.grokModalOpen) return;
  if (state.screen !== 'playing' || !state.currentRound) return;

  if (!state.roundResolved && ['1', '2', '3', '4'].includes(event.key)) {
    const idx = Number(event.key) - 1;
    const chosen = state.currentRound.options[idx];
    if (chosen !== undefined) {
      event.preventDefault();
      handleAnswer(chosen);
    }
    return;
  }

  if (state.roundResolved && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    advanceToNextRound();
  }
});

render();
