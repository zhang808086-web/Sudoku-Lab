<script>
    import { getGameContext } from '../../domain/context.js';

    export let data = {};
    export let hideModal;

    const gameStore = getGameContext();

    $: result = data.result;

    $: uniqueTechniques = result
        ? [...new Set(result.steps.map(s => s.technique))]
        : [];

    $: fillSteps = result
        ? result.steps.filter(s => s.row !== undefined)
        : [];

    function techniqueLabel(technique) {
        const labels = {
            'naked-single': '唯余法',
            'hidden-single': '摒除法',
            'naked-pair': '数对法',
            'pointing-pair': '指向法'
        };
        return labels[technique] || technique;
    }

    function isFillStep(step) {
        return step.row !== undefined;
    }
</script>

<h1 class="text-2xl font-semibold mb-2 leading-none">AI 求解</h1>

{#if result}
    {#if result.solved}
        <p class="text-green-600 text-sm mb-3">
            共 {result.steps.length} 步（{fillSteps.length} 次填数），使用 {uniqueTechniques.length} 种策略
        </p>
    {:else}
        <p class="text-yellow-600 text-sm mb-3">
            当前策略完成 {result.steps.length} 步（{fillSteps.length} 次填数），剩余空格需要更高级策略
        </p>
    {/if}

    <div class="border rounded-lg overflow-hidden mb-4" style="max-height: 60vh; overflow-y: scroll;">
        <table class="w-full text-sm">
            <thead class="bg-gray-100 sticky top-0">
                <tr>
                    <th class="px-3 py-2 text-left text-gray-600">#</th>
                    <th class="px-3 py-2 text-left text-gray-600">位置</th>
                    <th class="px-3 py-2 text-center text-gray-600">值</th>
                    <th class="px-3 py-2 text-left text-gray-600">策略</th>
                </tr>
            </thead>
            <tbody>
                {#each result.steps as step, i}
                    <tr class="border-t" class:bg-blue-50={isFillStep(step) && i % 2 === 0} class:bg-yellow-50={!isFillStep(step)}>
                        <td class="px-3 py-1.5 text-gray-400">{i + 1}</td>
                        {#if isFillStep(step)}
                            <td class="px-3 py-1.5 font-mono">R{step.row + 1}C{step.col + 1}</td>
                            <td class="px-3 py-1.5 text-center font-bold text-primary">{step.value}</td>
                        {:else}
                            <td class="px-3 py-1.5 text-gray-500 text-xs" colspan="2">
                                排除 {step.eliminated?.length || 0} 个候选数
                            </td>
                        {/if}
                        <td class="px-3 py-1.5 text-gray-600">{techniqueLabel(step.technique)}</td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>
{:else}
    <p class="text-gray-500 mb-5">无法生成求解步骤。</p>
{/if}

<div class="flex justify-end">
    <button class="btn btn-small btn-primary" on:click={hideModal}>关闭</button>
</div>
