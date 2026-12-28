import { findNakedSingles } from './techniques/nakedSingle.js';
import { findHiddenSingles } from './techniques/hiddenSingle.js';
import { findNakedPairs } from './techniques/nakedPair.js';
import { findPointingPairs } from './techniques/pointingPair.js';

/* ─── 候选数网格 ──────────────────────────────────── */

function buildCandidates(sudoku) {
    const grid = [];
    for (let r = 0; r < 9; r++) {
        grid[r] = [];
        for (let c = 0; c < 9; c++) {
            if (sudoku.getCell(r, c) !== null) {
                grid[r][c] = null;
            } else {
                grid[r][c] = new Set(sudoku.getCandidates(r, c));
            }
        }
    }
    return grid;
}

function updateCandidatesAfterFill(candidates, row, col, value) {
    // 填格子
    candidates[row][col] = null;

    // 从同行、列、宫移除该数字
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;

    for (let i = 0; i < 9; i++) {
        if (candidates[row][i]) candidates[row][i].delete(value);
        if (candidates[i][col]) candidates[i][col].delete(value);
        const r = br + Math.floor(i / 3);
        const c = bc + (i % 3);
        if (candidates[r] && candidates[r][c]) candidates[r][c].delete(value);
    }
}

/* ─── 基于候选数网格的查找 ─────────────────────────── */

function findNakedSinglesInCandidates(candidates, sudoku) {
    const steps = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (!candidates[r][c]) continue;
            if (sudoku.isLocked(r, c)) continue;
            if (candidates[r][c].size === 1) {
                const value = [...candidates[r][c]][0];
                steps.push({
                    technique: 'naked-single',
                    row: r, col: c, value,
                    candidates: [...candidates[r][c]]
                });
            }
        }
    }
    return steps;
}

function findHiddenSinglesInCandidates(candidates, sudoku) {
    const steps = [];

    for (let num = 1; num <= 9; num++) {
        for (let r = 0; r < 9; r++) {
            const cells = [];
            for (let c = 0; c < 9; c++) {
                if (candidates[r][c] && candidates[r][c].has(num)) {
                    cells.push({ row: r, col: c });
                }
            }
            if (cells.length === 1 && !sudoku.isLocked(cells[0].row, cells[0].col)) {
                steps.push({
                    technique: 'hidden-single',
                    row: cells[0].row, col: cells[0].col, value: num,
                    candidates: [...candidates[cells[0].row][cells[0].col]],
                    unit: 'row', unitIndex: r
                });
            }
        }

        for (let c = 0; c < 9; c++) {
            const cells = [];
            for (let r = 0; r < 9; r++) {
                if (candidates[r][c] && candidates[r][c].has(num)) {
                    cells.push({ row: r, col: c });
                }
            }
            if (cells.length === 1 && !sudoku.isLocked(cells[0].row, cells[0].col)) {
                if (!steps.some(s => s.row === cells[0].row && s.col === cells[0].col)) {
                    steps.push({
                        technique: 'hidden-single',
                        row: cells[0].row, col: cells[0].col, value: num,
                        candidates: [...candidates[cells[0].row][cells[0].col]],
                        unit: 'col', unitIndex: c
                    });
                }
            }
        }

        for (let box = 0; box < 9; box++) {
            const br = Math.floor(box / 3) * 3;
            const bc = (box % 3) * 3;
            const cells = [];
            for (let r = br; r < br + 3; r++) {
                for (let c = bc; c < bc + 3; c++) {
                    if (candidates[r][c] && candidates[r][c].has(num)) {
                        cells.push({ row: r, col: c });
                    }
                }
            }
            if (cells.length === 1 && !sudoku.isLocked(cells[0].row, cells[0].col)) {
                if (!steps.some(s => s.row === cells[0].row && s.col === cells[0].col)) {
                    steps.push({
                        technique: 'hidden-single',
                        row: cells[0].row, col: cells[0].col, value: num,
                        candidates: [...candidates[cells[0].row][cells[0].col]],
                        unit: 'box', unitIndex: box
                    });
                }
            }
        }
    }

    return steps;
}

/* ─── 主求解逻辑 ──────────────────────────────────── */

/**
 * 在 sudoku 副本上逐步求解，返回所有步骤。
 * 策略优先级：Naked Single → Hidden Single → Naked Pair → Pointing Pair
 *
 * @param {import('../Sudoku.js').Sudoku} sudoku
 * @returns {{ solved: boolean, steps: Step[] }}
 */
export function solveAll(sudoku) {
    const puzzle = sudoku.clone();
    const candidates = buildCandidates(puzzle);
    const steps = [];

    while (!puzzle.isSolved()) {
        // 1. Naked Singles
        const naked = findNakedSinglesInCandidates(candidates, puzzle);
        if (naked.length > 0) {
            const s = naked[0];
            puzzle.guess(s);
            updateCandidatesAfterFill(candidates, s.row, s.col, s.value);
            steps.push({ ...s });
            continue;
        }

        // 2. Hidden Singles
        const hidden = findHiddenSinglesInCandidates(candidates, puzzle);
        if (hidden.length > 0) {
            const s = hidden[0];
            puzzle.guess(s);
            updateCandidatesAfterFill(candidates, s.row, s.col, s.value);
            steps.push({ ...s });
            continue;
        }

        // 3. Naked Pairs
        const pairs = findNakedPairs(candidates);
        if (pairs.length > 0) {
            steps.push({
                technique: 'naked-pair',
                eliminated: pairs
            });
            continue;
        }

        // 4. Pointing Pairs
        const pointing = findPointingPairs(candidates);
        if (pointing.length > 0) {
            steps.push({
                technique: 'pointing-pair',
                eliminated: pointing
            });
            continue;
        }

        break;
    }

    return { solved: puzzle.isSolved(), steps };
}

/**
 * 找到当前盘面的下一步推理（用于 Hint）
 * @param {import('../Sudoku.js').Sudoku} sudoku
 * @returns {Step | null}
 */
export function findNextStep(sudoku) {
    const naked = findNakedSingles(sudoku);
    if (naked.length > 0) return naked[0];

    const hidden = findHiddenSingles(sudoku);
    if (hidden.length > 0) return hidden[0];

    // 高级技巧：构建候选数网格尝试
    const candidates = buildCandidates(sudoku);
    const pairs = findNakedPairs(candidates);
    if (pairs.length > 0) {
        // 应用排除后检查是否产生了 Naked Single
        const ns = findNakedSinglesInCandidates(candidates, sudoku);
        if (ns.length > 0) return ns[0];
        const hs = findHiddenSinglesInCandidates(candidates, sudoku);
        if (hs.length > 0) return hs[0];
    }

    const pointing = findPointingPairs(candidates);
    if (pointing.length > 0) {
        const ns = findNakedSinglesInCandidates(candidates, sudoku);
        if (ns.length > 0) return ns[0];
        const hs = findHiddenSinglesInCandidates(candidates, sudoku);
        if (hs.length > 0) return hs[0];
    }

    return null;
}

/**
 * @typedef {{
 *   technique: 'naked-single' | 'hidden-single' | 'naked-pair' | 'pointing-pair',
 *   row?: number,
 *   col?: number,
 *   value?: number,
 *   candidates?: number[],
 *   unit?: 'row' | 'col' | 'box',
 *   unitIndex?: number,
 *   eliminated?: { row: number, col: number, value: number }[]
 * }} Step
 */
