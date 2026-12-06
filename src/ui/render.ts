import { BUILTIN_ANIMALS, BUILTIN_PACK, DIFFICULTY_CONFIGS, PRESET_THEMED_PACKS } from '../data/animals';
import { formatBreakdownEquation } from '../engine/gameEngine';
import { MESSAGES } from '../i18n/messages';
import { buildGrokPackPayload } from '../services/grokClient';
import { bestScoreKey } from '../services/storage';
import type {
  Animal,
  AnimalPack,
  DifficultyId,
  GameMode,
  GameSummary,
  Locale,
  QuizRound,
  RoundRecord,
} from '../types';

export type Screen = 'menu' | 'playing' | 'results';

export interface AppViewState {
  screen: Screen;
  locale: Locale;
  muted: boolean;
  mode: GameMode;
  difficulty: DifficultyId;
  activePack: AnimalPack;
  savedGrokPacks: AnimalPack[];
  bestScores: Record<string, number>;
  // Active game
  currentRound: QuizRound | null;
  roundNumber: number;
  totalRounds: number;
  score: number;
  streak: number;
  maxStreak: number;
  remainingMs: number;
  roundTimeLimitMs: number;
  lastSelection: number | null;
  roundResolved: boolean;
  lastPointsEarned: number;
  records: RoundRecord[];
  // Results
  summary: GameSummary | null;
  copiedShare: boolean;
  // Modals
  fieldGuideOpen: boolean;
  guideFilterPaws: number | 'all';
  grokModalOpen: boolean;
  grokApiKey: string;
  grokModel: string;
  grokEndpoint: string;
  grokThemeInput: string;
  grokLoading: boolean;
  grokError: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function animalName(animal: Animal, locale: Locale): string {
  return locale === 'zh' ? animal.nameZh : animal.nameEn;
}

function packName(pack: AnimalPack, locale: Locale): string {
  return locale === 'zh' ? pack.nameZh : pack.nameEn;
}

function packDesc(pack: AnimalPack, locale: Locale): string {
  return locale === 'zh' ? pack.descriptionZh : pack.descriptionEn;
}

function renderAnimalVisual(animal: Animal, locale: Locale): string {
  if (animal.image) {
    return `<img src="${escapeHtml(animal.image)}" alt="${escapeHtml(animalName(animal, locale))}" loading="eager" />`;
  }
  return `<div class="animal-emoji-art" aria-hidden="true">${escapeHtml(animal.emoji)}</div>`;
}

function renderHeader(state: AppViewState): string {
  const t = MESSAGES[state.locale];
  const nextLocaleLabel = state.locale === 'zh' ? 'EN' : '中文';
  return `
    <header class="top-header">
      <div class="header-inner">
        <button id="btn-brand-home" type="button" class="brand-btn" aria-label="${escapeHtml(t.appName)}">
          <img src="./favicon.svg" alt="" class="brand-icon" />
          <span class="brand-name">${escapeHtml(t.appName)}</span>
          <span class="brand-sub">${escapeHtml(t.tagline)}</span>
        </button>
        <div class="header-actions">
          <button id="btn-field-guide" type="button" class="nav-pill">
            <span>📖</span>
            <span>${escapeHtml(t.navFieldGuide)}</span>
          </button>
          <button id="btn-grok-pack" type="button" class="nav-pill nav-pill--accent">
            <span>✨</span>
            <span>${escapeHtml(t.navGrokPack)}</span>
          </button>
          <button id="btn-sound" type="button" class="nav-pill" aria-pressed="${state.muted ? 'true' : 'false'}" aria-label="${escapeHtml(state.muted ? t.navSoundOff : t.navSoundOn)}">
            <span>${state.muted ? '🔇' : '🔊'}</span>
            <span class="sound-label">${escapeHtml(state.muted ? t.navSoundOff : t.navSoundOn)}</span>
          </button>
          <button id="btn-locale" type="button" class="nav-pill" aria-label="Switch language">
            <span>🌐</span>
            <span>${nextLocaleLabel}</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderMenuScreen(state: AppViewState): string {
  const t = MESSAGES[state.locale];
  const fanIds = ['cat', 'chick', 'panda', 'goldfish', 'octopus'];
  const fanAnimals = fanIds
    .map((id) => BUILTIN_ANIMALS.find((a) => a.id === id))
    .filter((a): a is Animal => Boolean(a));
  const fanAngles = [-8, -4, 0, 4, 8];

  const isCustomPack = state.activePack.id !== BUILTIN_PACK.id;
  const activeBest = state.bestScores[bestScoreKey(state.mode, state.difficulty)] ?? 0;

  return `
    <section class="menu-screen">
      <div class="hero-panel">
        <div class="hero-copy">
          <h1>${escapeHtml(t.heroTitle)}</h1>
          <p>${escapeHtml(t.heroSubtitle)}</p>
        </div>
        <div class="deck-fan" aria-hidden="true">
          ${fanAnimals
            .map(
              (animal, idx) => `
              <div class="fan-card" style="transform: rotate(${fanAngles[idx]}deg); z-index: ${idx + 1};">
                <img src="${escapeHtml(animal.image ?? '')}" alt="" />
                <span>${escapeHtml(t.pawsUnit(animal.paws))}</span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>

      <div>
        <p class="setup-section-label">${escapeHtml(t.modeSectionLabel)}</p>
        <div class="mode-grid">
          ${(['classic', 'blitz'] as GameMode[])
            .map((modeId) => {
              const info = t.modes[modeId];
              const selected = state.mode === modeId ? 'is-selected' : '';
              return `
                <button
                  id="btn-mode-${modeId}"
                  type="button"
                  class="choice-card ${selected}"
                  data-action="select-mode"
                  data-mode="${modeId}"
                >
                  <div class="choice-card-top">
                    <span class="choice-card-title">${escapeHtml(info.title)}</span>
                  </div>
                  <span class="choice-card-desc">${escapeHtml(info.desc)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <div>
        <p class="setup-section-label">${escapeHtml(t.difficultySectionLabel)}</p>
        <div class="difficulty-grid">
          ${(['easy', 'normal', 'hard'] as DifficultyId[])
            .map((diffId) => {
              const info = t.difficulties[diffId];
              const best = state.bestScores[bestScoreKey(state.mode, diffId)] ?? 0;
              const selected = state.difficulty === diffId ? 'is-selected' : '';
              return `
                <button
                  id="btn-diff-${diffId}"
                  type="button"
                  class="choice-card ${selected}"
                  data-action="select-difficulty"
                  data-difficulty="${diffId}"
                >
                  <div class="choice-card-top">
                    <span class="choice-card-title">${escapeHtml(info.title)}</span>
                    <span class="paw-badge">${escapeHtml(info.badge)}</span>
                  </div>
                  <span class="choice-card-desc">${escapeHtml(info.desc)}</span>
                  <span class="choice-card-footer">${escapeHtml(t.bestScoreLabel)}: ${best}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      ${
        isCustomPack
          ? `
        <div class="active-pack-banner">
          <span>✨ ${escapeHtml(t.activePackPrefix)} ${escapeHtml(packName(state.activePack, state.locale))} (${state.activePack.animals.length})</span>
          <button id="btn-reset-default-pack" type="button" class="text-link-btn">
            ${escapeHtml(t.resetDefaultPack)}
          </button>
        </div>
      `
          : ''
      }

      <div class="start-row">
        <button id="btn-start-game" type="button" class="btn-primary">
          <span>▶</span>
          <span>${escapeHtml(t.startGame)}</span>
        </button>
        <span class="setup-hint">
          ${escapeHtml(t.bestScoreLabel)}: <strong>${activeBest}</strong> · ${escapeHtml(t.keyboardHint)}
        </span>
      </div>
    </section>
  `;
}

function computeGridColsClass(count: number): string {
  if (count <= 2) return 'cols-2';
  if (count === 3 || count === 5 || count === 6) return 'cols-3';
  return 'cols-4';
}

function renderGameplayScreen(state: AppViewState): string {
  const t = MESSAGES[state.locale];
  const round = state.currentRound;
  if (!round) return '';

  const timerLimit =
    state.mode === 'blitz'
      ? DIFFICULTY_CONFIGS[state.difficulty].blitzTotalMs
      : state.roundTimeLimitMs;
  const pct = timerLimit > 0 ? Math.max(0, Math.min(100, (state.remainingMs / timerLimit) * 100)) : 0;
  const secsText = `${(Math.max(0, state.remainingMs) / 1000).toFixed(1)}s`;
  const clockClass = pct <= 25 ? 'is-urgent' : '';
  const barClass = pct <= 25 ? 'is-urgent' : pct <= 50 ? 'is-warning' : '';

  const roundBadge =
    state.mode === 'classic'
      ? t.roundCounter(state.roundNumber, state.totalRounds)
      : t.blitzRoundCounter(state.roundNumber);

  const colsClass = computeGridColsClass(round.animals.length);
  const isLastClassicRound = state.mode === 'classic' && state.roundNumber >= state.totalRounds;
  const wasCorrect = state.roundResolved && state.lastSelection === round.totalPaws;

  let feedbackHtml = '';
  if (state.roundResolved) {
    const headline = wasCorrect
      ? t.correctFeedback(state.lastPointsEarned)
      : state.lastSelection === null
        ? t.timeoutFeedback(round.totalPaws)
        : t.wrongFeedback(round.totalPaws);
    const equation = formatBreakdownEquation(round.animals, state.locale);
    feedbackHtml = `
      <div class="feedback-strip ${wasCorrect ? 'is-correct' : 'is-wrong'}" role="status" aria-live="polite">
        <div class="feedback-text-group">
          <div class="feedback-headline">${escapeHtml(headline)}</div>
          <div class="breakdown-equation">${escapeHtml(equation)}</div>
        </div>
        <button id="btn-next-round" type="button" class="btn-primary">
          ${escapeHtml(isLastClassicRound ? t.viewResults : t.nextRound)} →
        </button>
      </div>
    `;
  }

  return `
    <section class="game-screen">
      <div class="hud-bar">
        <div class="hud-row">
          <div class="hud-group">
            <span class="hud-pill" id="hud-round">${escapeHtml(roundBadge)}</span>
            <span class="hud-pill" id="hud-score">${escapeHtml(t.scoreLabel)}: ${state.score}</span>
            ${
              state.streak >= 2
                ? `<span class="hud-pill hud-pill--streak">🔥 ${escapeHtml(t.streakLabel(state.streak))}</span>`
                : ''
            }
          </div>
          <div class="hud-group">
            <span class="hud-pill hud-pill--clock ${clockClass}" id="hud-clock">⏱ ${secsText}</span>
            <button id="btn-quit-game" type="button" class="nav-pill">${escapeHtml(t.quitToMenu)}</button>
          </div>
        </div>
        <div class="timer-track" aria-hidden="true">
          <div id="hud-timer-fill" class="timer-fill ${barClass}" style="width: ${pct.toFixed(1)}%;"></div>
        </div>
      </div>

      <div class="animal-stage">
        <div class="animal-grid ${colsClass}">
          ${round.animals
            .map((animal, idx) => {
              const tilt = round.cardTilts[idx] ?? 0;
              const delay = idx * 45;
              const zeroClass = animal.paws === 0 ? 'is-zero' : '';
              return `
                <div
                  class="animal-card ${state.roundResolved ? 'is-revealed' : ''}"
                  style="--card-tilt: ${tilt}deg; --stagger: ${delay}ms;"
                >
                  ${
                    state.roundResolved
                      ? `<span class="animal-paw-reveal ${zeroClass}">${escapeHtml(t.pawsUnit(animal.paws))}</span>`
                      : ''
                  }
                  <div class="animal-thumb-wrap">
                    ${renderAnimalVisual(animal, state.locale)}
                  </div>
                  <div class="animal-label">${escapeHtml(animalName(animal, state.locale))}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      ${feedbackHtml}

      <div class="question-area">
        <h2 class="question-heading">${escapeHtml(t.questionPrompt)}</h2>
        <div class="options-grid">
          ${round.options
            .map((opt, idx) => {
              let stateClass = '';
              if (state.roundResolved) {
                if (opt === round.totalPaws) {
                  stateClass = 'is-correct';
                } else if (opt === state.lastSelection) {
                  stateClass = 'is-wrong';
                } else {
                  stateClass = 'is-dimmed';
                }
              }
              return `
                <button
                  id="opt-${idx}"
                  type="button"
                  class="option-btn ${stateClass}"
                  data-action="pick-option"
                  data-value="${opt}"
                  ${state.roundResolved ? 'disabled' : ''}
                >
                  <span class="option-keycap">${idx + 1}</span>
                  <span class="option-value">${opt}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="game-footer-hint">${escapeHtml(t.keyboardHint)}</div>
      </div>
    </section>
  `;
}

function renderResultsScreen(state: AppViewState): string {
  const t = MESSAGES[state.locale];
  const summary = state.summary;
  if (!summary) return '';

  const missed = summary.records.filter((r) => !r.correct);

  return `
    <section class="results-screen">
      <div class="results-hero">
        <div class="grade-medal" aria-label="Grade ${summary.grade}">${summary.grade}</div>
        <div class="results-hero-copy">
          ${summary.isNewBest ? `<span class="new-best-tag">🏆 ${escapeHtml(t.newBestBadge)}</span>` : ''}
          <h1>${escapeHtml(t.resultsTitle)}</h1>
          <p>${escapeHtml(t.gradeDescriptions[summary.grade])}</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">${escapeHtml(t.statScore)}</div>
          <div class="stat-value" id="res-score">${summary.score}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">${escapeHtml(t.statAccuracy)}</div>
          <div class="stat-value" id="res-accuracy">${summary.accuracyPct}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">${escapeHtml(t.statAvgTime)}</div>
          <div class="stat-value">${summary.avgTimeSec}s</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">${escapeHtml(t.statMaxStreak)}</div>
          <div class="stat-value">${summary.maxStreak}</div>
        </div>
      </div>

      <div class="review-panel">
        ${
          missed.length === 0
            ? `
          <h2>🌟 ${escapeHtml(t.flawlessTitle)}</h2>
          <p style="margin: 0; color: var(--ink-secondary);">${escapeHtml(t.flawlessDesc)}</p>
        `
            : `
          <h2>${escapeHtml(t.missedTitle)} (${missed.length})</h2>
          <div class="missed-list">
            ${missed
              .map(
                (rec) => `
              <div class="missed-item">
                <div class="missed-meta">
                  <span>
                    ${rec.round.animals.map((a) => escapeHtml(a.emoji)).join(' ')}
                  </span>
                  <span>
                    <span class="missed-pick">${escapeHtml(t.yourPickLabel(rec.selected))}</span>
                    ·
                    <span class="missed-correct">${escapeHtml(t.correctAnswerLabel(rec.round.totalPaws))}</span>
                  </span>
                </div>
                <div class="breakdown-equation">
                  ${escapeHtml(formatBreakdownEquation(rec.round.animals, state.locale))}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `
        }
      </div>

      <div class="results-actions">
        <button id="btn-play-again" type="button" class="btn-primary">
          ↻ ${escapeHtml(t.playAgain)}
        </button>
        <button id="btn-change-mode" type="button" class="btn-secondary">
          ${escapeHtml(t.changeMode)}
        </button>
        <button id="btn-copy-share" type="button" class="btn-secondary">
          ${escapeHtml(state.copiedShare ? t.copiedShare : t.copyShare)}
        </button>
      </div>
    </section>
  `;
}

function renderFieldGuideModal(state: AppViewState): string {
  if (!state.fieldGuideOpen) return '';
  const t = MESSAGES[state.locale];
  const deckAnimals = state.activePack.animals;
  const pawCounts = Array.from(new Set(deckAnimals.map((a) => a.paws))).sort((a, b) => a - b);
  const visibleAnimals =
    state.guideFilterPaws === 'all'
      ? deckAnimals
      : deckAnimals.filter((a) => a.paws === state.guideFilterPaws);

  return `
    <div class="modal-backdrop" id="modal-field-guide" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <h2 id="guide-title">${escapeHtml(t.fieldGuideTitle)}</h2>
            <p>${escapeHtml(t.fieldGuideSubtitle)}</p>
          </div>
          <button id="btn-close-guide" type="button" class="modal-close-btn">
            ✕ ${escapeHtml(t.closeModal)}
          </button>
        </div>
        <div class="modal-body">
          <div class="filter-pills">
            <button
              type="button"
              class="filter-pill ${state.guideFilterPaws === 'all' ? 'is-active' : ''}"
              data-action="guide-filter"
              data-paws="all"
            >
              ${escapeHtml(t.filterAll)} (${deckAnimals.length})
            </button>
            ${pawCounts
              .map(
                (n) => `
              <button
                type="button"
                class="filter-pill ${state.guideFilterPaws === n ? 'is-active' : ''}"
                data-action="guide-filter"
                data-paws="${n}"
              >
                ${escapeHtml(t.filterPaws(n))}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="guide-grid">
            ${visibleAnimals
              .map(
                (animal) => `
              <div class="guide-card">
                <div class="guide-thumb">
                  ${renderAnimalVisual(animal, state.locale)}
                </div>
                <div class="guide-info">
                  <div class="guide-title-row">
                    <span class="guide-name">${escapeHtml(animalName(animal, state.locale))}</span>
                    <span class="paw-badge">${escapeHtml(t.pawsUnit(animal.paws))}</span>
                  </div>
                  <div class="guide-fact">
                    ${escapeHtml(state.locale === 'zh' ? animal.funFactZh : animal.funFactEn)}
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderGrokModal(state: AppViewState): string {
  if (!state.grokModalOpen) return '';
  const t = MESSAGES[state.locale];
  const samplePayload = JSON.stringify(
    buildGrokPackPayload(state.grokModel, state.grokThemeInput || 'Arctic Wildlife'),
    null,
    2
  );

  return `
    <div class="modal-backdrop" id="modal-grok-pack" role="dialog" aria-modal="true" aria-labelledby="grok-title">
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <h2 id="grok-title">${escapeHtml(t.grokTitle)}</h2>
            <p>${escapeHtml(t.grokSubtitle)}</p>
          </div>
          <button id="btn-close-grok" type="button" class="modal-close-btn">
            ✕ ${escapeHtml(t.closeModal)}
          </button>
        </div>
        <div class="modal-body">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <h3 class="pack-section-title" style="margin:0;">${escapeHtml(t.grokPresetHeading)}</h3>
              ${
                state.activePack.id !== BUILTIN_PACK.id
                  ? `<button id="btn-modal-restore-builtin" type="button" class="text-link-btn">${escapeHtml(t.grokRestoreDefault)}</button>`
                  : ''
              }
            </div>
            <div class="preset-pack-grid">
              ${PRESET_THEMED_PACKS.map((pack) => {
                const isActive = state.activePack.id === pack.id;
                return `
                  <div class="pack-card ${isActive ? 'is-active' : ''}">
                    <div class="pack-card-emojis">${pack.animals.map((a) => escapeHtml(a.emoji)).join('')}</div>
                    <div class="choice-card-top">
                      <strong>${escapeHtml(packName(pack, state.locale))}</strong>
                      ${isActive ? `<span class="paw-badge">${escapeHtml(t.grokActiveBadge)}</span>` : ''}
                    </div>
                    <div class="guide-fact">${escapeHtml(packDesc(pack, state.locale))}</div>
                    <div>
                      <button
                        type="button"
                        class="btn-secondary"
                        style="padding: 8px 14px; font-size: 0.84rem;"
                        data-action="activate-pack"
                        data-pack-id="${escapeHtml(pack.id)}"
                      >
                        ${escapeHtml(isActive ? t.grokActiveBadge : t.grokUseDeck)}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          ${
            state.savedGrokPacks.length > 0
              ? `
            <div>
              <h3 class="pack-section-title">${escapeHtml(t.grokSavedHeading)}</h3>
              <div class="preset-pack-grid">
                ${state.savedGrokPacks
                  .map((pack) => {
                    const isActive = state.activePack.id === pack.id;
                    return `
                      <div class="pack-card ${isActive ? 'is-active' : ''}">
                        <div class="pack-card-emojis">${pack.animals.map((a) => escapeHtml(a.emoji)).join('')}</div>
                        <div class="choice-card-top">
                          <strong>${escapeHtml(packName(pack, state.locale))}</strong>
                          ${isActive ? `<span class="paw-badge">${escapeHtml(t.grokActiveBadge)}</span>` : ''}
                        </div>
                        <div class="guide-fact">${escapeHtml(packDesc(pack, state.locale))}</div>
                        <div>
                          <button
                            type="button"
                            class="btn-secondary"
                            style="padding: 8px 14px; font-size: 0.84rem;"
                            data-action="activate-pack"
                            data-pack-id="${escapeHtml(pack.id)}"
                          >
                            ${escapeHtml(isActive ? t.grokActiveBadge : t.grokUseDeck)}
                          </button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          <form id="grok-pack-form" class="grok-form-card">
            <h3 class="pack-section-title" style="margin:0;">${escapeHtml(t.grokCustomHeading)}</h3>
            <div class="privacy-note">🔒 ${escapeHtml(t.grokPrivacyNote)}</div>

            <div class="field-group">
              <label for="input-grok-key">${escapeHtml(t.grokKeyLabel)}</label>
              <input
                id="input-grok-key"
                type="password"
                class="text-input"
                autocomplete="off"
                placeholder="${escapeHtml(t.grokKeyPlaceholder)}"
                value="${escapeHtml(state.grokApiKey)}"
              />
            </div>

            <div class="field-group">
              <label for="input-grok-theme">${escapeHtml(t.grokThemeLabel)}</label>
              <input
                id="input-grok-theme"
                type="text"
                class="text-input"
                placeholder="${escapeHtml(t.grokThemePlaceholder)}"
                value="${escapeHtml(state.grokThemeInput)}"
              />
              <div class="topic-chips">
                ${t.grokThemeChips
                  .map(
                    (chip) => `
                  <button
                    type="button"
                    class="topic-chip"
                    data-action="fill-theme-chip"
                    data-theme="${escapeHtml(chip)}"
                  >
                    + ${escapeHtml(chip)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="two-col-fields">
              <div class="field-group">
                <label for="input-grok-model">${escapeHtml(t.grokModelLabel)}</label>
                <input
                  id="input-grok-model"
                  type="text"
                  class="text-input"
                  value="${escapeHtml(state.grokModel)}"
                />
              </div>
              <div class="field-group">
                <label for="input-grok-endpoint">${escapeHtml(t.grokEndpointLabel)}</label>
                <input
                  id="input-grok-endpoint"
                  type="url"
                  class="text-input"
                  value="${escapeHtml(state.grokEndpoint)}"
                />
              </div>
            </div>

            ${state.grokError ? `<div class="form-error">${escapeHtml(state.grokError)}</div>` : ''}

            <div>
              <button
                id="btn-generate-grok"
                type="submit"
                class="btn-primary"
                ${state.grokLoading ? 'disabled' : ''}
              >
                ${escapeHtml(state.grokLoading ? t.grokGeneratingBtn : t.grokGenerateBtn)}
              </button>
            </div>

            <details class="payload-details">
              <summary>${escapeHtml(t.grokPayloadToggle)}</summary>
              <pre class="payload-pre">${escapeHtml(samplePayload)}</pre>
            </details>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function renderApp(root: HTMLElement, state: AppViewState): void {
  let content = '';
  if (state.screen === 'menu') {
    content = renderMenuScreen(state);
  } else if (state.screen === 'playing') {
    content = renderGameplayScreen(state);
  } else {
    content = renderResultsScreen(state);
  }

  root.innerHTML = `
    <div class="app-shell">
      ${renderHeader(state)}
      <main class="main-container">
        ${content}
      </main>
      ${renderFieldGuideModal(state)}
      ${renderGrokModal(state)}
    </div>
  `;
}
