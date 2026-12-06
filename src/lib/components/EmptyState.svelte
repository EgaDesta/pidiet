<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		emoji = '🌸',
		title = 'Belum ada apa-apa di sini',
		description = '',
		children
	}: {
		emoji?: string;
		title?: string;
		description?: string;
		children?: Snippet;
	} = $props();
</script>

<div class="flex flex-col items-center justify-center px-6 py-12 text-center">
	<div
		class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-3xl"
		aria-hidden="true"
	>
		{emoji}
	</div>
	<p class="font-heading text-lg font-semibold text-ink">{title}</p>
	{#if description}
		<p class="mt-1 max-w-xs text-sm text-muted">{description}</p>
	{/if}
	{#if children}
		<div class="mt-5">{@render children()}</div>
	{/if}
</div>
