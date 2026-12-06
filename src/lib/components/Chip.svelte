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
			? 'border-primary-soft bg-primary-soft text-primary-strong'
			: 'border-line bg-surface text-muted hover:border-primary-soft'
	].join(' ')}
	{onclick}
>
	{@render children()}
</button>
