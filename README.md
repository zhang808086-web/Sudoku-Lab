# Sudoku Lab

一款支持探索模式和分步解释的数独游戏。玩家可以先尝试一个候选值，再决定保留还是撤回整段推演。遇到卡点时，可以查看下一步的推理依据，也可以在当前棋盘上运行求解器，观察它能推到哪一步。

## 项目背景

项目基于 [SYSU-SE 数独课程模板](https://github.com/sysu-se/se-oop-sudoku-template) 迭代开发，原始界面来自 [Jonas Geiler 的 Sudoku](https://sudoku.jonasgeiler.com/)。我在 2026 年 4 月至 5 月围绕三个问题持续改造这套代码。

| 问题 | 实现 | 代码 |
| --- | --- | --- |
| 撤销操作以后，怎样让棋盘和历史记录保持一致？ | 把棋盘规则和对局操作分开，记录修改前后的值，用两个栈管理撤销与重做 | [Game.js](src/domain/Game.js) |
| 尝试错误的数字会不会污染原对局？ | 探索模式使用独立的临时记录，支持整段提交与回退 | [对局测试](tests/solver/game.test.js) |
| 如何告诉玩家为什么能填这个数？ | 先找可用的逻辑步骤，再根据步骤类型生成解释 | [推理引擎](src/domain/ai/solver.js) · [解释模块](src/domain/ai/explainer.js) |

## 从空格到提示

例如，某行前八格依次是 1 到 8，最后一格为空。先排除同一行、列和宫内已出现的数字。若最后只剩下 9，系统可以说明这个格子为什么只能填 9。这个例子也用于检查获取提示时棋盘是否保持不变。

| 技巧 | 判断依据 |
| --- | --- |
| [唯一候选数](src/domain/ai/techniques/nakedSingle.js) | 某格只剩一个候选值 |
| [隐性唯一数](src/domain/ai/techniques/hiddenSingle.js) | 某数字在一行、一列或一宫内只剩一个可放位置 |
| [显性数对](src/domain/ai/techniques/nakedPair.js) | 同一单元内恰有两格共享相同的两个候选值，可从其他格排除这两个值 |
| [区块排除](src/domain/ai/techniques/pointingPair.js) | 一个数字在宫内的候选位置都落在同一行或列，可从该行或列的宫外区域排除 |

[难度分析](src/domain/ai/difficultyAnalyzer.js)按求解中用到的技巧与次数给出估计。规则求解器可能在高难度棋盘上停止。当前策略无法推进不代表题目无解。推理在浏览器本地运行，无需模型服务。

## 在本地运行

使用 Node.js 和 npm，在项目根目录执行以下命令。

~~~sh
npm ci
npm run dev
~~~

打开终端提示的本地地址。若要生成静态文件，执行 `npm run build`，产物在 `dist/`。运行 `npm start` 可预览构建结果。页面资源使用根路径。

## 工程结构

- [Sudoku.js](src/domain/Sudoku.js) 维护棋盘、锁定格、冲突检测和候选数计算。
- [Game.js](src/domain/Game.js) 处理对局历史、探索模式、提示次数和状态序列化。
- [gameStore.js](src/domain/gameStore.js) 连接领域逻辑与 Svelte 组件，让不同界面共享同一局状态。
- [界面组件](src/components/) 展示棋盘、输入面板、提示与难度报告。样式使用 Tailwind CSS，构建使用 Rollup。

## 测试与公开范围

运行 `npm test` 执行 37 项 Vitest 测试，包括规则推理、进阶候选排除、难度分析和对局状态检查。公开版只保留项目代码和独立测试，未包含课堂评语、课程验收脚本或开发会话。

使用分享功能时，链接会包含编码后的题面。选择二维码或社交平台分享会向对应服务提供链接。
