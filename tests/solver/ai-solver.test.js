import { describe, expect, it } from 'vitest';
import { Sudoku } from '../../src/domain/Sudoku.js';
import {
    findNakedSingles,
    findHiddenSingles,
    findNextStep,
    solveAll,
    explainStep
} from '../../src/domain/ai/index.js';

// 一个简单的测试谜题，包含 Naked Single
function makeSimplePuzzle() {
    return [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ];
}

// 一个几乎完成的谜题，只有一个空格
function makeAlmostCompletePuzzle() {
    return [
        [5, 3, 4, 6, 7, 8, 9, 1, 2],
        [6, 7, 2, 1, 9, 5, 3, 4, 8],
        [1, 9, 8, 3, 4, 2, 5, 6, 7],
        [8, 5, 9, 7, 6, 1, 4, 2, 3],
        [4, 2, 6, 8, 5, 3, 7, 9, 1],
        [7, 1, 3, 9, 2, 4, 8, 5, 6],
        [9, 6, 1, 5, 3, 7, 2, 8, 4],
        [2, 8, 7, 4, 1, 9, 6, 3, 5],
        [3, 4, 5, 2, 8, 6, 0, 7, 9], // R9C7 = null, only 1 can go here
    ];
}

describe('nakedSingle', () => {
    it('should find naked single in almost complete puzzle', () => {
        const sudoku = new Sudoku(makeAlmostCompletePuzzle());
        const steps = findNakedSingles(sudoku);

        expect(steps.length).toBeGreaterThanOrEqual(1);
        const step = steps.find(s => s.row === 8 && s.col === 6);
        expect(step).toBeDefined();
        expect(step.value).toBe(1);
        expect(step.technique).toBe('naked-single');
    });

    it('should return candidates array', () => {
        const sudoku = new Sudoku(makeAlmostCompletePuzzle());
        const steps = findNakedSingles(sudoku);

        expect(steps[0].candidates).toBeInstanceOf(Array);
        expect(steps[0].candidates.length).toBe(1);
    });

    it('should return empty array when no naked singles exist', () => {
        // 完整有效的盘面没有空格
        const grid = [
            [5, 3, 4, 6, 7, 8, 9, 1, 2],
            [6, 7, 2, 1, 9, 5, 3, 4, 8],
            [1, 9, 8, 3, 4, 2, 5, 6, 7],
            [8, 5, 9, 7, 6, 1, 4, 2, 3],
            [4, 2, 6, 8, 5, 3, 7, 9, 1],
            [7, 1, 3, 9, 2, 4, 8, 5, 6],
            [9, 6, 1, 5, 3, 7, 2, 8, 4],
            [2, 8, 7, 4, 1, 9, 6, 3, 5],
            [3, 4, 5, 2, 8, 6, 1, 7, 9],
        ];
        const sudoku = new Sudoku(grid);
        const steps = findNakedSingles(sudoku);
        expect(steps).toEqual([]);
    });
});

describe('hiddenSingle', () => {
    it('should find hidden singles', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const steps = findHiddenSingles(sudoku);

        // 该谜题应该存在宫摒除
        expect(steps.length).toBeGreaterThan(0);
        expect(steps[0]).toHaveProperty('technique', 'hidden-single');
        expect(steps[0]).toHaveProperty('row');
        expect(steps[0]).toHaveProperty('col');
        expect(steps[0]).toHaveProperty('value');
        expect(steps[0]).toHaveProperty('unit');
        expect(steps[0]).toHaveProperty('unitIndex');
    });

    it('should have valid unit types', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const steps = findHiddenSingles(sudoku);

        for (const step of steps) {
            expect(['row', 'col', 'box']).toContain(step.unit);
        }
    });
});

describe('findNextStep', () => {
    it('should find next step with technique info', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const step = findNextStep(sudoku);

        expect(step).not.toBeNull();
        expect(step.value).toBeGreaterThanOrEqual(1);
        expect(step.value).toBeLessThanOrEqual(9);
        expect(step.row).toBeGreaterThanOrEqual(0);
        expect(step.row).toBeLessThanOrEqual(8);
        expect(step.col).toBeGreaterThanOrEqual(0);
        expect(step.col).toBeLessThanOrEqual(8);
    });

    it('should return null when no step can be found', () => {
        const grid = [
            [5, 3, 4, 6, 7, 8, 9, 1, 2],
            [6, 7, 2, 1, 9, 5, 3, 4, 8],
            [1, 9, 8, 3, 4, 2, 5, 6, 7],
            [8, 5, 9, 7, 6, 1, 4, 2, 3],
            [4, 2, 6, 8, 5, 3, 7, 9, 1],
            [7, 1, 3, 9, 2, 4, 8, 5, 6],
            [9, 6, 1, 5, 3, 7, 2, 8, 4],
            [2, 8, 7, 4, 1, 9, 6, 3, 5],
            [3, 4, 5, 2, 8, 6, 1, 7, 9],
        ];
        const sudoku = new Sudoku(grid);
        const step = findNextStep(sudoku);
        expect(step).toBeNull();
    });
});

describe('solveAll', () => {
    it('should solve an empty puzzle progressively', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const { solved, steps } = solveAll(sudoku);

        // 标准谜题可能无法仅用 basic 技巧完成，但应至少有若干步骤
        expect(steps.length).toBeGreaterThan(0);
        expect(typeof solved).toBe('boolean');

        // 每一步都应产生正确的值
        for (const step of steps) {
            expect(step.value).toBeGreaterThanOrEqual(1);
            expect(step.value).toBeLessThanOrEqual(9);
            expect(step.row).toBeGreaterThanOrEqual(0);
            expect(step.row).toBeLessThanOrEqual(9);
            expect(step.col).toBeGreaterThanOrEqual(0);
            expect(step.col).toBeLessThanOrEqual(9);
        }
    });

    it('should not modify the original sudoku', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const gridBefore = sudoku.getGrid();

        solveAll(sudoku);

        const gridAfter = sudoku.getGrid();
        expect(gridAfter).toEqual(gridBefore);
    });

    it('should return solved=true when puzzle is already complete', () => {
        const grid = [
            [5, 3, 4, 6, 7, 8, 9, 1, 2],
            [6, 7, 2, 1, 9, 5, 3, 4, 8],
            [1, 9, 8, 3, 4, 2, 5, 6, 7],
            [8, 5, 9, 7, 6, 1, 4, 2, 3],
            [4, 2, 6, 8, 5, 3, 7, 9, 1],
            [7, 1, 3, 9, 2, 4, 8, 5, 6],
            [9, 6, 1, 5, 3, 7, 2, 8, 4],
            [2, 8, 7, 4, 1, 9, 6, 3, 5],
            [3, 4, 5, 2, 8, 6, 1, 7, 9],
        ];
        const sudoku = new Sudoku(grid);
        const { solved, steps } = solveAll(sudoku);

        expect(solved).toBe(true);
        expect(steps).toEqual([]);
    });
});

describe('explainStep', () => {
    it('should generate Chinese explanation for naked single', () => {
        const sudoku = new Sudoku(makeAlmostCompletePuzzle());
        const steps = findNakedSingles(sudoku);
        const explanation = explainStep(sudoku, steps[0], 'zh');

        expect(typeof explanation).toBe('string');
        expect(explanation.length).toBeGreaterThan(10);
        expect(explanation).toContain('唯余法');
    });

    it('should generate Chinese explanation for hidden single', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const steps = findHiddenSingles(sudoku);
        if (steps.length > 0) {
            const explanation = explainStep(sudoku, steps[0], 'zh');

            expect(typeof explanation).toBe('string');
            expect(explanation.length).toBeGreaterThan(10);
            expect(explanation).toContain('摒除');
        }
    });

    it('should generate English explanation', () => {
        const sudoku = new Sudoku(makeAlmostCompletePuzzle());
        const steps = findNakedSingles(sudoku);
        const explanation = explainStep(sudoku, steps[0], 'en');

        expect(typeof explanation).toBe('string');
        expect(explanation.length).toBeGreaterThan(10);
        expect(explanation).toContain('Naked Single');
    });

    it('should default to Chinese when no language specified', () => {
        const sudoku = new Sudoku(makeAlmostCompletePuzzle());
        const steps = findNakedSingles(sudoku);
        const explanation = explainStep(sudoku, steps[0]);

        expect(explanation).toContain('唯余法');
    });
});
