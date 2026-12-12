<script lang="ts">
	import { ChartLine, House, Plus, Scale, Settings, Utensils, X } from '@lucide/svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';

	type NavHref = '/' | '/makan' | '/progres' | '/pengaturan' | '/olahraga';

	const tabs = [
		{ href: '/', label: 'Beranda', icon: House },
		{ href: '/makan', label: 'Makan', icon: Utensils },
		{ href: '/progres', label: 'Progres', icon: ChartLine },
		{ href: '/pengaturan', label: 'Atur', icon: Settings }
	] as const satisfies ReadonlyArray<{ href: NavHref; label: string; icon: typeof House }>;

	const actions = [
		{ href: '/makan', label: 'Catat Makan', icon: Utensils },
		{ href: '/olahraga', label: 'Catat Olahraga', icon: Plus },
		{ href: '/progres', label: 'Timbang BB', icon: Scale }
	] as const satisfies ReadonlyArray<{ href: NavHref; label: string; icon: typeof House }>;

	let open = $state(false);
	let hidden = $state(false);
	let lastY = 0;

	function isActive(href: NavHref): boolean {
		const path = page.url.pathname;
		return href === '/' ? path === '/' : path.startsWith(href);
	}

	function onScroll() {
		const y = window.scrollY;
		if (open) {
			lastY = y;
			return;
		}
		const delta = y - lastY;
		if (Math.abs(delta) > 8) hidden = delta > 0 && y > 24;
		lastY = y;
	}

	function toggle() {
		open = !open;
	}

	async function act(href: NavHref) {
		open = false;
		await goto(resolve(href));
	}

	$effect(() => {
		lastY = window.scrollY;
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});
</script>

{#if open}
	<button
		type="button"
		class="fixed inset-0 z-40 bg-ink/10 backdrop-blur-[2px] animate-fade"
		aria-label="Tutup menu tambah"
		onclick={() => (open = false)}
	></button>
	<div
		class="fixed right-4 bottom-28 left-4 z-50 mx-auto max-w-md rounded-[28px] border border-line bg-surface/95 p-3 shadow-lift backdrop-blur-xl animate-pop"
		role="menu"
		aria-label="Aksi cepat"
	>
		<p class="px-2 pb-2 text-xs font-semibold tracking-wide text-muted uppercase">Aksi cepat</p>
		<div class="grid gap-1">
			{#each actions as action (action.href + action.label)}
				{@const Icon = action.icon}
				<button
					type="button"
					class="flex items-center gap-3 rounded-2xl px-3 py-3 text-left text-ink transition hover:bg-primary-soft"
					onclick={() => act(action.href)}
				>
					<span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-ink shadow-[0_4px_14px_rgba(255,208,0,0.35)]">
						<Icon size={20} strokeWidth={1.8} />
					</span>
					<span class="font-medium">{action.label}</span>
				</button>
			{/each}
		</div>
	</div>
{/if}

<nav
	class={[
		'fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-md transition-transform duration-200 ease-out',
		hidden && !open ? 'translate-y-[120%]' : 'translate-y-0'
	].join(' ')}
	aria-label="Navigasi utama"
>
	<div
		class="animate-nav flex h-[68px] items-center justify-around rounded-[28px] border border-line/80 bg-surface/92 px-2 shadow-[0_10px_36px_rgba(28,28,30,0.12)] backdrop-blur-xl"
		style="padding-bottom: env(safe-area-inset-bottom)"
	>
		{#each tabs.slice(0, 2) as item (item.href)}
			{@const Icon = item.icon}
			{@const active = isActive(item.href)}
			<a
				href={resolve(item.href)}
				class={[
					'flex min-h-11 min-w-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-medium transition',
					active ? 'bg-primary-soft text-ink ring-1 ring-primary/30' : 'text-muted hover:text-ink'
				].join(' ')}
				aria-current={active ? 'page' : undefined}
				aria-label={item.label}
				onclick={() => (open = false)}
			>
				<Icon size={22} strokeWidth={1.7} />
				<span>{item.label}</span>
			</a>
		{/each}

		<button
			type="button"
			class="relative -mt-7 flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-primary text-ink shadow-[0_8px_24px_rgba(255,208,0,0.5)] ring-4 ring-surface transition active:scale-95"
			aria-label={open ? 'Tutup menu' : 'Tambah catatan'}
			aria-expanded={open}
			onclick={toggle}
		>
			{#if open}
				<X size={26} strokeWidth={2} />
			{:else}
				<Plus size={28} strokeWidth={2} />
			{/if}
		</button>

		{#each tabs.slice(2) as item (item.href)}
			{@const Icon = item.icon}
			{@const active = isActive(item.href)}
			<a
				href={resolve(item.href)}
				class={[
					'flex min-h-11 min-w-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-medium transition',
					active ? 'bg-primary-soft text-ink ring-1 ring-primary/30' : 'text-muted hover:text-ink'
				].join(' ')}
				aria-current={active ? 'page' : undefined}
				aria-label={item.label}
				onclick={() => (open = false)}
			>
				<Icon size={22} strokeWidth={1.7} />
				<span>{item.label}</span>
			</a>
		{/each}
	</div>
</nav>


