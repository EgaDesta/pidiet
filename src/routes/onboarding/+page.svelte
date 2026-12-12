<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ChevronLeft, Sparkles, ShieldCheck } from '@lucide/svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import Input from '#lib/components/Input.svelte';
	import ChoiceCard from '#lib/components/ChoiceCard.svelte';
	import ProgressBar from '#lib/components/ProgressBar.svelte';
	import { hitungRencana } from '../../lib/engine/target';
	import type { ActivityLevel, Phase, PlanResult } from '../../lib/engine/types';
	import { ambilProfil, ambilSettings, simpanProfil } from '../../lib/db/repo';
	import type { Profil } from '../../lib/db/schema';
	import { showToast } from '../../lib/stores/toast';

	const TOTAL = 5;

	let step = $state(1);
	let existing = $state<Profil | undefined>(undefined);
	let menyimpan = $state(false);

	let nama = $state('');
	let panggilan = $state('');
	let gender = $state<'P' | 'L'>('P');
	let usiaInput = $state('24');
	let tinggiInput = $state('160');
	let beratInput = $state('60');
	let targetInput = $state('55');
	let aktivitas = $state<ActivityLevel>('ringan');
	let fase = $state<Phase>('cutting');
	let consent = $state(false);

	let usia = $derived(Number(usiaInput) || 0);
	let tinggiCm = $derived(Number(tinggiInput) || 0);
	let beratKg = $derived(Number(beratInput) || 0);
	let beratTargetKg = $derived(Number(targetInput) || 0);

	const aktivitasOpsi: {
		value: ActivityLevel;
		emoji: string;
		title: string;
		description: string;
	}[] = [
		{
			value: 'sedentary',
			emoji: '🪑',
			title: 'Jarang bergerak',
			description: 'Kerja duduk, sedikit olahraga'
		},
		{ value: 'ringan', emoji: '🚶', title: 'Ringan', description: 'Olahraga 1-3x seminggu' },
		{ value: 'sedang', emoji: '🏃', title: 'Sedang', description: 'Olahraga 3-5x seminggu' },
		{ value: 'aktif', emoji: '💪', title: 'Aktif', description: 'Olahraga hampir tiap hari' }
	];

	const faseOpsi: { value: Phase; emoji: string; title: string; description: string }[] = [
		{
			value: 'cutting',
			emoji: '🔥',
			title: 'Turunkan berat',
			description: 'Defisit kalori lembut 15â€“25%'
		},
		{
			value: 'maintenance',
			emoji: 'âš–ï¸',
			title: 'Jaga berat',
			description: 'Makan sesuai kebutuhan'
		},
		{ value: 'bulk', emoji: 'ðŸ“ˆ', title: 'Naikkan massa', description: 'Surplus kecil +10%' }
	];

	const judul = ['Kenalan dulu', 'Data fisik', 'Seberapa aktif?', 'Fase kamu', 'Rencana kamu'];
	const subjudul = [
		'Data ini cuma tersimpan di HP kamu.',
		'Biar hitungan kalorinya pas.',
		'Pilih yang paling menggambarkan harimu.',
		'Mau fokus ke mana dulu?',
		'Bisa diubah kapan saja, tenang.'
	];

	onMount(async () => {
		const profil = await ambilProfil();
		if (!profil) return;
		existing = profil;
		nama = profil.nama;
		panggilan = profil.panggilan;
		gender = profil.gender;
		usiaInput = String(profil.usia);
		tinggiInput = String(profil.tb);
		beratInput = String(profil.bbAwal);
		targetInput = String(profil.bbTarget);
		aktivitas = profil.aktivitas;
		fase = profil.fase;
		consent = profil.consentMonitoring;
	});

	let plan: PlanResult | null = $derived(
		usia > 0 && tinggiCm > 0 && beratKg > 0 && beratTargetKg > 0
			? hitungRencana({
					gender,
					usia,
					tinggiCm,
					beratKg,
					beratTargetKg,
					aktivitas,
					fase
				})
			: null
	);

	let valid = $derived.by(() => {
		if (step === 1) return nama.trim().length >= 2 && panggilan.trim().length >= 1;
		if (step === 2)
			return (
				usia >= 10 &&
				usia <= 100 &&
				tinggiCm >= 100 &&
				tinggiCm <= 250 &&
				beratKg >= 30 &&
				beratKg <= 300 &&
				beratTargetKg >= 30 &&
				beratTargetKg <= 300
			);
		if (step === 5) return plan !== null;
		return true;
	});

	function lanjut() {
		if (!valid) return;
		if (step < TOTAL) step += 1;
		else void selesai();
	}

	function kembali() {
		if (step > 1) step -= 1;
	}

	async function selesai() {
		if (menyimpan || !plan) return;
		menyimpan = true;
		const now = new Date().toISOString();
		const profil: Profil = {
			id: 1,
			nama: nama.trim(),
			panggilan: panggilan.trim(),
			gender,
			usia,
			tb: tinggiCm,
			bbAwal: beratKg,
			bbTarget: beratTargetKg,
			aktivitas,
			fase,
			defisit: fase === 'cutting' ? plan.defisit : 0,
			consentMonitoring: consent,
			consentAt: consent ? now : null,
			createdAt: existing?.createdAt ?? now,
			updatedAt: now
		};

		try {
			await simpanProfil(profil);
			await ambilSettings();
			showToast('Profil tersimpan. Selamat memulai ðŸ’•', 'success');
			await goto(resolve('/profil'));
		} catch {
			showToast('Gagal menyimpan. Coba lagi ya.');
			menyimpan = false;
		}
	}
</script>

<svelte:head>
	<title>Mulai - FITTIA</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	<div class="flex items-center gap-3">
		{#if step > 1}
			<button
				type="button"
				onclick={kembali}
				class="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink"
				aria-label="Kembali"
			>
				<ChevronLeft size={20} />
			</button>
		{:else}
			<span
				class="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
			>
				<Sparkles size={20} />
			</span>
		{/if}
		<div class="flex-1">
			<p class="mb-1.5 text-xs text-muted">Langkah {step} dari {TOTAL}</p>
			<ProgressBar value={step} max={TOTAL} />
		</div>
	</div>

	<div>
		<h1 class="font-heading text-2xl font-semibold">{judul[step - 1]}</h1>
		<p class="mt-1 text-sm text-muted">{subjudul[step - 1]}</p>
	</div>

	{#if step === 1}
		<Card className="space-y-4">
			<Input label="Nama lengkap" bind:value={nama} placeholder="Contoh: Sinta" />
			<Input label="Mau dipanggil apa?" bind:value={panggilan} placeholder="Contoh: Sayang" />
			<p class="text-xs text-muted">Aku bakal panggil kamu "{panggilan || 'kamu'}" ðŸ’•</p>
		</Card>
	{:else if step === 2}
		<Card className="space-y-4">
			<div>
				<span class="mb-1.5 block text-sm font-medium text-ink">Jenis kelamin</span>
				<div class="grid grid-cols-2 gap-2">
					<button
						type="button"
						onclick={() => (gender = 'P')}
						aria-pressed={gender === 'P'}
						class={[
							'h-12 rounded-btn border text-sm font-semibold transition',
							gender === 'P'
								? 'border-primary bg-primary-soft text-primary-strong'
								: 'border-line bg-surface text-muted'
						].join(' ')}
					>
						Wanita
					</button>
					<button
						type="button"
						onclick={() => (gender = 'L')}
						aria-pressed={gender === 'L'}
						class={[
							'h-12 rounded-btn border text-sm font-semibold transition',
							gender === 'L'
								? 'border-primary bg-primary-soft text-primary-strong'
								: 'border-line bg-surface text-muted'
						].join(' ')}
					>
						Pria
					</button>
				</div>
			</div>
			<div class="grid grid-cols-2 gap-3">
				<Input label="Usia" bind:value={usiaInput} suffix="thn" inputmode="numeric" />
				<Input label="Tinggi" bind:value={tinggiInput} suffix="cm" inputmode="decimal" />
			</div>
			<div class="grid grid-cols-2 gap-3">
				<Input label="Berat sekarang" bind:value={beratInput} suffix="kg" inputmode="decimal" />
				<Input label="Berat target" bind:value={targetInput} suffix="kg" inputmode="decimal" />
			</div>
		</Card>
	{:else if step === 3}
		<div class="space-y-2">
			{#each aktivitasOpsi as opsi (opsi.value)}
				<ChoiceCard
					emoji={opsi.emoji}
					title={opsi.title}
					description={opsi.description}
					active={aktivitas === opsi.value}
					onclick={() => (aktivitas = opsi.value)}
				/>
			{/each}
		</div>
	{:else if step === 4}
		<div class="space-y-2">
			{#each faseOpsi as opsi (opsi.value)}
				<ChoiceCard
					emoji={opsi.emoji}
					title={opsi.title}
					description={opsi.description}
					active={fase === opsi.value}
					onclick={() => (fase = opsi.value)}
				/>
			{/each}
		</div>
	{:else if step === 5 && plan}
		<div class="space-y-3">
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
					<span class="text-muted">BMI sekarang</span>
					<span class="font-semibold">{plan.bmi} Â· {plan.bmiKategori.label}</span>
				</div>
				<div class="flex items-center justify-between">
					<span class="text-muted">BMI target</span>
					<span class="font-semibold">{plan.bmiTarget} Â· {plan.bmiTargetKategori.label}</span>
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

			<label class="flex items-start gap-3 rounded-card border border-line bg-surface p-4">
				<input
					type="checkbox"
					bind:checked={consent}
					class="mt-0.5 h-5 w-5 accent-[var(--color-primary-strong)]"
				/>
				<span class="text-sm text-muted">
					Saya setuju data dicatat untuk memantau progres, dan saya tahu ini bukan pengganti nasihat
					medis.
				</span>
			</label>
		</div>
	{/if}

	<div class="mt-2">
		<Button full size="lg" disabled={!valid || menyimpan} onclick={lanjut}>
			{#if step < TOTAL}
				Lanjut
			{:else if menyimpan}
				Menyimpan...
			{:else}
				Simpan & Mulai
			{/if}
		</Button>
	</div>
</div>

