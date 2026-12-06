<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import BottomNav from '#lib/components/BottomNav.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let showNav = $derived(
		!page.url.pathname.startsWith('/onboarding') && !page.url.pathname.startsWith('/admin')
	);
</script>

<svelte:head>
	<title>PIDIet — Dietmu, ditemani.</title>
</svelte:head>

<div class="mx-auto flex min-h-dvh w-full max-w-md flex-col">
	<main class={['flex-1 px-4 pt-safe', showNav ? 'pb-28' : 'pb-8'].join(' ')}>
		{@render children()}
	</main>
	{#if showNav}
		<BottomNav />
	{/if}
	<Toast />
</div>
