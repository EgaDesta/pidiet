<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		value = 0,
		max = 100,
		size = 200,
		stroke = 16,
		children
	}: {
		value?: number;
		max?: number;
		size?: number;
		stroke?: number;
		children?: Snippet;
	} = $props();

	let pct = $derived(max > 0 ? Math.max(0, Math.min(1, value / max)) : 0);
	let radius = $derived((size - stroke) / 2);
	let circumference = $derived(2 * Math.PI * radius);
	let offset = $derived(circumference * (1 - pct));
</script>

<div
	class="relative inline-flex items-center justify-center"
	style="width: {size}px; height: {size}px"
	role="img"
	aria-label="Progres {Math.round(pct * 100)} persen"
>
	<svg width={size} height={size} class="-rotate-90" aria-hidden="true">
		<circle
			cx={size / 2}
			cy={size / 2}
			r={radius}
			fill="none"
			stroke="var(--color-primary-soft)"
			stroke-width={stroke}
		/>
		<circle
			cx={size / 2}
			cy={size / 2}
			r={radius}
			fill="none"
			stroke="var(--color-primary-strong)"
			stroke-width={stroke}
			stroke-linecap="round"
			stroke-dasharray={circumference}
			stroke-dashoffset={offset}
			class="transition-[stroke-dashoffset] duration-500 ease-out"
		/>
	</svg>
	<div class="absolute inset-0 flex flex-col items-center justify-center text-center">
		{@render children?.()}
	</div>
</div>
