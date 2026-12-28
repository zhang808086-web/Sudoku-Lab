import { solveAll } from './solver.js';
import { findNakedSingles } from './techniques/nakedSingle.js';
import { findHiddenSingles } from './techniques/hiddenSingle.js';

/**
 * 分析谜题难度。
 * 根据求解过程中使用的技巧类型和数量来评级。
 *
 * @param {import('../Sudoku.js').Sudoku} sudoku
 * @returns {DifficultyAnalysis}
 */
export function analyzeDifficulty(sudoku) {
    const puzzle = sudoku.clone();
    const { solved, steps } = solveAll(puzzle);

    const techniqueCounts = {
        'naked-single': 0,
        'hidden-single': 0,
        'naked-pair': 0,
        'pointing-pair': 0
    };

    for (const step of steps) {
        techniqueCounts[step.technique] = (techniqueCounts[step.technique] || 0) + 1;
    }

    // 初始空格数
    let givenCount = 0;
    const grid = sudoku.getGrid();
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] !== 0) givenCount++;
        }
    }
    const emptyCells = 81 - givenCount;

    // 评级逻辑
    const hasAdvanced = techniqueCounts['naked-pair'] > 0 || techniqueCounts['pointing-pair'] > 0;
    let difficulty;
    if (!solved) {
        difficulty = 'extreme';
    } else if (hasAdvanced) {
        difficulty = 'hard';
    } else if (techniqueCounts['hidden-single'] === 0) {
        difficulty = 'easy';
    } else if (techniqueCounts['hidden-single'] <= Math.ceil(emptyCells * 0.3)) {
        difficulty = 'medium';
    } else {
        difficulty = 'hard';
    }

    return {
        difficulty,
        solved,
        totalSteps: steps.length,
        emptyCells,
        techniqueCounts,
        techniquesUsed: Object.entries(techniqueCounts)
            .filter(([, count]) => count > 0)
            .map(([name]) => name),
        summary: generateSummary(difficulty, solved, techniqueCounts, emptyCells)
    };
}

function generateSummary(difficulty, solved, counts, emptyCells) {
    const techniqueNames = {
        'naked-single': '唯余法(Naked Single)',
        'hidden-single': '摒除法(Hidden Single)',
        'naked-pair': '数对法(Naked Pair)',
        'pointing-pair': '指向法(Pointing Pair)'
    };

    if (!solved) {
        return `该谜题使用当前策略（唯余法 + 摒除法 + 数对法 + 指向法）无法完全求解，需要更高级的技巧。难度评级：困难+.`;
    }

    const parts = [];
    for (const [tech, name] of Object.entries(techniqueNames)) {
        if (counts[tech] > 0) {
            parts.push(`${name} ${counts[tech]} 次`);
        }
    }

    const difficultyLabels = {
        easy: '简单',
        medium: '中等',
        hard: '困难'
    };

    return `该谜题共 ${emptyCells} 个空格，可通过 ${parts.join('、')} 完全求解。难度评级：${difficultyLabels[difficulty] || difficulty}。`;
}

/**
 * @typedef {{
 *   difficulty: 'easy' | 'medium' | 'hard' | 'extreme',
 *   solved: boolean,
 *   totalSteps: number,
 *   emptyCells: number,
 *   techniqueCounts: Record<string, number>,
 *   techniquesUsed: string[],
 *   summary: string
 * }} DifficultyAnalysis
 */
