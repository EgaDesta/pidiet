<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Camera, Flame, Plus, Ruler, Scale, Trash2, TrendingDown, X } from '@lucide/svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import Input from '#lib/components/Input.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import WeightChart from '#lib/components/WeightChart.svelte';
	import {
		ambilBbLog,
		ambilFotoLog,
		ambilProfil,
		ambilSemuaMeal,
		ambilUkurLog,
		hapusBb,
		hapusFoto,
		simpanBb,
		simpanFoto,
		simpanUkur
	} from '../../lib/db/repo';
	import type { BbLog, FotoLog, Profil, UkurLog } from '../../lib/db/schema';
	import { hitungBmi, kategoriBmi } from '../../lib/engine/bmi';
	import { round } from '../../lib/engine/number';
	import { hitungStreak, seriBerat } from '../../lib/domain/progress';
	import { todayKey, formatTanggalPendek } from '../../lib/utils/date';
	import { buatId } from '../../lib/utils/id';
	import { kompresGambar } from '../../lib/utils/image';
	import { showToast } from '../../lib/stores/toast';
	import { kirimAlert, kirimAlertFoto } from '../../lib/services/alert';


	let profil = $state<Profil | undefined>(undefined);
	let loading = $state(true);

	let bbLogs = $state<BbLog[]>([]);
	let ukurLogs = $state<UkurLog[]>([]);
	let fotos = $state<FotoLog[]>([]);
	let mealDates = $state<string[]>([]);

	let beratSheet = $state(false);
	let ukurSheet = $state(false);
	let bbTanggal = $state(todayKey());
	let bbInput = $state('');
	let ukurTanggal = $state(todayKey());
	let uPinggang = $state('');
	let uPinggul = $state('');
	let uLengan = $state('');
	let uPaha = $state('');
	let fileInput: HTMLInputElement | undefined = $state();
	let fotoUrls = $state<{ id: string; tanggal: string; url: string }[]>([]);

	onMount(async () => {
		try {
			profil = await ambilProfil();
			await muatSemua();
		} catch {
			showToast('Gagal memuat data progres.');
		} finally {
			loading = false;
		}
	});

	onDestroy(() => {
		for (const foto of fotoUrls) URL.revokeObjectURL(foto.url);
	});

	let beratTerbaru = $derived.by(() => {
		if (bbLogs.length === 0) return profil?.bbAwal ?? 0;
		let terbaru = bbLogs[0];
		for (const log of bbLogs) {
			if (log.tanggal > terbaru.tanggal) terbaru = log;
		}
		return terbaru.bb;
	});

	let bmi = $derived(profil ? hitungBmi(beratTerbaru, profil.tb) : 0);
	let bmiKategori = $derived(kategoriBmi(bmi));
	let bmiTarget = $derived(profil ? hitungBmi(profil.bbTarget, profil.tb) : 0);
	let selisih = $derived(profil ? round(beratTerbaru - profil.bbAwal, 1) : 0);
	let sisaTarget = $derived(profil ? round(beratTerbaru - profil.bbTarget, 1) : 0);

	let series = $derived(seriBerat(bbLogs, 14));
	let streak = $derived(hitungStreak(mealDates, todayKey()));

	let bbTerbaru = $derived(
		[...bbLogs].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 5)
	);
	let ukurTerbaru = $derived([...ukurLogs].sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0]);

	let validBerat = $derived(
		bbTanggal.length === 10 && (Number(bbInput) || 0) >= 20 && (Number(bbInput) || 0) <= 400
	);
	let validUkur = $derived(
		ukurTanggal.length === 10 &&
			[uPinggang, uPinggul, uLengan, uPaha].some((v) => (Number(v) || 0) > 0)
	);

	async function muatSemua() {
		const [bb, ukur, foto, meals] = await Promise.all([
			ambilBbLog(),
			ambilUkurLog(),
			ambilFotoLog(),
			ambilSemuaMeal()
		]);
		bbLogs = bb;
		ukurLogs = ukur;
		fotos = foto;
		mealDates = meals.map((m) => m.tanggal);
		segarkanFotoUrls();
	}

	function segarkanFotoUrls() {
		for (const foto of fotoUrls) URL.revokeObjectURL(foto.url);
		fotoUrls = [...fotos]
			.sort((a, b) => b.tanggal.localeCompare(a.tanggal))
			.map((foto) => ({
				id: foto.id,
				tanggal: foto.tanggal,
				url: URL.createObjectURL(foto.blob)
			}));
	}

	function bukaBerat() {
		bbInput = String(beratTerbaru);
		bbTanggal = todayKey();
		beratSheet = true;
	}

	async function simpanBerat() {
		if (!validBerat) return;
		const log: BbLog = {
			id: bbTanggal,
			tanggal: bbTanggal,
			bb: Number(bbInput),
			synced: false,
			updatedAt: new Date().toISOString()
		};
		await simpanBb(log);
		await muatSemua();
		beratSheet = false;
		showToast('Berat badan tersimpan', 'success');
		const delta = profil ? (log.bb - profil.bbAwal).toFixed(1) : null;
		void kirimAlert('weight', `Update berat (${log.tanggal})\nBerat: ${log.bb} kg${delta ? ` (selisih dari awal: ${delta} kg)` : ''}${profil ? `\nTarget: ${profil.bbTarget} kg` : ''}`);
	}

	async function hapusBerat(id: string) {
		await hapusBb(id);
		await muatSemua();
		showToast('Catatan berat dihapus');
	}

	function bukaUkur() {
		ukurTanggal = ukurTerbaru?.tanggal ?? todayKey();
		uPinggang = ukurTerbaru?.pinggang ? String(ukurTerbaru.pinggang) : '';
		uPinggul = ukurTerbaru?.pinggul ? String(ukurTerbaru.pinggul) : '';
		uLengan = ukurTerbaru?.lengan ? String(ukurTerbaru.lengan) : '';
		uPaha = ukurTerbaru?.paha ? String(ukurTerbaru.paha) : '';
		ukurSheet = true;
	}

	function angkaAtauKosong(nilai: string): number | undefined {
		const n = Number(nilai);
		return n > 0 ? n : undefined;
	}

	async function simpanUkuran() {
		if (!validUkur) return;
		const log: UkurLog = {
			id: ukurTanggal,
			tanggal: ukurTanggal,
			pinggang: angkaAtauKosong(uPinggang),
			pinggul: angkaAtauKosong(uPinggul),
			lengan: angkaAtauKosong(uLengan),
			paha: angkaAtauKosong(uPaha),
			synced: false,
			updatedAt: new Date().toISOString()
		};
		await simpanUkur(log);
		await muatSemua();
		ukurSheet = false;
		showToast('Ukuran tubuh tersimpan', 'success');
		const parts = [log.pinggang && `pinggang ${log.pinggang}cm`, log.pinggul && `pinggul ${log.pinggul}cm`, log.lengan && `lengan ${log.lengan}cm`, log.paha && `paha ${log.paha}cm`].filter(Boolean).join(', ');
		void kirimAlert('weight', `Update ukuran tubuh (${log.tanggal})\n${parts}`);
	}

	async function unggahFotoProgres(blob: Blob, id: string, tanggal: string): Promise<string | undefined> {
		try {
			const fd = new FormData();
			fd.set('foto', blob, `${id}.jpg`);
			fd.set('id', id);
			fd.set('tanggal', tanggal);
			const r = await fetch('/api/foto', { method: 'POST', body: fd });
			const d = await r.json().catch(() => null);
			return r.ok && d?.ok ? (d.path as string) : undefined;
		} catch {
			return undefined;
		}
	}

	async function pilihFoto(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		try {
			const blob = await kompresGambar(file);
			const id = buatId('foto');
			const tanggal = todayKey();
			const storagePath = await unggahFotoProgres(blob, id, tanggal);
			await simpanFoto({
				id,
				tanggal,
				blob,
				synced: false,
				storagePath,
				updatedAt: new Date().toISOString()
			});
			await muatSemua();
			showToast('Foto progres tersimpan', 'success');
			void kirimAlertFoto('photo', `Update foto progres (${tanggal})`, blob, 'progres.jpg');
		} catch {
			showToast('Gagal menyimpan foto.');
		}
	}

	async function hapusFotoItem(id: string) {
		await hapusFoto(id);
		await muatSemua();
		showToast('Foto dihapus');
	}
</script>

<svelte:head>
	<title>Progres - PIDIet</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat progres...</p>
	{:else if !profil}
		<header>
			<p class="text-sm text-muted">Perjalananmu</p>
			<h1 class="font-heading text-2xl font-semibold">Progres</h1>
		</header>
		<EmptyState
			emoji="🌱"
			title="Isi profil dulu yuk"
			description="Setelah profil terisi, berat, ukuran tubuh, dan foto progres bisa dicatat di sini."
		>
			<Button href="/onboarding">Isi profil</Button>
		</EmptyState>
	{:else}
		<header>
			<p class="text-sm text-muted">Perjalananmu</p>
			<h1 class="font-heading text-2xl font-semibold">Progres</h1>
		</header>

		<Card className="flex items-center gap-4">
			<span
				class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
			>
				<Scale size={26} />
			</span>
			<div class="flex-1">
				<p class="text-sm text-muted">Berat terakhir</p>
				<p class="font-heading text-3xl font-bold text-ink tabular-nums">
					{beratTerbaru}<span class="ml-1 text-base font-medium text-muted">kg</span>
				</p>
				<p class="text-xs text-muted">
					{selisih < 0
						? `Turun ${Math.abs(selisih)} kg`
						: selisih > 0
							? `Naik ${selisih} kg`
							: 'Sama dengan awal'}
					dari awal · target {profil.bbTarget} kg
				</p>
			</div>
			<Button variant="soft" onclick={bukaBerat}><Plus size={16} /> Catat</Button>
		</Card>

		{#if sisaTarget > 0}
			<p class="-mt-2 px-2 text-xs text-muted">{sisaTarget} kg lagi menuju targetmu 💛</p>
		{:else if sisaTarget < 0}
			<p class="-mt-2 px-2 text-xs text-muted">
				{Math.abs(sisaTarget)} kg di bawah target. Jaga tetap seimbang ya.
			</p>
		{:else}
			<p class="-mt-2 px-2 text-xs text-success">Target berat tercapai! Bangga sama kamu 💛</p>
		{/if}

		<div class="grid grid-cols-2 gap-3">
			<Card className="space-y-1">
				<p class="text-xs text-muted">BMI sekarang</p>
				<p class="font-heading text-2xl font-bold text-ink">{bmi}</p>
				<p class="text-xs font-medium text-primary-strong">{bmiKategori.label}</p>
				<p class="text-[11px] text-muted">Target BMI {bmiTarget}</p>
			</Card>
			<Card className="space-y-1">
				<p class="flex items-center gap-1 text-xs text-muted"><Flame size={14} /> Streak</p>
				<p class="font-heading text-2xl font-bold text-ink">
					{streak.current}<span class="ml-1 text-sm font-medium text-muted">hari</span>
				</p>
				<p class="text-[11px] text-muted">Rekor {streak.best} hari</p>
			</Card>
		</div>

		<Card className="space-y-3">
			<div class="flex items-center justify-between">
				<p class="font-semibold text-ink">Tren berat</p>
				<TrendingDown size={18} className="text-primary-strong" />
			</div>
			{#if series.length > 0}
				<WeightChart {series} target={profil.bbTarget} />
			{:else}
				<p class="py-8 text-center text-sm text-muted">
					Catat berat badanmu untuk melihat grafik perjalanan.
				</p>
			{/if}
		</Card>

		<Card className="space-y-3">
			<div class="flex items-center justify-between">
				<p class="flex items-center gap-2 font-semibold text-ink">
					<Ruler size={18} /> Ukuran tubuh
				</p>
				<Button variant="soft" onclick={bukaUkur}>Ubah</Button>
			</div>
			{#if ukurTerbaru}
				{@const ukuran = [
					{ label: 'Pinggang', nilai: ukurTerbaru.pinggang },
					{ label: 'Pinggul', nilai: ukurTerbaru.pinggul },
					{ label: 'Lengan', nilai: ukurTerbaru.lengan },
					{ label: 'Paha', nilai: ukurTerbaru.paha }
				]}
				<div class="grid grid-cols-4 gap-2 text-center">
					{#each ukuran as u (u.label)}
						<div>
							<p class="text-[11px] text-muted">{u.label}</p>
							<p class="text-sm font-semibold tabular-nums">{u.nilai ?? '-'}</p>
						</div>
					{/each}
				</div>
				<p class="text-xs text-muted">Terakhir diukur {formatTanggalPendek(ukurTerbaru.tanggal)}</p>
			{:else}
				<p class="text-sm text-muted">Belum ada catatan ukuran tubuh.</p>
			{/if}
		</Card>

		<Card className="space-y-3">
			<div class="flex items-center justify-between">
				<p class="flex items-center gap-2 font-semibold text-ink">
					<Camera size={18} /> Foto progres
				</p>
				<Button variant="soft" onclick={() => fileInput?.click()}><Plus size={16} /> Foto</Button>
			</div>
			<input
				bind:this={fileInput}
				type="file"
				accept="image/*"
				class="hidden"
				onchange={pilihFoto}
			/>
			{#if fotoUrls.length > 0}
				<div class="grid grid-cols-3 gap-2">
					{#each fotoUrls as foto (foto.id)}
						<div class="relative aspect-square overflow-hidden rounded-btn bg-primary-soft">
							<img
								src={foto.url}
								alt={`Foto progres ${foto.tanggal}`}
								class="h-full w-full object-cover"
								loading="lazy"
							/>
							<button
								type="button"
								onclick={() => hapusFotoItem(foto.id)}
								class="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-ink/50 text-white"
								aria-label="Hapus foto"
							>
								<X size={14} />
							</button>
						</div>
					{/each}
				</div>
				<p class="text-[11px] text-muted">Foto disimpan.</p>
			{:else}
				<p class="text-sm text-muted">Belum ada foto. Tambahkan untuk melihat perubahanmu.</p>
			{/if}
		</Card>

		<Card className="space-y-2">
			<div class="flex items-center justify-between">
				<p class="font-semibold text-ink">Riwayat berat</p>
				<Button variant="soft" onclick={bukaBerat}>Catat</Button>
			</div>
			{#if bbTerbaru.length > 0}
				<ul class="divide-y divide-line">
					{#each bbTerbaru as log (log.id)}
						<li class="flex items-center justify-between gap-2 py-2 text-sm">
							<span class="text-muted">{formatTanggalPendek(log.tanggal)}</span>
							<span class="flex-1 text-right font-semibold tabular-nums">{log.bb} kg</span>
							<button
								type="button"
								onclick={() => hapusBerat(log.id)}
								class="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
								aria-label={`Hapus berat ${log.tanggal}`}
							>
								<Trash2 size={15} />
							</button>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="text-xs text-muted">Belum ada catatan berat.</p>
			{/if}
		</Card>
	{/if}
</div>

{#if beratSheet}
	<div class="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm">
		<div
			class="w-full max-w-md rounded-t-3xl bg-surface shadow-lift"
			role="dialog"
			aria-modal="true"
			aria-label="Catat berat badan"
		>
			<div class="flex items-center justify-between border-b border-line px-5 py-4">
				<h2 class="font-heading text-lg font-semibold">Catat berat badan</h2>
				<button
					type="button"
					onclick={() => (beratSheet = false)}
					class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
					aria-label="Tutup"
				>
					<X size={18} />
				</button>
			</div>
			<div class="space-y-3 px-5 pt-4 pb-8">
				<Input label="Tanggal" type="date" bind:value={bbTanggal} />
				<Input label="Berat badan" bind:value={bbInput} suffix="kg" inputmode="decimal" />
				<Button full disabled={!validBerat} onclick={simpanBerat}>Simpan</Button>
			</div>
		</div>
	</div>
{/if}

{#if ukurSheet}
	<div class="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm">
		<div
			class="w-full max-w-md rounded-t-3xl bg-surface shadow-lift"
			role="dialog"
			aria-modal="true"
			aria-label="Catat ukuran tubuh"
		>
			<div class="flex items-center justify-between border-b border-line px-5 py-4">
				<h2 class="font-heading text-lg font-semibold">Ukuran tubuh</h2>
				<button
					type="button"
					onclick={() => (ukurSheet = false)}
					class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
					aria-label="Tutup"
				>
					<X size={18} />
				</button>
			</div>
			<div class="max-h-[75vh] space-y-3 overflow-y-auto px-5 pt-4 pb-8">
				<Input label="Tanggal" type="date" bind:value={ukurTanggal} />
				<div class="grid grid-cols-2 gap-3">
					<Input label="Pinggang" bind:value={uPinggang} suffix="cm" inputmode="decimal" />
					<Input label="Pinggul" bind:value={uPinggul} suffix="cm" inputmode="decimal" />
					<Input label="Lengan" bind:value={uLengan} suffix="cm" inputmode="decimal" />
					<Input label="Paha" bind:value={uPaha} suffix="cm" inputmode="decimal" />
				</div>
				<Button full disabled={!validUkur} onclick={simpanUkuran}>Simpan</Button>
			</div>
		</div>
	</div>
{/if}


