/**
 * Naked Pair — 数对法
 * 当同一行/列/宫内两个格子拥有完全相同的两个候选数时，
 * 该行/列/宫内其他格子的这两个候选数可以被排除。
 *
 * @param {Set<number>[][]} candidates — 9x9, null = 已填
 * @returns {Elimination[]}
 */
export function findNakedPairs(candidates) {
    const eliminated = [];

    // 检查所有行
    for (let r = 0; r < 9; r++) {
        const cells = [];
        for (let c = 0; c < 9; c++) {
            if (candidates[r][c] && candidates[r][c].size === 2) {
                cells.push({ row: r, col: c });
            }
        }
        applyNakedPair(candidates, cells, eliminated);
    }

    // 检查所有列
    for (let c = 0; c < 9; c++) {
        const cells = [];
        for (let r = 0; r < 9; r++) {
            if (candidates[r][c] && candidates[r][c].size === 2) {
                cells.push({ row: r, col: c });
            }
        }
        applyNakedPair(candidates, cells, eliminated);
    }

    // 检查所有宫
    for (let box = 0; box < 9; box++) {
        const br = Math.floor(box / 3) * 3;
        const bc = (box % 3) * 3;
        const cells = [];
        for (let r = br; r < br + 3; r++) {
            for (let c = bc; c < bc + 3; c++) {
                if (candidates[r][c] && candidates[r][c].size === 2) {
                    cells.push({ row: r, col: c });
                }
            }
        }
        applyNakedPair(candidates, cells, eliminated);
    }

    return eliminated;
}

function applyNakedPair(candidates, cells, eliminated) {
    if (cells.length < 2) return;

    for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
            const a = cells[i];
            const b = cells[j];
            const setA = candidates[a.row][a.col];
            const setB = candidates[b.row][b.col];

            if (setA.size !== 2 || setB.size !== 2) continue;
            if (!setsEqual(setA, setB)) continue;

            const [v1, v2] = [...setA];

            // 从同单元其他格子中排除 v1, v2
            for (const cell of cells) {
                if ((cell.row === a.row && cell.col === a.col) ||
                    (cell.row === b.row && cell.col === b.col)) continue;

                const cSet = candidates[cell.row][cell.col];
                if (!cSet) continue;

                if (cSet.has(v1)) {
                    cSet.delete(v1);
                    eliminated.push({ row: cell.row, col: cell.col, value: v1 });
                }
                if (cSet.has(v2)) {
                    cSet.delete(v2);
                    eliminated.push({ row: cell.row, col: cell.col, value: v2 });
                }
            }
            return; // 一次只应用一个数对
        }
    }
}

function setsEqual(a, b) {
    if (a.size !== b.size) return false;
    for (const v of a) {
        if (!b.has(v)) return false;
    }
    return true;
}

/**
 * @typedef {{ row: number, col: number, value: number }} Elimination
 */
