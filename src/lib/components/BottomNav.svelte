<script lang="ts">
	import { House, Utensils, Dumbbell, ChartLine, Settings } from '@lucide/svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	const items = [
		{ href: '/', label: 'Beranda', icon: House },
		{ href: '/makan', label: 'Makan', icon: Utensils },
		{ href: '/olahraga', label: 'Olahraga', icon: Dumbbell },
		{ href: '/progres', label: 'Progres', icon: ChartLine },
		{ href: '/pengaturan', label: 'Atur', icon: Settings }
	] as const;

	function isActive(href: string): boolean {
		const path = page.url.pathname;
		return href === '/' ? path === '/' : path.startsWith(href);
	}
</script>

<nav
	class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-safe backdrop-blur"
	aria-label="Navigasi utama"
>
	<div class="mx-auto grid max-w-md grid-cols-5 px-2 pt-1.5 pb-1">
		{#each items as item (item.href)}
			{@const Icon = item.icon}
			{@const active = isActive(item.href)}
			<a
				href={resolve(item.href)}
				class={[
					'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-medium transition',
					active ? 'text-primary-strong' : 'text-muted hover:text-ink'
				].join(' ')}
				aria-current={active ? 'page' : undefined}
			>
				<Icon size={22} strokeWidth={1.6} />
				<span>{item.label}</span>
			</a>
		{/each}
	</div>
</nav>
