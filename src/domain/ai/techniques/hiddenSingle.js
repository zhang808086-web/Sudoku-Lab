/**
 * Hidden Single — 宫摒除 / 行摒除 / 列摒除
 * 当某个数字在行/列/宫内只能填入一个空格子时，该格必填该数字。
 */
export function findHiddenSingles(sudoku) {
    const steps = [];

    for (let num = 1; num <= 9; num++) {
        // 检查每一行
        for (let r = 0; r < 9; r++) {
            const cells = findCellsForNumberInRow(sudoku, r, num);
            if (cells.length === 1 && !sudoku.isLocked(cells[0].row, cells[0].col)) {
                steps.push({
                    technique: 'hidden-single',
                    row: cells[0].row,
                    col: cells[0].col,
                    value: num,
                    candidates: cells[0].candidates,
                    unit: 'row',
                    unitIndex: r
                });
            }
        }

        // 检查每一列
        for (let c = 0; c < 9; c++) {
            const cells = findCellsForNumberInCol(sudoku, c, num);
            if (cells.length === 1 && !sudoku.isLocked(cells[0].row, cells[0].col)) {
                // 避免重复（Naked Single 和 Hidden Single 可能发现同一格）
                if (!steps.some(s => s.row === cells[0].row && s.col === cells[0].col)) {
                    steps.push({
                        technique: 'hidden-single',
                        row: cells[0].row,
                        col: cells[0].col,
                        value: num,
                        candidates: cells[0].candidates,
                        unit: 'col',
                        unitIndex: c
                    });
                }
            }
        }

        // 检查每一宫
        for (let box = 0; box < 9; box++) {
            const cells = findCellsForNumberInBox(sudoku, box, num);
            if (cells.length === 1 && !sudoku.isLocked(cells[0].row, cells[0].col)) {
                if (!steps.some(s => s.row === cells[0].row && s.col === cells[0].col)) {
                    steps.push({
                        technique: 'hidden-single',
                        row: cells[0].row,
                        col: cells[0].col,
                        value: num,
                        candidates: cells[0].candidates,
                        unit: 'box',
                        unitIndex: box
                    });
                }
            }
        }
    }

    return steps;
}

function findCellsForNumberInRow(sudoku, row, num) {
    // 如果该行已有 num，返回空
    for (let c = 0; c < 9; c++) {
        if (sudoku.getCell(row, c) === num) return [];
    }

    const cells = [];
    for (let c = 0; c < 9; c++) {
        if (sudoku.getCell(row, c) !== null) continue;
        const candidates = sudoku.getCandidates(row, c);
        if (candidates.includes(num)) {
            cells.push({ row, col: c, candidates });
        }
    }
    return cells;
}

function findCellsForNumberInCol(sudoku, col, num) {
    for (let r = 0; r < 9; r++) {
        if (sudoku.getCell(r, col) === num) return [];
    }

    const cells = [];
    for (let r = 0; r < 9; r++) {
        if (sudoku.getCell(r, col) !== null) continue;
        const candidates = sudoku.getCandidates(r, col);
        if (candidates.includes(num)) {
            cells.push({ row: r, col, candidates });
        }
    }
    return cells;
}

function findCellsForNumberInBox(sudoku, box, num) {
    const br = Math.floor(box / 3) * 3;
    const bc = (box % 3) * 3;

    for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
            if (sudoku.getCell(r, c) === num) return [];
        }
    }

    const cells = [];
    for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
            if (sudoku.getCell(r, c) !== null) continue;
            const candidates = sudoku.getCandidates(r, c);
            if (candidates.includes(num)) {
                cells.push({ row: r, col: c, candidates });
            }
        }
    }
    return cells;
}
