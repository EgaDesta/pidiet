<script lang="ts">
	let {
		value = 0,
		max = 100,
		tone = 'primary',
		height = 8,
		label = undefined
	}: {
		value?: number;
		max?: number;
		tone?: 'primary' | 'success' | 'warning';
		height?: number;
		label?: string;
	} = $props();

	const tones = {
		primary: 'bg-primary-strong',
		success: 'bg-success',
		warning: 'bg-warning'
	};

	let pct = $derived(max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0);
</script>

<div class="w-full">
	{#if label}
		<div class="mb-1.5 flex items-center justify-between text-xs text-muted">
			<span>{label}</span>
			<span class="tabular-nums">{Math.round(pct)}%</span>
		</div>
	{/if}
	<div
		class="w-full overflow-hidden rounded-chip bg-primary-soft"
		style="height: {height}px"
		role="progressbar"
		aria-valuenow={Math.round(pct)}
		aria-valuemin={0}
		aria-valuemax={100}
	>
		<div
			class={['h-full rounded-chip transition-[width] duration-300 ease-out', tones[tone]].join(
				' '
			)}
			style="width: {pct}%"
		></div>
	</div>
</div>
