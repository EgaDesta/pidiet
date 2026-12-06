<script lang="ts">
	import { ChevronRight, UserRound } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import Card from '#lib/components/Card.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
</script>

<div class="py-4">
	<h1 class="font-heading text-2xl font-semibold">Pengaturan</h1>
	<p class="mt-1 text-sm text-muted">Sesuaikan PIDIet sesuka kamu.</p>

	<a
		href={resolve('/profil')}
		class="mt-4 flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-soft"
	>
		<span
			class="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
		>
			<UserRound size={22} />
		</span>
		<span class="flex-1">
			<span class="block font-semibold text-ink">Profil & target</span>
			<span class="block text-xs text-muted">Ubah data, berat target, dan fase</span>
		</span>
		<ChevronRight size={18} className="text-muted" />
	</a>

	<Card className="mt-4" padded={false}>
		<EmptyState
			emoji="⚙️"
			title="Segera hadir"
			description="Pengingat, consent monitoring, PIN, dan export/import akan aktif di fase berikutnya."
		/>
	</Card>
</div>
