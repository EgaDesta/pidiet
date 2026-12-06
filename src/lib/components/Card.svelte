<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		children,
		className = '',
		padded = true,
		tint = false
	}: {
		children: Snippet;
		className?: string;
		padded?: boolean;
		tint?: boolean;
	} = $props();
</script>

<div
	class={[
		'rounded-card border shadow-soft',
		tint ? 'border-primary-soft bg-primary-soft' : 'border-line bg-surface',
		padded ? 'p-5' : '',
		className
	].join(' ')}
>
	{@render children()}
</div>
