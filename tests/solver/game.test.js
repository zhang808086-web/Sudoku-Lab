import { it, expect } from 'vitest';
import { Game } from '../../src/domain/Game.js';
import { Sudoku } from '../../src/domain/Sudoku.js';

function start() {
    const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
    grid[0] = [1,2,3,4,5,6,7,8,0];
    return new Game(new Sudoku(grid));
}

const move = { row: 0, col: 8, value: 9 };

it('keeps givens immutable', () => {
    const game = start();
    expect(game.guess({ ...move, col: 0 })).toBe(false);
    expect(game.canUndo()).toBe(false);
});

it('restores the same board after undo and redo', () => {
    const game = start();
    const before = game.getGrid();
    game.guess(move);
    const after = game.getGrid();
    game.undo();
    expect(game.getGrid()).toEqual(before);
    game.redo();
    expect(game.getGrid()).toEqual(after);
});

it('drops redo history after a different move', () => {
    const game = start();
    game.guess(move);
    game.undo();
    game.guess({ row: 1, col: 0, value: 4 });
    expect(game.canRedo()).toBe(false);
});

it('does not mutate the board when describing a hint', () => {
    const game = start();
    const before = game.getGrid();
    expect(game.getAIHint()).toBeTruthy();
    expect(game.getGrid()).toEqual(before);
});

it('discards tentative moves when cancelling exploration', () => {
    const game = start();
    const before = game.getGrid();
    game.exploreStart();
    game.guess(move);
    game.exploreRollback();
    expect(game.getGrid()).toEqual(before);
    expect(game.canUndo()).toBe(false);
});
