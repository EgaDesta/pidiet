<script lang="ts">
	import { onMount } from 'svelte';
	import { ChevronRight, Heart, ShieldCheck } from '@lucide/svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import { hitungRencana } from '../../lib/engine/target';
	import type { PlanResult } from '../../lib/engine/types';
	import { ambilProfil } from '../../lib/db/repo';
	import type { Profil } from '../../lib/db/schema';

	let profil = $state<Profil | undefined>(undefined);
	let loading = $state(true);

	onMount(async () => {
		profil = await ambilProfil();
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

	const labelAktivitas: Record<string, string> = {
		sedentary: 'Jarang bergerak',
		ringan: 'Ringan',
		sedang: 'Sedang',
		aktif: 'Aktif'
	};

	const labelFase: Record<string, string> = {
		cutting: 'Turunkan berat',
		maintenance: 'Jaga berat',
		bulk: 'Naikkan massa'
	};
</script>

<svelte:head>
	<title>Profil - FITTIA</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat profil...</p>
	{:else if !profil || !plan}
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
				<p class="text-sm text-muted">Profil & target</p>
				<h1 class="font-heading text-2xl font-semibold">Hai, {profil.panggilan} ðŸ’•</h1>
			</div>
			<Button href="/onboarding" variant="ghost" size="md">Ubah</Button>
		</header>

		<Card className="text-center">
			<p class="text-sm text-muted">Target kalori harian</p>
			<p class="font-heading text-4xl font-bold tabular-nums">{plan.kalori}</p>
			<p class="text-sm text-muted">kcal / hari</p>
			<div class="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
				<div>
					<p class="text-xs text-muted">Protein</p>
					<p class="font-semibold tabular-nums">{plan.protein} g</p>
				</div>
				<div>
					<p class="text-xs text-muted">Lemak</p>
					<p class="font-semibold tabular-nums">{plan.lemak} g</p>
				</div>
				<div>
					<p class="text-xs text-muted">Karbo</p>
					<p class="font-semibold tabular-nums">{plan.karbo} g</p>
				</div>
			</div>
			<p class="mt-3 text-xs text-muted">Serat {plan.serat} g Â· Air Â±8 gelas</p>
		</Card>

		<Card className="space-y-2 text-sm">
			<div class="flex items-center justify-between">
				<span class="text-muted">Berat</span>
				<span class="font-semibold">{profil.bbAwal} kg â†’ {profil.bbTarget} kg</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">BMI sekarang</span>
				<span class="font-semibold">{plan.bmi} Â· {plan.bmiKategori.label}</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">BMI target</span>
				<span class="font-semibold">{plan.bmiTarget} Â· {plan.bmiTargetKategori.label}</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">Aktivitas</span>
				<span class="font-semibold">{labelAktivitas[profil.aktivitas]}</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">Fase</span>
				<span class="font-semibold">{labelFase[profil.fase]}</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">BMR / TDEE</span>
				<span class="font-semibold">{plan.bmr} / {plan.tdee} kcal</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">Perkiraan turun</span>
				<span class="font-semibold">
					{plan.turunPerMinggu > 0 ? `${plan.turunPerMinggu} kg/minggu` : 'Menjaga berat'}
				</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-muted">Estimasi tercapai</span>
				<span class="font-semibold">
					{plan.estimasiMinggu ? `Â±${plan.estimasiMinggu} minggu` : '-'}
				</span>
			</div>
		</Card>

		{#if plan.peringatan.length > 0}
			<Card className="space-y-2 border-warning/60 bg-warning/10">
				<p class="flex items-center gap-2 text-sm font-semibold">
					<ShieldCheck size={18} /> Catatan untukmu
				</p>
				{#each plan.peringatan as pesan (pesan)}
					<p class="text-sm text-muted">â€¢ {pesan}</p>
				{/each}
			</Card>
		{/if}

		<Card tint className="flex items-start gap-3">
			<Heart size={20} className="mt-0.5 shrink-0 text-primary-strong" />
			<p class="text-sm text-ink">
				{profil.consentMonitoring
					? 'Terima kasih sudah percaya. Progresmu akan dicatat untuk menemani perjalananmu ðŸ’•'
					: 'Kamu bisa mengaktifkan pencatatan progres kapan saja lewat halaman ubah profil.'}
			</p>
		</Card>

		<Button full href="/makan" variant="soft">
			Mulai catat hari ini <ChevronRight size={18} />
		</Button>
	{/if}
</div>

