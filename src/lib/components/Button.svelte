<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		variant = 'primary',
		size = 'md',
		href = undefined,
		type = 'button',
		disabled = false,
		full = false,
		className = '',
		children,
		onclick = undefined
	}: {
		variant?: 'primary' | 'ghost' | 'soft';
		size?: 'md' | 'lg';
		href?: string;
		type?: 'button' | 'submit';
		disabled?: boolean;
		full?: boolean;
		className?: string;
		children: Snippet;
		onclick?: (event: MouseEvent) => void;
	} = $props();

	const sizes = {
		md: 'h-12 px-5 text-base',
		lg: 'h-14 px-6 text-lg'
	};

	const variants = {
		primary:
			'bg-primary text-ink shadow-[0_6px_20px_rgba(255,208,0,0.35)] hover:bg-primary-strong active:bg-primary-strong',
		ghost: 'bg-transparent text-ink border border-line hover:bg-primary-soft/60',
		soft: 'bg-primary-soft text-ink hover:bg-secondary'
	};

	let classes = $derived(
		[
			'inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
			sizes[size],
			variants[variant],
			full ? 'w-full' : '',
			className
		].join(' ')
	);
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a {href} class={classes} {onclick}>
		{@render children()}
	</a>
{:else}
	<button {type} {disabled} class={classes} {onclick}>
		{@render children()}
	</button>
{/if}
