<script lang="ts">
	import { onMount } from 'svelte';
	import { Activity, Dumbbell, Flame, Plus, Trash2, X } from '@lucide/svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import DateNav from '#lib/components/DateNav.svelte';
	import Input from '#lib/components/Input.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import {
		ambilExerciseHari,
		ambilProfil,
		ambilSettings,
		hapusExercise,
		simpanExercise
	} from '../../lib/db/repo';
	import type { ExerciseLog, Profil, Settings } from '../../lib/db/schema';
	import { MET_AKTIVITAS } from '../../lib/engine/met';
	import { kaloriLatihan, MET_BEBAN, totalBakar } from '../../lib/domain/exercise';
	import { hitungBudgetHarian } from '../../lib/domain/budget';
	import { hitungRencana } from '../../lib/engine/target';
	import type { PlanResult } from '../../lib/engine/types';
	import { geserTanggal, todayKey } from '../../lib/utils/date';
	import { buatId } from '../../lib/utils/id';
	import { showToast } from '../../lib/stores/toast';
	import { kirimAlert } from '../../lib/services/alert';

	const CARDIO = MET_AKTIVITAS.filter((a) => a.key !== 'beban');

	let profil = $state<Profil | undefined>(undefined);
	let settings = $state<Settings | undefined>(undefined);
	let loading = $state(true);
	let tanggal = $state(todayKey());
	let logs = $state<ExerciseLog[]>([]);

	let sheetOpen = $state(false);
	let editId = $state<string | null>(null);
	let tipe = $state<'cardio' | 'beban'>('cardio');
	let aktivitasKey = $state('jalan');
	let durasiInput = $state('30');
	let namaBeban = $state('');
	let setsInput = $state('3');
	let repsInput = $state('12');
	let bebanInput = $state('10');
	let rpeInput = $state('7');

	onMount(async () => {
		try {
			profil = await ambilProfil();
			settings = await ambilSettings();
			await muat(tanggal);
		} catch {
			showToast('Gagal memuat data olahraga.');
		} finally {
			loading = false;
		}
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

	let beratKg = $derived(profil?.bbAwal ?? 60);
	let totalKalori = $derived(totalBakar(logs));
	let budget = $derived(
		plan
			? hitungBudgetHarian(plan.kalori, totalKalori, settings?.olahragaMenambahBudget ?? false)
			: 0
	);

	let metTerpilih = $derived(CARDIO.find((a) => a.key === aktivitasKey)?.met ?? CARDIO[0].met);
	let metAktif = $derived(tipe === 'cardio' ? metTerpilih : MET_BEBAN);
	let preview = $derived(
		kaloriLatihan({ met: metAktif, durasiMenit: Number(durasiInput) || 0, beratKg })
	);
	let valid = $derived(
		(Number(durasiInput) || 0) > 0 && (tipe === 'cardio' || namaBeban.trim().length > 0)
	);

	async function muat(t: string) {
		logs = await ambilExerciseHari(t);
	}

	function ubahTanggal(delta: number) {
		const baru = geserTanggal(tanggal, delta);
		if (baru > todayKey()) return;
		tanggal = baru;
		void muat(baru);
	}

	function keHariIni() {
		tanggal = todayKey();
		void muat(tanggal);
	}

	function resetSheet() {
		editId = null;
		tipe = 'cardio';
		aktivitasKey = 'jalan';
		durasiInput = '30';
		namaBeban = '';
		setsInput = '3';
		repsInput = '12';
		bebanInput = '10';
		rpeInput = '7';
	}

	function bukaTambah() {
		resetSheet();
		sheetOpen = true;
	}

	function editLog(log: ExerciseLog) {
		resetSheet();
		editId = log.id;
		tipe = log.tipe;
		durasiInput = String(log.durasiMenit);
		if (log.tipe === 'cardio') {
			const found = CARDIO.find((a) => a.label === log.aktivitas);
			aktivitasKey = found?.key ?? 'jalan';
		} else {
			namaBeban = log.aktivitas;
			setsInput = String(log.sets ?? 3);
			repsInput = String(log.reps ?? 12);
			bebanInput = String(log.beban ?? 0);
			rpeInput = String(log.rpe ?? 7);
		}
		sheetOpen = true;
	}

	async function simpan() {
		if (!valid) return;
		const durasi = Number(durasiInput) || 0;
		const log: ExerciseLog = {
			id: editId ?? buatId('ex'),
			tanggal,
			tipe,
			aktivitas:
				tipe === 'cardio'
					? (CARDIO.find((a) => a.key === aktivitasKey)?.label ?? 'Cardio')
					: namaBeban.trim(),
			met: metAktif,
			durasiMenit: durasi,
			kalori: preview,
			...(tipe === 'beban'
				? {
						sets: Number(setsInput) || 0,
						reps: Number(repsInput) || 0,
						beban: Number(bebanInput) || 0,
						rpe: Number(rpeInput) || undefined
					}
				: {}),
			synced: false,
			updatedAt: new Date().toISOString()
		};
		await simpanExercise(log);
		await muat(tanggal);
		sheetOpen = false;
		showToast(editId ? 'Latihan diperbarui' : 'Latihan dicatat', 'success');
		void kirimAlert('exercise', `Update olahraga (${tanggal})\n${log.aktivitas} ${log.durasiMenit} menit · ${log.kalori} kcal${log.tipe==='beban' && log.sets ? ` · ${log.sets}x${log.reps} ${log.beban ?? 0}kg` : ''}\nTotal terbakar hari ini: ${totalBakar(logs)} kcal`);
	}

	async function hapus(log: ExerciseLog) {
		await hapusExercise(log.id);
		await muat(tanggal);
		showToast('Latihan dihapus');
	}
</script>

<svelte:head>
	<title>Olahraga - PIDIet</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat catatan olahraga...</p>
	{:else if !profil || !plan}
		<header>
			<p class="text-sm text-muted">Catatan olahraga</p>
			<h1 class="font-heading text-2xl font-semibold">Olahraga</h1>
		</header>
		<EmptyState
			emoji="🏃"
			title="Isi profil dulu yuk"
			description="Berat badan dipakai untuk menghitung kalori yang terbakar saat olahraga."
		>
			<Button href="/onboarding">Isi profil</Button>
		</EmptyState>
	{:else}
		<header>
			<p class="text-sm text-muted">Catatan olahraga</p>
			<h1 class="font-heading text-2xl font-semibold">Olahraga</h1>
		</header>

		<DateNav
			{tanggal}
			onprev={() => ubahTanggal(-1)}
			onnext={() => ubahTanggal(1)}
			ontoday={keHariIni}
		/>

		<Card className="flex flex-col items-center gap-1 py-5 text-center">
			<span
				class="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
			>
				<Flame size={24} />
			</span>
			<p class="font-heading text-4xl font-bold text-ink tabular-nums">{totalKalori}</p>
			<p class="text-sm text-muted">kcal terbakar hari ini</p>
			<p class="mt-1 text-xs text-muted">
				{logs.length} sesi · berat {beratKg} kg
			</p>
		</Card>

		<Card tint className="space-y-1">
			<p class="text-xs font-semibold tracking-wide text-primary-strong uppercase">
				Kuota makan hari ini
			</p>
			{#if settings?.olahragaMenambahBudget}
				<p class="text-ink">
					{plan.kalori} + {totalKalori} = <span class="font-semibold">{budget} kcal</span> 
				</p>
			{:else}
				<p class="text-ink">Kuota makan tetap {plan.kalori} kcal. Kalori olahraga hanya dicatat.</p>
			{/if}
		</Card>

		<Button full onclick={bukaTambah}><Plus size={20} /> Catat olahraga</Button>

		{#if logs.length > 0}
			<div class="space-y-2">
				{#each logs as log (log.id)}
					<Card className="flex items-center gap-3">
						<span
							class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
						>
							{#if log.tipe === 'beban'}
								<Dumbbell size={20} />
							{:else}
								<Activity size={20} />
							{/if}
						</span>
						<button type="button" onclick={() => editLog(log)} class="flex-1 text-left">
							<span class="block text-sm font-semibold text-ink">{log.aktivitas}</span>
							<span class="block text-xs text-muted">
								{log.durasiMenit} menit
								{#if log.tipe === 'beban' && log.sets}
									· {log.sets}×{log.reps} · {log.beban} kg
								{/if}
								{#if log.rpe}
									· RPE {log.rpe}
								{/if}
							</span>
						</button>
						<div class="text-right">
							<p class="text-sm font-semibold text-ink tabular-nums">{log.kalori}</p>
							<p class="text-[11px] text-muted">kcal</p>
						</div>
						<button
							type="button"
							onclick={() => hapus(log)}
							class="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
							aria-label={`Hapus ${log.aktivitas}`}
						>
							<Trash2 size={16} />
						</button>
					</Card>
				{/each}
			</div>
		{:else}
			<Card padded={false}>
				<EmptyState
					emoji="🏃"
				title="Belum ada olahraga"
					description="Catat jalan, lari, sepeda, atau latihan beban hari ini."
				/>
			</Card>
		{/if}
	{/if}
</div>

{#if sheetOpen && plan}
	<div class="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm">
		<div
			class="w-full max-w-md rounded-t-3xl bg-surface shadow-lift"
			role="dialog"
			aria-modal="true"
			aria-label={editId ? 'Ubah olahraga' : 'Catat olahraga'}
		>
			<div class="flex items-center justify-between border-b border-line px-5 py-4">
				<h2 class="font-heading text-lg font-semibold">
					{editId ? 'Ubah olahraga' : 'Catat olahraga'}
				</h2>
				<button
					type="button"
					onclick={() => (sheetOpen = false)}
					class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
					aria-label="Tutup"
				>
					<X size={18} />
				</button>
			</div>

			<div class="max-h-[75vh] space-y-4 overflow-y-auto px-5 pt-4 pb-8">
				<div class="grid grid-cols-2 gap-2">
					<button
						type="button"
						onclick={() => (tipe = 'cardio')}
						aria-pressed={tipe === 'cardio'}
						class={[
							'flex h-12 items-center justify-center gap-2 rounded-btn border text-sm font-semibold transition',
							tipe === 'cardio'
								? 'border-primary bg-primary-soft text-primary-strong'
								: 'border-line bg-surface text-muted'
						].join(' ')}
					>
						<Activity size={18} /> Cardio
					</button>
					<button
						type="button"
						onclick={() => (tipe = 'beban')}
						aria-pressed={tipe === 'beban'}
						class={[
							'flex h-12 items-center justify-center gap-2 rounded-btn border text-sm font-semibold transition',
							tipe === 'beban'
								? 'border-primary bg-primary-soft text-primary-strong'
								: 'border-line bg-surface text-muted'
						].join(' ')}
					>
						<Dumbbell size={18} /> Beban
					</button>
				</div>

				{#if tipe === 'cardio'}
					<div>
						<p class="mb-1.5 text-sm font-medium text-ink">Jenis aktivitas</p>
						<div class="grid grid-cols-2 gap-2">
							{#each CARDIO as a (a.key)}
								<button
									type="button"
									onclick={() => (aktivitasKey = a.key)}
									aria-pressed={aktivitasKey === a.key}
									class={[
										'rounded-btn border px-3 py-2 text-left transition',
										aktivitasKey === a.key
											? 'border-primary bg-primary-soft text-primary-strong'
											: 'border-line bg-surface text-ink'
									].join(' ')}
								>
									<span class="block text-sm font-semibold">{a.label}</span>
									<span class="block text-[11px] text-muted">MET {a.met}</span>
								</button>
							{/each}
						</div>
					</div>
				{:else}
					<Input label="Nama latihan" bind:value={namaBeban} placeholder="Contoh: Squat" />
					<div class="grid grid-cols-3 gap-2">
						<Input label="Sets" bind:value={setsInput} inputmode="numeric" />
						<Input label="Reps" bind:value={repsInput} inputmode="numeric" />
						<Input label="Beban" bind:value={bebanInput} suffix="kg" inputmode="decimal" />
					</div>
					<Input label="RPE (opsional)" bind:value={rpeInput} inputmode="decimal" />
				{/if}

				<Input label="Durasi" bind:value={durasiInput} suffix="menit" inputmode="numeric" />

				<div class="rounded-card bg-primary-soft/60 p-4 text-center">
					<p class="text-xs text-muted">Perkiraan terbakar</p>
					<p class="font-heading text-2xl font-bold text-ink tabular-nums">{preview} kcal</p>
					<p class="text-[11px] text-muted">dari berat {beratKg} kg · MET {metAktif}</p>
				</div>

				<Button full disabled={!valid} onclick={simpan}>
					{editId ? 'Simpan' : 'Tambah latihan'}
				</Button>
			</div>
		</div>
	</div>
{/if}

