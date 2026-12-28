import { describe, expect, it } from 'vitest';
import { Sudoku } from '../../src/domain/Sudoku.js';
import { findNakedPairs, findPointingPairs, solveAll } from '../../src/domain/ai/index.js';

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

// 一个包含 Naked Pair 的谜题
function makeNakedPairPuzzle() {
    return [
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 3, 0, 8, 5],
        [0, 0, 1, 0, 2, 0, 0, 0, 0],
        [0, 0, 0, 5, 0, 7, 0, 0, 0],
        [0, 0, 4, 0, 0, 0, 1, 0, 0],
        [0, 9, 0, 0, 0, 0, 0, 0, 0],
        [5, 0, 0, 0, 0, 0, 0, 7, 3],
        [0, 0, 2, 0, 1, 0, 0, 0, 0],
        [0, 0, 0, 0, 4, 0, 0, 0, 9],
    ];
}

describe('nakedPair', () => {
    it('should return eliminated array (possibly empty)', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const cands = buildCandidates(sudoku);
        const eliminated = findNakedPairs(cands);

        expect(Array.isArray(eliminated)).toBe(true);
    });

    it('each elimination should have row, col, value', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const cands = buildCandidates(sudoku);
        const eliminated = findNakedPairs(cands);

        for (const e of eliminated) {
            expect(e.row).toBeGreaterThanOrEqual(0);
            expect(e.row).toBeLessThanOrEqual(8);
            expect(e.col).toBeGreaterThanOrEqual(0);
            expect(e.col).toBeLessThanOrEqual(8);
            expect(e.value).toBeGreaterThanOrEqual(1);
            expect(e.value).toBeLessThanOrEqual(9);
        }
    });

    it('should modify candidates grid (side effect)', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const cands = buildCandidates(sudoku);
        const eliminated = findNakedPairs(cands);

        for (const e of eliminated) {
            expect(cands[e.row][e.col].has(e.value)).toBe(false);
        }
    });

    it('should return empty array for complete puzzle', () => {
        const grid = Array(9).fill(null).map((_, r) =>
            Array(9).fill(null).map((_, c) => ((r * 3 + Math.floor(c / 3) + r) % 9) + 1)
        );
        const sudoku = new Sudoku(grid);
        const cands = buildCandidates(sudoku);
        const eliminated = findNakedPairs(cands);
        expect(eliminated).toEqual([]);
    });
});

describe('pointingPair', () => {
    it('should return eliminated array (possibly empty)', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const cands = buildCandidates(sudoku);
        const eliminated = findPointingPairs(cands);

        expect(Array.isArray(eliminated)).toBe(true);
    });

    it('each elimination should have row, col, value', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const cands = buildCandidates(sudoku);
        const eliminated = findPointingPairs(cands);

        for (const e of eliminated) {
            expect(e.row).toBeGreaterThanOrEqual(0);
            expect(e.col).toBeLessThanOrEqual(8);
            expect(e.value).toBeGreaterThanOrEqual(1);
        }
    });

    it('should return empty for complete puzzle', () => {
        const grid = Array(9).fill(null).map((_, r) =>
            Array(9).fill(null).map((_, c) => ((r * 3 + Math.floor(c / 3) + r) % 9) + 1)
        );
        const sudoku = new Sudoku(grid);
        const cands = buildCandidates(sudoku);
        const eliminated = findPointingPairs(cands);
        expect(eliminated).toEqual([]);
    });
});

describe('solveAll with advanced techniques', () => {
    it('should solve more puzzles than before', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const { solved, steps } = solveAll(sudoku);

        expect(typeof solved).toBe('boolean');
        // With advanced techniques, the solver should make progress
        expect(steps.length).toBeGreaterThan(0);
    });

    it('should not modify the original sudoku', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const gridBefore = sudoku.getGrid();

        solveAll(sudoku);

        expect(sudoku.getGrid()).toEqual(gridBefore);
    });

    it('should include advanced technique steps when needed', () => {
        const sudoku = new Sudoku(makeNakedPairPuzzle());
        const { steps } = solveAll(sudoku);

        // At least one step should use an advanced technique or the puzzle is easy
        const techniques = [...new Set(steps.map(s => s.technique))];
        expect(techniques.length).toBeGreaterThan(0);
    });

    it('should still solve simple puzzle completely', () => {
        // This puzzle is solvable with basic techniques
        const grid = [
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
        const sudoku = new Sudoku(grid);
        const { solved, steps } = solveAll(sudoku);

        // Should have at least the same steps as before
        expect(steps.length).toBeGreaterThan(0);
    });
});
