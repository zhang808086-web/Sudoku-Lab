<script>
    import { getGameContext } from '../../domain/context.js';

    export let data = {};
    export let hideModal;

    const gameStore = getGameContext();

    $: hint = data.hint;

    function handleApply() {
        if (hint && hint.step) {
            const { row, col, value } = hint.step;
            gameStore.guess(row, col, value);
            gameStore.useHint();
        }
        hideModal();
        if (data.onApplied) data.onApplied();
    }
</script>

<h1 class="text-2xl font-semibold mb-4 leading-none">AI 提示</h1>

{#if hint}
    <div class="mb-2 text-sm text-gray-500">
        第 {hint.step.row + 1} 行 第 {hint.step.col + 1} 列 → <span class="text-primary font-bold text-lg">{hint.step.value}</span>
    </div>

    <div class="bg-blue-50 border-l-4 border-blue-400 p-4 mb-5 rounded-r">
        <p class="text-gray-800 leading-relaxed">{hint.explanation}</p>
    </div>
{:else}
    <p class="text-gray-500 mb-5">当前无法推断下一步，请尝试其他策略。</p>
{/if}

<div class="flex justify-end">
    <button class="btn btn-small mr-3" on:click={hideModal}>取消</button>
    {#if hint}
        <button class="btn btn-small btn-primary" on:click={handleApply}>应用此提示</button>
    {/if}
</div>
