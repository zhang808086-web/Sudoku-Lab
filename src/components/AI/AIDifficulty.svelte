<script>
    export let data = {};
    export let hideModal;

    $: analysis = data.analysis;

    function techniqueName(tech) {
        if (tech === 'naked-single') return '唯余法(Naked Single)';
        if (tech === 'hidden-single') return '摒除法(Hidden Single)';
        if (tech === 'naked-pair') return '数对法(Naked Pair)';
        if (tech === 'pointing-pair') return '指向法(Pointing Pair)';
        return tech;
    }

    function difficultyBadge(d) {
        const labels = { easy: '简单', medium: '中等', hard: '困难', extreme: '困难+' };
        const colors = {
            easy: 'bg-green-100 text-green-700',
            medium: 'bg-yellow-100 text-yellow-700',
            hard: 'bg-orange-100 text-orange-700',
            extreme: 'bg-red-100 text-red-700'
        };
        return { label: labels[d] || d, color: colors[d] || '' };
    }
</script>

<h1 class="text-2xl font-semibold mb-4 leading-none">AI 难度分析</h1>

{#if analysis}
    <div class="mb-4">
        <span class="text-sm text-gray-500 mr-2">难度评级：</span>
        <span class="inline-block px-3 py-1 rounded-full text-sm font-semibold {difficultyBadge(analysis.difficulty).color}">
            {difficultyBadge(analysis.difficulty).label}
        </span>
    </div>

    <div class="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div class="bg-gray-50 rounded p-3">
            <div class="text-gray-500">空格数</div>
            <div class="text-2xl font-bold">{analysis.emptyCells}</div>
        </div>
        <div class="bg-gray-50 rounded p-3">
            <div class="text-gray-500">可解步数</div>
            <div class="text-2xl font-bold">
                {analysis.totalSteps}
                {#if !analysis.solved}<span class="text-xs text-red-500">+?</span>{/if}
            </div>
        </div>
    </div>

    {#if analysis.techniquesUsed.length > 0}
        <h3 class="text-sm font-semibold text-gray-600 mb-2">使用的策略</h3>
        <div class="space-y-2 mb-4">
            {#each analysis.techniquesUsed as tech}
                <div class="flex justify-between items-center bg-blue-50 rounded px-3 py-2">
                    <span class="text-sm">{techniqueName(tech)}</span>
                    <span class="text-sm font-mono text-gray-500">×{analysis.techniqueCounts[tech]}</span>
                </div>
            {/each}
        </div>
    {/if}

    {#if analysis.summary}
        <div class="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-4 rounded-r text-sm text-gray-700 leading-relaxed">
            {analysis.summary}
        </div>
    {/if}
{:else}
    <p class="text-gray-500 mb-5">无法分析此谜题。</p>
{/if}

<div class="flex justify-end">
    <button class="btn btn-small btn-primary" on:click={hideModal}>关闭</button>
</div>
