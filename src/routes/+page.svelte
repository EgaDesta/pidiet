<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import ProgressBar from '#lib/components/ProgressBar.svelte';
	import ProgressRing from '#lib/components/ProgressRing.svelte';
	import { Flame, Plus, Droplets } from '@lucide/svelte';

	const targetKalori = 1650;
	const sisaKalori = 700;
	const konsumsi = targetKalori - sisaKalori;
	const protein = 80;
	const proteinTarget = 124;
</script>

<div class="flex flex-col gap-4 py-4">
	<header class="flex items-center justify-between">
		<div>
			<p class="text-sm text-muted">Selamat datang kembali</p>
			<h1 class="font-heading text-2xl font-semibold">Halo, Cantik 💕</h1>
		</div>
		<div class="flex items-center gap-2">
			<span
				class="inline-flex items-center gap-1 rounded-chip bg-primary-soft px-3 py-1 text-sm font-semibold text-primary-strong"
			>
				<Flame size={16} strokeWidth={1.8} /> 6
			</span>
			<span class="h-2.5 w-2.5 rounded-full bg-success" title="Tersinkron" aria-label="Tersinkron"
			></span>
		</div>
	</header>

	<Card className="flex flex-col items-center gap-4 py-6">
		<ProgressRing value={konsumsi} max={targetKalori} size={208} stroke={16}>
			<p class="text-sm text-muted">Sisa hari ini</p>
			<p class="font-heading text-4xl font-bold text-ink tabular-nums">{sisaKalori}</p>
			<p class="text-sm text-muted">kcal</p>
		</ProgressRing>
		<p class="text-sm text-muted">{konsumsi} / {targetKalori} kcal · targetmu</p>
	</Card>

	<Card className="space-y-3">
		<div class="flex items-center justify-between">
			<p class="text-sm font-medium text-ink">Protein</p>
			<p class="text-sm font-semibold text-primary-strong tabular-nums">
				{protein} / {proteinTarget} g
			</p>
		</div>
		<ProgressBar value={protein} max={proteinTarget} tone="success" />
		<p class="text-xs text-muted">Nanti tambah telur ya, biar kuat 💪</p>
	</Card>

	<Card tint className="space-y-1">
		<p class="text-xs font-semibold tracking-wide text-primary-strong uppercase">
			Pesan dari Sayang
		</p>
		<p class="text-ink">"Semangat hari ini ya sayang, aku bangga sama kamu 💕"</p>
	</Card>

	<div class="flex flex-col gap-2">
		<Button full><Plus size={20} /> Catat Makan</Button>
		<Button full variant="ghost"><Droplets size={20} /> Catat Olahraga</Button>
	</div>

	<p class="px-2 text-center text-sm text-muted">Kamu hebat hari ini. Aku bangga sama kamu 💖</p>
</div>
