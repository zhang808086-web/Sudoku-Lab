/**
 * 将推理步骤翻译为自然语言解释。
 *
 * @param {import('../Sudoku.js').Sudoku} sudoku
 * @param {import('./solver.js').Step} step
 * @param {'zh' | 'en'} [lang]
 * @returns {string}
 */
export function explainStep(sudoku, step, lang = 'zh') {
    if (lang === 'en') return explainEn(sudoku, step);
    return explainZh(sudoku, step);
}

function explainZh(sudoku, step) {
    if (step.technique === 'naked-single') {
        const pos = `第${step.row + 1}行第${step.col + 1}列`;
        const blocked = getBlockedNumbers(sudoku, step.row, step.col);
        return `${pos}：该格所在行、列、宫已包含 ${listNumbers(blocked)} 这 ${blocked.length} 个数字，仅剩 ${step.value} 可填。（唯余法）`;
    }

    if (step.technique === 'hidden-single') {
        const pos = `第${step.row + 1}行第${step.col + 1}列`;
        const unitLabel = { row: '行', col: '列', box: '宫' }[step.unit];
        const unitIdx = step.unit === 'box'
            ? `第${Math.floor(step.unitIndex / 3) + 1}排第${(step.unitIndex % 3) + 1}个`
            : `第${step.unitIndex + 1}`;
        return `${pos}：数字 ${step.value} 在该${unitLabel}(${unitIdx}${unitLabel}）中只能填在此格，其他格子均已被排除。（${unitLabel}摒除法）`;
    }

    if (step.technique === 'naked-pair') {
        const count = step.eliminated?.length || 0;
        return `数对法(Naked Pair):两个格子的候选数完全相同，从同行/列/宫中排除了 ${count} 个候选。`;
    }

    if (step.technique === 'pointing-pair') {
        const count = step.eliminated?.length || 0;
        return `指向法(Pointing Pair):某数字在宫内只能出现在同一行/列，从该行/列其他宫中排除了 ${count} 个候选。`;
    }

    if (step.row !== undefined) {
        return `第${step.row + 1}行第${step.col + 1}列：应填入 ${step.value}`;
    }

    return `未知策略`;
}

function explainEn(sudoku, step) {
    if (step.technique === 'naked-single') {
        const pos = `R${step.row + 1}C${step.col + 1}`;
        const blocked = getBlockedNumbers(sudoku, step.row, step.col);
        return `${pos}: The row, column, and box already contain ${listNumbers(blocked)} (${blocked.length} numbers), leaving only ${step.value}. (Naked Single)`;
    }

    if (step.technique === 'hidden-single') {
        const pos = `R${step.row + 1}C${step.col + 1}`;
        const unitLabel = { row: 'row', col: 'column', box: 'box' }[step.unit];
        const unitIdx = step.unitIndex + 1;
        return `${pos}: The number ${step.value} can only go in this cell within ${unitLabel} #${unitIdx}. (Hidden Single in ${unitLabel})`;
    }

    if (step.technique === 'naked-pair') {
        const count = step.eliminated?.length || 0;
        return `Naked Pair: Two cells share the exact same two candidates, eliminating ${count} candidates from the unit.`;
    }

    if (step.technique === 'pointing-pair') {
        const count = step.eliminated?.length || 0;
        return `Pointing Pair: A number in a box is restricted to one row/column, eliminating ${count} candidates from that line outside the box.`;
    }

    if (step.row !== undefined) {
        return `R${step.row + 1}C${step.col + 1}: Should be ${step.value}`;
    }

    return `Unknown technique`;
}

/**
 * 获取与 (row, col) 同行/列/宫已出现的数字列表
 */
function getBlockedNumbers(sudoku, row, col) {
    const blocked = new Set();

    for (let c = 0; c < 9; c++) {
        const v = sudoku.getCell(row, c);
        if (v !== null) blocked.add(v);
    }
    for (let r = 0; r < 9; r++) {
        const v = sudoku.getCell(r, col);
        if (v !== null) blocked.add(v);
    }
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
            const v = sudoku.getCell(r, c);
            if (v !== null) blocked.add(v);
        }
    }

    return [...blocked].sort((a, b) => a - b);
}

function listNumbers(nums) {
    return nums.join('、');
}
