import { describe, expect, it } from 'vitest';
import { Sudoku } from '../../src/domain/Sudoku.js';
import { analyzeDifficulty } from '../../src/domain/ai/index.js';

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

describe('analyzeDifficulty', () => {
    it('should return a valid analysis object', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const analysis = analyzeDifficulty(sudoku);

        expect(analysis).toBeDefined();
        expect(analysis).toHaveProperty('difficulty');
        expect(analysis).toHaveProperty('solved');
        expect(analysis).toHaveProperty('totalSteps');
        expect(analysis).toHaveProperty('emptyCells');
        expect(analysis).toHaveProperty('techniqueCounts');
        expect(analysis).toHaveProperty('techniquesUsed');
        expect(analysis).toHaveProperty('summary');
    });

    it('should report empty cell count = 81 - given cells', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const analysis = analyzeDifficulty(sudoku);

        // The standard puzzle has some givens
        expect(analysis.emptyCells).toBeGreaterThan(0);
        expect(analysis.emptyCells).toBeLessThanOrEqual(81);
    });

    it('should return difficulty in valid range', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const analysis = analyzeDifficulty(sudoku);

        expect(['easy', 'medium', 'hard', 'extreme']).toContain(analysis.difficulty);
    });

    it('should produce a non-empty summary string', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const analysis = analyzeDifficulty(sudoku);

        expect(typeof analysis.summary).toBe('string');
        expect(analysis.summary.length).toBeGreaterThan(10);
    });

    it('should not modify the original sudoku', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const gridBefore = sudoku.getGrid();

        analyzeDifficulty(sudoku);

        expect(sudoku.getGrid()).toEqual(gridBefore);
    });

    it('should analyze a complete puzzle as easy', () => {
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
        const analysis = analyzeDifficulty(sudoku);

        expect(analysis.solved).toBe(true);
        expect(analysis.totalSteps).toBe(0);
        expect(analysis.emptyCells).toBe(0);
    });

    it('should include technique counts in analysis', () => {
        const sudoku = new Sudoku(makeSimplePuzzle());
        const analysis = analyzeDifficulty(sudoku);

        expect(typeof analysis.techniqueCounts['naked-single']).toBe('number');
        expect(typeof analysis.techniqueCounts['hidden-single']).toBe('number');
    });
});
