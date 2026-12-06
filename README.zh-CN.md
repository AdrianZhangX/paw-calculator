# 爪子计算器 · Paw Calculator

[![CI](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-D95D39.svg)](./LICENSE)

[English README](./README.md) · **[在线试玩 Live Demo →](https://adrianzhangx.github.io/paw-calculator/)**

一款轻量、零运行时依赖的开源视觉心算与动物博物科普小游戏（TypeScript + Vite）。每一轮桌面都会弹出多张手绘动物卡片——迅速看清所有动物，心算它们一共拥有多少只爪、脚或触腕，并在倒计时结束前选出唯一正确的答案！

![爪子计算器中文界面截图](./docs/screenshots/gameplay-zh.png)

---

## 核心特色

- **16 张统一画风手绘动物插画**：覆盖 `0`、`2`、`4`、`6`、`8` 五种肢体数量，画面清晰易数，无任何版权包袱。
- **双模式 × 三档难度**：
  - **经典闯关（Classic）**：10–12 轮精选题目，支持手速加分与连击倍率。
  - **60 秒极速挑战（Blitz）**：在 60 秒倒计时内刷新最高答题数与总分。
  - **萌宠入门（2·4 爪）** → **自然进阶（0·2·4 爪，小心鱼和蛇 0 爪陷阱）** → **博物大师（0·2·4·6·8，昆虫 6 条腿与章鱼/蜘蛛 8 只足混战）**。
- **反直觉智能干扰选项**：每次生成的 4 个选项都会结合人类常见数错场景（如把金鱼鳍当脚、把蜘蛛 8 条腿误算成 4 条、±2/±4 误差），而不是纯随机乱凑数字。
- **即时公式拆解复盘**：作答后每张卡片自动亮出爪数角标，下方同步展开清晰算式（例如 `小黄鸡 ×1 (2) + 白兔 ×1 (4) + 金鱼 ×1 (0) + 橘猫 ×1 (4) + 小企鹅 ×1 (2) = 12`）。
- **动物爪子图鉴**：按 `0 / 2 / 4 / 6 / 8` 爪筛选查看全部动物百科小知识。
- **可选 xAI Grok API 自定义主题题包（BYOK）**：无需后端服务器，填入你自己的 xAI API Key（仅保存在浏览器 `sessionStorage` 中），即可一键用 Grok 生成任意主题题包（如“极地冰雪动物”“热带雨林昆虫”），同时内置两套离线示例包（深海奇遇记 / 澳洲奇兽园）开箱即玩。
- **全键盘操作与中英双语**：支持数字键 `1–4` 秒答、`Space`/`Enter` 切题、Web Audio 合成音效与一键分享战绩卡片。

---

## 本地开发与构建

```bash
git clone https://github.com/AdrianZhangX/paw-calculator.git
cd paw-calculator
npm install
npm run dev
```

运行类型检查、单元测试与生产构建：

```bash
npm run typecheck
npm run test:run
npm run build
```

---

## 开源协议

MIT © 2026 [Adrian Zhang](https://github.com/AdrianZhangX) · 欢迎查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 提交新的动物图鉴或语言包。
