<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import BottomNav from '#lib/components/BottomNav.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { theme } from '../lib/stores/theme';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const isChat = $derived(page.url.pathname.startsWith('/pesan'));
	let showNav = $derived(
		!page.url.pathname.startsWith('/onboarding') &&
			!page.url.pathname.startsWith('/admin') &&
			!isChat
	);

	onMount(() => {
		theme.init();
	});
</script>

<svelte:head>
	<title>PIDIet - Dietmu, ditemani.</title>
	<script>
		(() => {
			try {
				const t = localStorage.getItem('fittia:theme');
				const dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
				document.documentElement.classList.toggle('dark', dark);
			} catch {}
		})();
	</script>
</svelte:head>

<div class={['mx-auto flex w-full max-w-md flex-col bg-bg', isChat ? 'h-[100dvh] overflow-hidden' : 'min-h-dvh'].join(' ')}>
	{#key page.url.pathname}
		<main
			class={[
				'flex-1 animate-enter',
				isChat
					? 'flex min-h-0 flex-col overflow-hidden pt-safe'
					: `px-5 pt-safe ${showNav ? 'pb-28' : 'pb-8'}`
			].join(' ')}
		>
			{@render children()}
		</main>
	{/key}
	{#if showNav}
		<BottomNav />
	{/if}
	<Toast />
</div>
