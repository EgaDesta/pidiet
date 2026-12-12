<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		active = false,
		children,
		onclick = undefined
	}: {
		active?: boolean;
		children: Snippet;
		onclick?: () => void;
	} = $props();
</script>

<button
	type="button"
	class={[
		'inline-flex h-9 items-center rounded-chip border px-4 text-sm font-medium transition',
		active
			? 'border-primary/30 bg-primary-soft text-ink'
			: 'border-line bg-surface-2 text-muted hover:border-primary/30'
	].join(' ')}
	{onclick}
>
	{@render children()}
</button>
