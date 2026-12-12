<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import BottomNav from '#lib/components/BottomNav.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { theme } from '../lib/stores/theme';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let showNav = $derived(
		!page.url.pathname.startsWith('/onboarding') && !page.url.pathname.startsWith('/admin')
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

<div class="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-bg">
	{#key page.url.pathname}
		<main class={['flex-1 px-5 pt-safe animate-enter', showNav ? 'pb-28' : 'pb-8'].join(' ')}>
			{@render children()}
		</main>
	{/key}
	{#if showNav}
		<BottomNav />
	{/if}
	<Toast />
</div>
