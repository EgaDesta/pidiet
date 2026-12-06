<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import ProgressBar from '#lib/components/ProgressBar.svelte';
	import ProgressRing from '#lib/components/ProgressRing.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import { Flame, Plus, Droplets } from '@lucide/svelte';
	import { hitungRencana } from '../lib/engine/target';
	import type { PlanResult } from '../lib/engine/types';
	import {
		ambilExerciseHari,
		ambilMealHari,
		ambilProfil,
		ambilSemuaMeal,
		ambilSettings
	} from '../lib/db/repo';
	import type { ExerciseLog, MealLog, Profil, Settings } from '../lib/db/schema';
	import { hitungBudgetHarian } from '../lib/domain/budget';
	import { totalBakar } from '../lib/domain/exercise';
	import { totalHari } from '../lib/domain/meal';
	import { hitungStreak } from '../lib/domain/progress';
	import { todayKey } from '../lib/utils/date';

	let profil = $state<Profil | undefined>(undefined);
	let settings = $state<Settings | undefined>(undefined);
	let logs = $state<MealLog[]>([]);
	let latihan = $state<ExerciseLog[]>([]);
	let mealDates = $state<string[]>([]);
	let loading = $state(true);

	onMount(async () => {
		profil = await ambilProfil();
		settings = await ambilSettings();
		if (profil) {
			const [logHari, latihanHari, semuaMeal] = await Promise.all([
				ambilMealHari(todayKey()),
				ambilExerciseHari(todayKey()),
				ambilSemuaMeal()
			]);
			logs = logHari;
			latihan = latihanHari;
			mealDates = semuaMeal.map((meal) => meal.tanggal);
		}
		loading = false;
	});

	let plan: PlanResult | null = $derived(
		profil
			? hitungRencana({
					gender: profil.gender,
					usia: profil.usia,
					tinggiCm: profil.tb,
					beratKg: profil.bbAwal,
					beratTargetKg: profil.bbTarget,
					aktivitas: profil.aktivitas,
					fase: profil.fase,
					defisit: profil.defisit
				})
			: null
	);

	let total = $derived(totalHari(logs));
	let konsumsi = $derived(total.kalori);
	let protein = $derived(total.protein);
	let burned = $derived(totalBakar(latihan));
	let budget = $derived(
		plan ? hitungBudgetHarian(plan.kalori, burned, settings?.olahragaMenambahBudget ?? false) : 0
	);
	let sisa = $derived(budget - konsumsi);
	let streak = $derived(hitungStreak(mealDates, todayKey()).current);
</script>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat…</p>
	{:else if !profil || !plan}
		<header>
			<p class="text-sm text-muted">Selamat datang</p>
			<h1 class="font-heading text-2xl font-semibold">Halo 💕</h1>
		</header>
		<EmptyState
			emoji="🌸"
			title="Kenalan dulu yuk"
			description="Isi data singkat biar aku bisa hitung target kalori dan makronya buat kamu."
		>
			<Button href="/onboarding">Mulai isi profil</Button>
		</EmptyState>
	{:else}
		<header class="flex items-center justify-between gap-3">
			<div>
				<p class="text-sm text-muted">Selamat datang kembali</p>
				<h1 class="font-heading text-2xl font-semibold">Halo, {profil.panggilan} 💕</h1>
			</div>
			<div class="flex items-center gap-2">
				<span
					class="inline-flex items-center gap-1 rounded-chip bg-primary-soft px-3 py-1 text-sm font-semibold text-primary-strong"
				>
					<Flame size={16} strokeWidth={1.8} />
					{streak}
				</span>
				<span class="h-2.5 w-2.5 rounded-full bg-success" title="Tersimpan" aria-label="Tersimpan"
				></span>
			</div>
		</header>

		<Card className="flex flex-col items-center gap-4 py-6">
			<ProgressRing value={konsumsi} max={budget} size={208} stroke={16}>
				<p class="text-sm text-muted">{sisa >= 0 ? 'Sisa hari ini' : 'Lebih dari target'}</p>
				<p class="font-heading text-4xl font-bold text-ink tabular-nums">{Math.abs(sisa)}</p>
				<p class="text-sm text-muted">kcal</p>
			</ProgressRing>
			<p class="text-sm text-muted">{konsumsi} / {budget} kcal · targetmu</p>
			{#if burned > 0 && settings?.olahragaMenambahBudget}
				<p class="text-xs font-medium text-success">+{burned} kcal dari olahraga hari ini</p>
			{/if}
		</Card>

		<Card className="space-y-3">
			<div class="flex items-center justify-between">
				<p class="text-sm font-medium text-ink">Protein</p>
				<p class="text-sm font-semibold text-primary-strong tabular-nums">
					{protein} / {plan.protein} g
				</p>
			</div>
			<ProgressBar value={protein} max={plan.protein} tone="success" />
			<p class="text-xs text-muted">Nanti tambah telur ya, biar kuat 💪</p>
		</Card>

		<Card tint className="space-y-1">
			<p class="text-xs font-semibold tracking-wide text-primary-strong uppercase">
				Pesan dari Sayang
			</p>
			<p class="text-ink">"Semangat hari ini ya sayang, aku bangga sama kamu 💕"</p>
		</Card>

		<div class="flex flex-col gap-2">
			<Button full href="/makan"><Plus size={20} /> Catat Makan</Button>
			<Button full variant="ghost" href="/olahraga"><Droplets size={20} /> Catat Olahraga</Button>
		</div>

		<p class="px-2 text-center text-sm text-muted">Kamu hebat hari ini. Aku bangga sama kamu 💖</p>
	{/if}
</div>
