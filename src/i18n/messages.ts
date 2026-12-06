import type { DifficultyId, GameMode, Locale, RankGrade } from '../types';

export interface Messages {
  appName: string;
  tagline: string;
  navFieldGuide: string;
  navGrokPack: string;
  navSoundOn: string;
  navSoundOff: string;
  heroTitle: string;
  heroSubtitle: string;
  modeSectionLabel: string;
  modes: Record<GameMode, { title: string; desc: string }>;
  difficultySectionLabel: string;
  difficulties: Record<DifficultyId, { title: string; badge: string; desc: string }>;
  activePackPrefix: string;
  resetDefaultPack: string;
  startGame: string;
  bestScoreLabel: string;
  roundCounter: (current: number, total: number) => string;
  blitzRoundCounter: (current: number) => string;
  scoreLabel: string;
  streakLabel: (n: number) => string;
  questionPrompt: string;
  pawsUnit: (count: number) => string;
  correctFeedback: (pts: number) => string;
  wrongFeedback: (answer: number) => string;
  timeoutFeedback: (answer: number) => string;
  nextRound: string;
  viewResults: string;
  quitToMenu: string;
  keyboardHint: string;
  resultsTitle: string;
  newBestBadge: string;
  gradeDescriptions: Record<RankGrade, string>;
  statScore: string;
  statAccuracy: string;
  statAvgTime: string;
  statMaxStreak: string;
  missedTitle: string;
  flawlessTitle: string;
  flawlessDesc: string;
  yourPickLabel: (val: number | null) => string;
  correctAnswerLabel: (val: number) => string;
  playAgain: string;
  changeMode: string;
  copyShare: string;
  copiedShare: string;
  fieldGuideTitle: string;
  fieldGuideSubtitle: string;
  filterAll: string;
  filterPaws: (n: number) => string;
  grokTitle: string;
  grokSubtitle: string;
  grokPresetHeading: string;
  grokUseDeck: string;
  grokActiveBadge: string;
  grokRestoreDefault: string;
  grokCustomHeading: string;
  grokPrivacyNote: string;
  grokKeyLabel: string;
  grokKeyPlaceholder: string;
  grokThemeLabel: string;
  grokThemePlaceholder: string;
  grokThemeChips: string[];
  grokModelLabel: string;
  grokEndpointLabel: string;
  grokGenerateBtn: string;
  grokGeneratingBtn: string;
  grokPayloadToggle: string;
  grokSavedHeading: string;
  closeModal: string;
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    appName: 'Paw Calculator',
    tagline: 'Visual Zoology & Speed Arithmetic',
    navFieldGuide: 'Field Guide',
    navGrokPack: 'Grok AI Pack',
    navSoundOn: 'Sound On',
    navSoundOff: 'Muted',
    heroTitle: 'Count Every Paw Before the Clock Runs Out',
    heroSubtitle:
      'Spot every creature on the board, tally their paws, feet, and tentacles, and pick the exact total.',
    modeSectionLabel: 'Choose Mode',
    modes: {
      classic: {
        title: 'Classic Expedition',
        desc: '10–12 curated rounds with speed & streak multipliers',
      },
      blitz: {
        title: '60s Rapid Blitz',
        desc: 'Solve as many boards as possible before 60 seconds expire',
      },
    },
    difficultySectionLabel: 'Choose Difficulty',
    difficulties: {
      easy: {
        title: 'Paw Basics',
        badge: '2 · 4 paws',
        desc: '2–4 friendly pets & birds per round (15s)',
      },
      normal: {
        title: 'Wild Mix',
        badge: '0 · 2 · 4 paws',
        desc: '3–6 cards · watch out for legless fish & snakes (12s)',
      },
      hard: {
        title: 'Zoology Master',
        badge: '0 · 2 · 4 · 6 · 8',
        desc: '4–8 cards · insects (6) and octopuses & spiders (8) join in (10s)',
      },
    },
    activePackPrefix: 'Active Deck:',
    resetDefaultPack: 'Switch to Standard Deck',
    startGame: 'Start Quiz',
    bestScoreLabel: 'Best',
    roundCounter: (current, total) => `Round ${current} / ${total}`,
    blitzRoundCounter: (current) => `Board #${current}`,
    scoreLabel: 'Score',
    streakLabel: (n) => `${n}x streak`,
    questionPrompt: 'How many paws, feet & legs in total?',
    pawsUnit: (count) => (count === 1 ? '1 paw' : `${count} paws`),
    correctFeedback: (pts) => `Spot on! +${pts} pts`,
    wrongFeedback: (answer) => `Not quite — exact total is ${answer}`,
    timeoutFeedback: (answer) => `Time's up! Exact total is ${answer}`,
    nextRound: 'Next Board',
    viewResults: 'View Summary',
    quitToMenu: 'Menu',
    keyboardHint: 'Keys 1–4 to answer · Space / Enter for next',
    resultsTitle: 'Expedition Complete',
    newBestBadge: 'New Personal Best!',
    gradeDescriptions: {
      'S+': 'Lightning Zoologist — Flawless & blazing fast',
      S: 'Master Naturalist — Sharp eye and steady math',
      A: 'Field Explorer — Great mental tally',
      B: 'Junior Tracker — Watch those zero-leg decoys',
      C: 'Warm-up Complete — Check the Field Guide & try again',
    },
    statScore: 'Final Score',
    statAccuracy: 'Accuracy',
    statAvgTime: 'Avg Speed',
    statMaxStreak: 'Best Streak',
    missedTitle: 'Boards to Review',
    flawlessTitle: 'Flawless Run!',
    flawlessDesc: 'You counted every single creature without a single miss.',
    yourPickLabel: (val) => (val === null ? 'Timed out' : `Your pick: ${val}`),
    correctAnswerLabel: (val) => `Correct: ${val}`,
    playAgain: 'Play Again',
    changeMode: 'Change Setup',
    copyShare: 'Copy Result Card',
    copiedShare: 'Copied!',
    fieldGuideTitle: 'Animal Field Guide',
    fieldGuideSubtitle: 'Know every creature’s exact leg & paw count before heading out.',
    filterAll: 'All',
    filterPaws: (n) => `${n} paws`,
    grokTitle: 'Custom & Grok AI Animal Packs',
    grokSubtitle:
      'Play an offline themed pack immediately or bring your own xAI Grok API key to generate brand-new species decks in your browser.',
    grokPresetHeading: 'Quick Offline Decks',
    grokUseDeck: 'Use This Deck',
    grokActiveBadge: 'Active',
    grokRestoreDefault: 'Restore 16-Card Illustrated Deck',
    grokCustomHeading: 'Generate with xAI Grok API (BYOK)',
    grokPrivacyNote:
      'Zero backend: your API key stays in browser sessionStorage only and talks directly to api.x.ai.',
    grokKeyLabel: 'xAI API Key',
    grokKeyPlaceholder: 'xai-...',
    grokThemeLabel: 'Pack Theme',
    grokThemePlaceholder: 'e.g. Rainforest Bugs & Frogs, Arctic Wildlife, Farmyard Friends',
    grokThemeChips: ['Arctic Wildlife', 'Rainforest Insects & Frogs', 'African Safari'],
    grokModelLabel: 'Model',
    grokEndpointLabel: 'Chat Completions Endpoint',
    grokGenerateBtn: 'Generate Custom Pack',
    grokGeneratingBtn: 'Asking Grok...',
    grokPayloadToggle: 'Preview xAI REST JSON payload',
    grokSavedHeading: 'Your Generated Packs',
    closeModal: 'Close',
  },
  zh: {
    appName: '爪子计算器',
    tagline: '趣味博物心算小游戏',
    navFieldGuide: '动物图鉴',
    navGrokPack: 'Grok AI 题包',
    navSoundOn: '音效开',
    navSoundOff: '已静音',
    heroTitle: '一眼数清所有小动物一共有多少只爪子',
    heroSubtitle: '每一轮会弹出多只不同动物卡片，迅速心算它们的爪、脚或触腕总数并选出正确答案！',
    modeSectionLabel: '选择玩法模式',
    modes: {
      classic: {
        title: '经典闯关',
        desc: '10–12 轮精选题目，支持手速加分与连击倍率',
      },
      blitz: {
        title: '60 秒极速挑战',
        desc: '倒计时 60 秒内尽可能多答对题目，刷新手速极限',
      },
    },
    difficultySectionLabel: '选择难度',
    difficulties: {
      easy: {
        title: '萌宠入门',
        badge: '2 · 4 爪',
        desc: '每轮 2–4 只常见萌宠与鸟类（每题 15 秒）',
      },
      normal: {
        title: '自然进阶',
        badge: '0 · 2 · 4 爪',
        desc: '每轮 3–6 只 · 小心鱼和蛇 0 只爪的陷阱（12 秒）',
      },
      hard: {
        title: '博物大师',
        badge: '0 · 2 · 4 · 6 · 8',
        desc: '每轮 4–8 只 · 昆虫 6 条腿与章鱼/蜘蛛 8 只足混战（10 秒）',
      },
    },
    activePackPrefix: '当前题包：',
    resetDefaultPack: '切回手绘标准图鉴',
    startGame: '开始挑战',
    bestScoreLabel: '最高分',
    roundCounter: (current, total) => `第 ${current} / ${total} 轮`,
    blitzRoundCounter: (current) => `第 ${current} 题`,
    scoreLabel: '当前得分',
    streakLabel: (n) => `${n} 连击`,
    questionPrompt: '图中的所有动物总共有多少只爪子？',
    pawsUnit: (count) => `${count} 爪`,
    correctFeedback: (pts) => `回答正确！+${pts} 分`,
    wrongFeedback: (answer) => `差一点，正确答案是 ${answer} 只爪`,
    timeoutFeedback: (answer) => `时间到！正确答案是 ${answer} 只爪`,
    nextRound: '下一轮',
    viewResults: '查看战绩',
    quitToMenu: '返回主页',
    keyboardHint: '按数字键 1–4 快速作答 · 空格 / 回车进入下一轮',
    resultsTitle: '本局挑战结束',
    newBestBadge: '刷新个人最高分！',
    gradeDescriptions: {
      'S+': '闪电博物学家 — 零失误且反应飞快',
      S: '资深动物观察员 — 眼疾手快心算稳',
      A: '自然小能手 — 表现非常出色',
      B: '见习饲养员 — 下次小心 0 爪鱼蛇陷阱哦',
      C: '热身完成 — 逛逛图鉴再战一局吧',
    },
    statScore: '总得分',
    statAccuracy: '正确率',
    statAvgTime: '平均用时',
    statMaxStreak: '最长连击',
    missedTitle: '错题复盘',
    flawlessTitle: '全对通关！',
    flawlessDesc: '每一道动物算术题都精准命中，零失误。',
    yourPickLabel: (val) => (val === null ? '超时未选' : `你的选择：${val}`),
    correctAnswerLabel: (val) => `正确答案：${val}`,
    playAgain: '再来一局',
    changeMode: '调整难度',
    copyShare: '复制战绩卡片',
    copiedShare: '已复制到剪贴板',
    fieldGuideTitle: '动物爪子图鉴',
    fieldGuideSubtitle: '先摸清每种小动物的肢体数量，上场数爪不踩坑。',
    filterAll: '全部',
    filterPaws: (n) => `${n} 爪`,
    grokTitle: '自定义与 Grok AI 题包',
    grokSubtitle:
      '可直接体验内置离线示例题包，或填入你自己的 xAI Grok API Key，实时生成任意主题的科普动物题包。',
    grokPresetHeading: '内置离线示例题包',
    grokUseDeck: '启用此题包',
    grokActiveBadge: '使用中',
    grokRestoreDefault: '恢复 16 张手绘标准图鉴',
    grokCustomHeading: '使用 xAI Grok API 实时生成（BYOK）',
    grokPrivacyNote:
      '纯前端直连：你的 API Key 仅保存在当前浏览器 sessionStorage 中，直接请求 api.x.ai，不经过任何第三方服务器。',
    grokKeyLabel: 'xAI API Key',
    grokKeyPlaceholder: 'xai-...',
    grokThemeLabel: '输入想要的动物主题',
    grokThemePlaceholder: '例如：热带雨林昆虫、极地动物、中国本土野生动物',
    grokThemeChips: ['极地冰雪动物', '热带雨林昆虫与蛙类', '非洲草原动物'],
    grokModelLabel: '模型名称',
    grokEndpointLabel: 'API 地址',
    grokGenerateBtn: '用 Grok 生成题包',
    grokGeneratingBtn: '正在请求 Grok...',
    grokPayloadToggle: '预览请求 JSON 载荷结构',
    grokSavedHeading: '已生成的 AI 题包',
    closeModal: '关闭',
  },
};
