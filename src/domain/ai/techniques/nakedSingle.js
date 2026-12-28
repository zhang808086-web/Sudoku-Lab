/**
 * Naked Single — 唯余法
 * 当一个空格子只有一个候选数时，该候选数就是答案。
 */
export function findNakedSingles(sudoku) {
    const steps = [];

    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const val = sudoku.getCell(r, c);
            if (val !== null) continue;
            if (sudoku.isLocked(r, c)) continue;

            const candidates = sudoku.getCandidates(r, c);
            if (candidates.length === 1) {
                steps.push({
                    technique: 'naked-single',
                    row: r,
                    col: c,
                    value: candidates[0],
                    candidates
                });
            }
        }
    }

    return steps;
}
