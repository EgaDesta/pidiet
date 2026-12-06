<script lang="ts">
	import { Check } from '@lucide/svelte';

	let {
		emoji = '',
		title,
		description = '',
		active = false,
		onclick = undefined
	}: {
		emoji?: string;
		title: string;
		description?: string;
		active?: boolean;
		onclick?: () => void;
	} = $props();
</script>

<button
	type="button"
	{onclick}
	aria-pressed={active}
	class={[
		'flex w-full items-center gap-3 rounded-card border p-4 text-left transition',
		active
			? 'border-primary bg-primary-soft shadow-soft'
			: 'border-line bg-surface hover:border-primary-soft'
	].join(' ')}
>
	{#if emoji}
		<span
			class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-2xl"
		>
			{emoji}
		</span>
	{/if}
	<span class="flex-1">
		<span class="block font-semibold text-ink">{title}</span>
		{#if description}
			<span class="mt-0.5 block text-xs text-muted">{description}</span>
		{/if}
	</span>
	<span
		class={[
			'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
			active ? 'border-primary bg-primary text-white' : 'border-line text-transparent'
		].join(' ')}
	>
		<Check size={16} strokeWidth={3} />
	</span>
</button>
