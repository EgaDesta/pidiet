<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import ProgressBar from '#lib/components/ProgressBar.svelte';
	import ProgressRing from '#lib/components/ProgressRing.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import { Flame, Plus, Utensils, Activity, Droplets } from '@lucide/svelte';
	import { hitungRencana } from '../lib/engine/target';
	import type { PlanResult } from '../lib/engine/types';
	import {
		ambilExerciseHari,
		ambilMealHari,
		ambilPesan,
		ambilProfil,
		ambilSemuaMeal,
		ambilSettings,
		tandaiPesanDibaca
	} from '../lib/db/repo';
	import type { ExerciseLog, MealLog, Profil, Settings, Streak } from '../lib/db/schema';
	import { hitungBudgetHarian } from '../lib/domain/budget';
	import { totalBakar } from '../lib/domain/exercise';
	import { totalHari } from '../lib/domain/meal';
	import { LABEL_SLOT, slotJatuhTempo } from '../lib/domain/pengingat';
	import { ringkasanPesan, type RingkasanPesan } from '../lib/domain/pesan';

	import {
		sudahDiingatkan,
		tandaiDiingatkan,
		tampilkanNotifikasi
	} from '../lib/services/notifikasi';
	import { segarkanStreak } from '../lib/services/streak';
	import { showToast } from '../lib/stores/toast';
	import { formatTanggalPendek, todayKey } from '../lib/utils/date';
	import { kirimAlert } from '../lib/services/alert';
	import { tarikPesanDariServer } from '../lib/services/sync';
	import { formatRingkasanHarian } from '../lib/domain/summary';
	import { ambilBbLog, ambilStreak, simpanSettings } from '../lib/db/repo';

	let profil = $state<Profil | undefined>(undefined);
	let settings = $state<Settings | undefined>(undefined);
	let logs = $state<MealLog[]>([]);
	let latihan = $state<ExerciseLog[]>([]);
	let pesanSayang = $state<RingkasanPesan>({
		pesan: null,
		teks: '',
		belumDibaca: 0,
		baru: false
	});
	let streak = $state(0);
	let streakNaik = $state(false);
	let loading = $state(true);
	let intervalPengingat: ReturnType<typeof setInterval> | undefined;

	onMount(() => {
		let aktif = true;

		async function mulai() {
			try {
				profil = await ambilProfil();
				settings = await ambilSettings();
				if (!profil) return;

				const [logHari, latihanHari, semuaMeal, semuaPesan] = await Promise.all([
					ambilMealHari(todayKey()),
					ambilExerciseHari(todayKey()),
					ambilSemuaMeal(),
					ambilPesan()
				]);
				if (!aktif) return;

				logs = logHari;
				latihan = latihanHari;

				const hasilStreak = await segarkanStreak(semuaMeal.map((meal) => meal.tanggal));
				if (!aktif) return;

				const prev = streak;
				streak = hasilStreak.streak.current;
				if (streak > prev && prev > 0) {
					streakNaik = true;
					setTimeout(() => (streakNaik = false), 1400);
				}

				// tarik pesan dari server (Discord bot / Supabase) lalu fallback lokal
				await tarikPesanDariServer();
				const pesanTerbaru = await ambilPesan();
				const inbox = pesanTerbaru.filter((p) => p.fromRole !== 'user');
				const ringkasan = ringkasanPesan(inbox, new Date().getHours());
				pesanSayang = ringkasan;
				if (ringkasan.pesan && !ringkasan.pesan.readAt) {
					await tandaiPesanDibaca(ringkasan.pesan.id);
				}

				if (hasilStreak.putus) await kirimAlertPutus(hasilStreak.streak);
				if (!aktif) return;

				await cekPengingat();
				if (!aktif) return;

				intervalPengingat = setInterval(() => {
					void cekPengingat();
				void kirimRingkasanHarianOtomatis();
				}, 60_000);
			} catch {
				showToast('Gagal memuat data.');
			} finally {
				if (aktif) loading = false;
			}
		}

		void mulai();

		return () => {
			aktif = false;
			if (intervalPengingat) clearInterval(intervalPengingat);
		};
	});

	async function kirimAlertPutus(data: Streak) {
		if (!data.lastSuccess) return;
		const kunci = `pidiet:alert-putus:${data.lastSuccess}`;
		if (sudahDiingatkan(kunci)) return;

		const teks = `Streak ${profil?.panggilan ?? 'pengguna'} putus. Terakhir catat ${formatTanggalPendek(data.lastSuccess)}. Rekor ${data.best} hari.`;
		if (await kirimAlert('streak', teks)) tandaiDiingatkan(kunci);
	}

	async function kirimRingkasanHarianOtomatis() {
		const tgl = todayKey();
		if (settings?.dailySummaryDate === tgl) return;
		try {
			const [meals, exercises, bbLogs, streakRow] = await Promise.all([
				ambilMealHari(tgl),
				ambilExerciseHari(tgl),
				ambilBbLog(),
				ambilStreak()
			]);
			const bb = [...bbLogs].sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0] ?? null;
			const teks = formatRingkasanHarian({
				tanggal: tgl,
				nama: profil?.panggilan ?? profil?.nama,
				meals,
				exercises,
				bb,
				streak: streakRow ?? null,
				targetKalori: plan?.kalori
			});
			const ok = await kirimAlert('daily', teks);
			if (ok && settings) {
				settings.dailySummaryDate = tgl;
				await simpanSettings(settings);
			}
		} catch {
			// diamkan, jangan ganggu UX
		}
	}

	async function cekPengingat() {
		if (!settings?.pushEnabled) return;

		const jatuhTempo = slotJatuhTempo(settings.reminder, new Date());
		if (!jatuhTempo) return;

		const sudahCatat = logs.some((log) => log.waktu === jatuhTempo.slot && log.items.length > 0);
		if (sudahCatat) return;

		const kunci = `pidiet:pengingat:${todayKey()}:${jatuhTempo.slot}`;
		if (sudahDiingatkan(kunci)) return;

		const tampil = await tampilkanNotifikasi(
			`Waktunya ${LABEL_SLOT[jatuhTempo.slot]}`,
			'Catat dulu yuk, biar streak-mu aman.'
		);
		if (tampil) tandaiDiingatkan(kunci);
	}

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
</script>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat...</p>
	{:else if !profil || !plan}
		<header class="animate-enter">
			<p class="text-sm text-muted">Selamat datang</p>
			<h1 class="font-heading text-[30px] font-bold text-ink">Halo</h1>
		</header>
		<EmptyState
			emoji="âœ¨"
			title="Kenalan dulu yuk"
			description="Isi data singkat biar aku bisa hitung target kalori dan makronya buat kamu."
		>
			<Button href="/onboarding">Mulai isi profil</Button>
		</EmptyState>
	{:else}
		<header class="flex items-start justify-between gap-3">
			<div>
				<p class="text-sm font-medium text-muted">Selamat datang kembali</p>
				<h1 class="font-heading text-[30px] font-bold text-ink">Halo, {profil.panggilan}</h1>
				<p class="mt-1 text-sm text-muted">Satu langkah kecil hari ini sudah cukup.</p>
			</div>
			<div class="flex items-center gap-2 pt-1">
				<span
					class={['inline-flex items-center gap-1.5 rounded-chip bg-primary px-3 py-1.5 text-sm font-semibold text-ink shadow-[0_4px_14px_rgba(255,208,0,0.35)] transition', streakNaik ? 'animate-streak' : ''].join(' ')}
				>
					<Flame size={16} strokeWidth={1.8} class="text-ink" />
					{streak}
				</span>
			</div>
		</header>

		<Card tint className="flex flex-col items-center gap-4 py-6 animate-enter">
			<div style="animation-delay: 90ms" class="animate-pop">
				<ProgressRing value={konsumsi} max={budget} size={220} stroke={14}>
					<p class="text-sm text-muted">{sisa >= 0 ? 'Sisa hari ini' : 'Lebih dari target'}</p>
					<p class="font-heading text-[46px] font-bold leading-none text-ink tabular-nums">
						{Math.abs(sisa)}
					</p>
					<p class="mt-1 text-sm text-muted">kcal</p>
				</ProgressRing>
			</div>
			<p class="text-sm text-muted">{konsumsi} / {budget} kcal Â· targetmu</p>
			{#if burned > 0 && settings?.olahragaMenambahBudget}
				<p class="text-xs font-medium text-success">+{burned} kcal dari olahraga hari ini</p>
			{/if}
		</Card>

		<div class="grid grid-cols-3 gap-3">
			<Card padded={false} className="p-3 animate-enter" >
				<div style="animation-delay:120ms">
					<div class="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-ink"><Utensils size={16} /></div>
					<p class="text-[11px] text-muted">Makan</p>
					<p class="text-sm font-semibold text-ink tabular-nums">{konsumsi}</p>
				</div>
			</Card>
			<Card padded={false} className="p-3 animate-enter">
				<div style="animation-delay:150ms">
					<div class="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-ink"><Activity size={16} /></div>
					<p class="text-[11px] text-muted">Terbakar</p>
					<p class="text-sm font-semibold text-ink tabular-nums">{burned}</p>
				</div>
			</Card>
			<Card padded={false} className="p-3 animate-enter">
				<div style="animation-delay:180ms">
					<div class="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-ink"><Droplets size={16} /></div>
					<p class="text-[11px] text-muted">Protein</p>
					<p class="text-sm font-semibold text-ink tabular-nums">{protein}g</p>
				</div>
			</Card>
		</div>

		<Card className="space-y-3 animate-enter">
			<div style="animation-delay: 210ms">
				<div class="mb-3 flex items-center justify-between">
					<p class="text-sm font-medium text-ink">Protein</p>
					<p class="text-sm font-semibold text-ink tabular-nums">{protein} / {plan.protein} g</p>
				</div>
				<ProgressBar value={protein} max={plan.protein} tone={protein >= plan.protein ? 'success' : 'primary'} />
				<p class="mt-3 text-xs text-muted">Nanti tambah telur ya, biar kuat.</p>
			</div>
		</Card>

		<Card tint className="space-y-1.5 animate-enter border-primary/25">
			<div style="animation-delay: 240ms">
				<div class="flex items-center justify-between gap-2">
					<p class="text-xs font-semibold tracking-wide text-ink/70 uppercase">Pesan dari Desta</p>
					{#if pesanSayang.baru}
						<span class="rounded-chip bg-primary px-2 py-0.5 text-[10px] font-semibold text-ink">
							Baru
						</span>
					{/if}
				</div>
				<p class="mt-1.5 text-ink">"{pesanSayang.teks}"</p>
				{#if pesanSayang.belumDibaca > 1}
					<p class="mt-1 text-[11px] text-muted">+{pesanSayang.belumDibaca - 1} pesan lain</p>
				{/if}
			</div>
		</Card>

		<div class="animate-enter" style="animation-delay: 280ms">
			<Button full href="/makan"><Plus size={20} /> Catat Makan</Button>
		</div>

		<p class="px-2 text-center text-sm text-muted animate-fade" style="animation-delay: 320ms">Kamu hebat hari ini.</p>
	{/if}
</div>

