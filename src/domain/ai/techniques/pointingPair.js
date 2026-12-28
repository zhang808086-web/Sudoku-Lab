/**
 * Pointing Pair — 指向法（区块摒除）
 * 当某个数字在宫内只能出现在同一行或同一列时，
 * 该行/列中宫外的该数字候选可以被排除。
 *
 * @param {Set<number>[][]} candidates — 9x9, null = 已填
 * @returns {Elimination[]}
 */
export function findPointingPairs(candidates) {
    const eliminated = [];

    for (let box = 0; box < 9; box++) {
        const br = Math.floor(box / 3) * 3;
        const bc = (box % 3) * 3;

        for (let num = 1; num <= 9; num++) {
            const positions = [];

            for (let r = br; r < br + 3; r++) {
                for (let c = bc; c < bc + 3; c++) {
                    if (candidates[r][c] && candidates[r][c].has(num)) {
                        positions.push({ row: r, col: c });
                    }
                }
            }

            if (positions.length === 0) continue;

            // 检查是否所有位置都在同一行
            const sameRow = positions.every(p => p.row === positions[0].row);
            if (sameRow) {
                const row = positions[0].row;
                // 从该行宫外的格子中排除 num
                for (let c = 0; c < 9; c++) {
                    if (c >= bc && c < bc + 3) continue; // 跳过宫内
                    if (candidates[row][c] && candidates[row][c].has(num)) {
                        candidates[row][c].delete(num);
                        eliminated.push({ row, col: c, value: num });
                    }
                }
            }

            // 检查是否所有位置都在同一列
            const sameCol = positions.every(p => p.col === positions[0].col);
            if (sameCol) {
                const col = positions[0].col;
                // 从该列宫外的格子中排除 num
                for (let r = 0; r < 9; r++) {
                    if (r >= br && r < br + 3) continue; // 跳过宫内
                    if (candidates[r][col] && candidates[r][col].has(num)) {
                        candidates[r][col].delete(num);
                        eliminated.push({ row: r, col: col, value: num });
                    }
                }
            }
        }
    }

    return eliminated;
}

/**
 * @typedef {{ row: number, col: number, value: number }} Elimination
 */
