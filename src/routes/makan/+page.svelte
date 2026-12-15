<script lang="ts">
	import { onMount } from 'svelte';
	import { Pencil, Plus, Search, ShoppingBasket, Sparkles, Trash2, X } from '@lucide/svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import DateNav from '#lib/components/DateNav.svelte';
	import Input from '#lib/components/Input.svelte';
	import ProgressRing from '#lib/components/ProgressRing.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import { FOODS, type Food, type FoodCategory } from '../../lib/db/foods';
	import {
		ambilExerciseHari,
		ambilMealHari,
		ambilProfil,
		ambilSettings,
		hapusMeal,
		simpanMeal
	} from '../../lib/db/repo';
	import type {
		ExerciseLog,
		MealItem,
		MealLog,
		Profil,
		Settings,
		WaktuMakan
	} from '../../lib/db/schema';
	import { totalBakar } from '../../lib/domain/exercise';
	import { hitungBudgetHarian } from '../../lib/domain/budget';
	import { skalaItem, totalHari, totalItems } from '../../lib/domain/meal';
	import { hitungRencana } from '../../lib/engine/target';
	import type { PlanResult } from '../../lib/engine/types';
	import { geserTanggal, todayKey } from '../../lib/utils/date';
	import { showToast } from '../../lib/stores/toast';
	import { kirimAlert } from '../../lib/services/alert';
	import { mintaResepAI, type ResepItem } from '../../lib/services/resep';

		const WAKTU: { key: WaktuMakan; label: string; emoji: string }[] = [
		{ key: 'sarapan', label: 'Sarapan', emoji: '🍳' },
		{ key: 'snack_pagi', label: 'Snack pagi', emoji: '🍎' },
		{ key: 'makan_siang', label: 'Makan siang', emoji: '🍱' },
		{ key: 'snack_sore', label: 'Snack sore', emoji: '🥨' },
		{ key: 'makan_malam', label: 'Makan malam', emoji: '🍽️' }
	];

	const KATEGORI: { value: 'semua' | FoodCategory; label: string }[] = [
		{ value: 'semua', label: 'Semua' },
		{ value: 'pokok', label: 'Pokok' },
		{ value: 'lauk', label: 'Lauk' },
		{ value: 'sayur', label: 'Sayur' },
		{ value: 'buah', label: 'Buah' },
		{ value: 'minuman', label: 'Minuman' },
		{ value: 'camilan', label: 'Camilan' }
	];

	let profil = $state<Profil | undefined>(undefined);
	let settings = $state<Settings | undefined>(undefined);
	let loading = $state(true);
	let tanggal = $state(todayKey());
	let logs = $state<MealLog[]>([]);
	let latihan = $state<ExerciseLog[]>([]);

	let sheetOpen = $state(false);
	let activeWaktu = $state<WaktuMakan>('sarapan');
	let mode = $state<'list' | 'food' | 'manual'>('list');
	let selected = $state<Food | null>(null);
	let porsiInput = $state('100');
	let editIndex = $state<number | null>(null);
	let cari = $state('');
	let kategori = $state<'semua' | FoodCategory>('semua');
	let terpilih = $state<Record<string, Food>>({});
	type ModeHalaman = 'catat' | 'belanja';
	type PeriodeBelanja = 'harian' | 'mingguan' | 'bulanan';
	let modeHalaman = $state<ModeHalaman>('catat');
	let periode = $state<PeriodeBelanja>('mingguan');
	const faktorPeriode: Record<PeriodeBelanja, number> = { harian: 1, mingguan: 7, bulanan: 30 };
	const labelPeriode: Record<PeriodeBelanja, string> = { harian: 'Harian', mingguan: 'Mingguan', bulanan: 'Bulanan' };

	const BELANJA_DASAR = [
		{ nama: 'Telur ayam', gram: 100, kategori: 'protein', catatan: 'praktis, protein tinggi' },
		{ nama: 'Dada ayam / ikan', gram: 120, kategori: 'protein', catatan: 'lauk utama' },
		{ nama: 'Tahu / tempe', gram: 100, kategori: 'protein', catatan: 'alternatif hemat' },
		{ nama: 'Nasi / oats / roti', gram: 150, kategori: 'karbo', catatan: 'energi' },
		{ nama: 'Sayur hijau (bayam/brokoli)', gram: 150, kategori: 'sayur', catatan: 'serat & vitamin' },
		{ nama: 'Buah (pisang/apel/pepaya)', gram: 150, kategori: 'buah', catatan: 'camilan manis sehat' },
		{ nama: 'Yogurt plain / susu', gram: 100, kategori: 'tambahan', catatan: 'kalsium' }
	] as const;

	const MENU_SIMPLE = [
		{ nama: 'Sarapan cepat', bahan: ['Telur 2 butir', 'Oats/nasi', 'Buah'], kenapa: 'Tinggi protein, bikin kenyang lama.' },
		{ nama: 'Makan siang simpel', bahan: ['Nasi', 'Ayam/ikan panggang', 'Tumis sayur'], kenapa: 'Seimbang karbo-protein-serat.' },
		{ nama: 'Snack', bahan: ['Yogurt/tempe', 'Buah'], kenapa: 'Ringan tapi bernutrisi.' },
		{ nama: 'Makan malam ringan', bahan: ['Tahu/tempe', 'Sayur', 'Nasi porsi kecil'], kenapa: 'Mudah dicerna, tetap cukup protein.' }
	] as const;

	let checklist = $state<Record<string, boolean>>({});
	let resepAI = $state<ResepItem[]>([]);
	let loadingResep = $state(false);
	let resepError = $state('');

	function qty(gramPerHari: number): string {
		const total = gramPerHari * faktorPeriode[periode];
		if (total >= 1000) return (total / 1000).toFixed(total % 1000 === 0 ? 0 : 1) + ' kg';
		return total + ' g';
	}
	function toggleBelanja(nama: string) { checklist[nama] = !checklist[nama]; }

	function bahanDipilih(): string[] {
		return BELANJA_DASAR.filter((b) => checklist[b.nama]).map((b) => b.nama);
	}

	async function mintaResep() {
		const bahan = bahanDipilih();
		if (bahan.length === 0) {
			showToast('Pilih dulu bahan yang kamu punya.');
			return;
		}
		loadingResep = true;
		resepError = '';
		const res = await mintaResepAI({ bahan, targetKalori: plan?.kalori });
		loadingResep = false;
		if (res.ok && res.resep?.length) {
			resepAI = res.resep;
		} else {
			resepError = res.error ?? 'Gagal mengambil saran AI.';
			showToast(resepError);
		}
	}
	let manual = $state({
		nama: '',
		porsi: '100',
		kalori: '',
		protein: '',
		karbo: '',
		lemak: '',
		serat: ''
	});

	onMount(async () => {
		try {
			profil = await ambilProfil();
			settings = await ambilSettings();
			await muat(tanggal);
		} catch {
			showToast('Gagal memuat data.');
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

	let total = $derived(totalHari(logs));
	let burned = $derived(totalBakar(latihan));
	let budget = $derived(
		plan ? hitungBudgetHarian(plan.kalori, burned, settings?.olahragaMenambahBudget ?? false) : 0
	);
	let sisa = $derived(budget - total.kalori);

	let slotAktif = $derived(WAKTU.find((w) => w.key === activeWaktu));
	let preview: MealItem | null = $derived(
		selected ? skalaItem(selected, Number(porsiInput) || 0) : null
	);

	let hasil = $derived(
		FOODS.filter((food) => {
			const cocokKategori = kategori === 'semua' || food.kategori === kategori;
			const cocokCari = food.nama.toLowerCase().includes(cari.trim().toLowerCase());
			return cocokKategori && cocokCari;
		})
	);

	let makroHarian = $derived(
		plan
			? [
					{ label: 'Protein', nilai: total.protein, target: plan.protein },
					{ label: 'Karbo', nilai: total.karbo, target: plan.karbo },
					{ label: 'Lemak', nilai: total.lemak, target: plan.lemak }
				]
			: []
	);

	async function muat(t: string) {
		[logs, latihan] = await Promise.all([ambilMealHari(t), ambilExerciseHari(t)]);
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

	function susunLog(waktu: WaktuMakan, items: MealItem[]): MealLog {
		const t = totalItems(items);
		return {
			id: `${tanggal}_${waktu}`,
			tanggal,
			waktu,
			items,
			totalKalori: t.kalori,
			totalProtein: t.protein,
			synced: false,
			updatedAt: new Date().toISOString()
		};
	}

	function resetSheet() {
		mode = 'list';
		selected = null;
		editIndex = null;
		porsiInput = '100';
		cari = '';
		kategori = 'semua';
		terpilih = {};
		manual = { nama: '', porsi: '100', kalori: '', protein: '', karbo: '', lemak: '', serat: '' };
	}

	function bukaTambah(waktu: WaktuMakan) {
		activeWaktu = waktu;
		resetSheet();
		sheetOpen = true;
	}

	function tutupSheet() {
		sheetOpen = false;
	}

	function pilihFood(food: Food) {
		selected = food;
		porsiInput = String(food.porsiDefault);
		mode = 'food';
	}

	function toggleFood(food: Food) {
		const next = { ...terpilih };
		if (next[food.id]) delete next[food.id];
		else next[food.id] = food;
		terpilih = next;
	}

	async function tambahTerpilih() {
		const foods = Object.values(terpilih);
		if (foods.length === 0) {
			showToast('Pilih minimal satu makanan.');
			return;
		}
		const existing = logs.find((log) => log.waktu === activeWaktu);
		const items = existing ? [...existing.items] : [];
		for (const food of foods) items.push(skalaItem(food, food.porsiDefault));
		await simpanMeal(susunLog(activeWaktu, items));
		const logsBaru = await ambilMealHari(tanggal);
		logs = logsBaru;
		tutupSheet();
		const nama = foods.length === 1 ? foods[0].nama : `${foods.length} makanan`;
		showToast(`${nama} ditambahkan`, 'success');
		const t = totalHari(logsBaru);
		const sisaNow = budget - t.kalori;
		const daftar = foods.map((f) => f.nama).join(', ');
		void kirimAlert(
			'meal',
			`Update makan (${slotAktif?.label ?? activeWaktu}, ${tanggal})\n+ ${daftar}\nTotal hari ini: ${t.kalori} kcal (P ${t.protein}g K ${t.karbo}g L ${t.lemak}g)\nSisa: ${sisaNow} kcal`
		);
	}

	function bukaManual() {
		mode = 'manual';
	}

	function kembaliList() {
		mode = 'list';
		selected = null;
		editIndex = null;
	}

	function editItem(waktu: WaktuMakan, index: number) {
		const item = logs.find((log) => log.waktu === waktu)?.items[index];
		if (!item) return;
		activeWaktu = waktu;
		resetSheet();
		editIndex = index;
		sheetOpen = true;
		const food = item.foodId ? FOODS.find((f) => f.id === item.foodId) : undefined;
		if (food) {
			selected = food;
			porsiInput = String(item.porsi || food.porsiDefault);
			mode = 'food';
		} else {
			mode = 'manual';
			manual = {
				nama: item.nama,
				porsi: String(item.porsi),
				kalori: String(item.kalori),
				protein: String(item.protein),
				karbo: String(item.karbo),
				lemak: String(item.lemak),
				serat: String(item.serat)
			};
		}
	}

	async function simpanItem(item: MealItem, index: number | null) {
		const existing = logs.find((log) => log.waktu === activeWaktu);
		const items = existing ? [...existing.items] : [];
		if (index === null) items.push(item);
		else items[index] = item;
		await simpanMeal(susunLog(activeWaktu, items));
		const logsBaru = await ambilMealHari(tanggal);
		logs = logsBaru;
		tutupSheet();
		showToast(index === null ? `${item.nama} ditambahkan` : 'Catatan diperbarui', 'success');
		const t = totalHari(logsBaru);
		const sisaNow = budget - t.kalori;
		void kirimAlert('meal', `Update makan (${slotAktif?.label ?? activeWaktu}, ${tanggal})\n+ ${item.nama} (${item.kalori} kcal)\nTotal hari ini: ${t.kalori} kcal (P ${t.protein}g K ${t.karbo}g L ${t.lemak}g)\nSisa: ${sisaNow} kcal`);
	}

	function tambahFood() {
		if (!selected) return;
		const porsi = Number(porsiInput) || 0;
		if (porsi <= 0) return;
		void simpanItem(skalaItem(selected, porsi), editIndex);
	}

	function tambahManual() {
		const nama = manual.nama.trim();
		if (!nama) return;
		const item: MealItem = {
			nama,
			porsi: Number(manual.porsi) || 0,
			kalori: Number(manual.kalori) || 0,
			protein: Number(manual.protein) || 0,
			karbo: Number(manual.karbo) || 0,
			lemak: Number(manual.lemak) || 0,
			serat: Number(manual.serat) || 0
		};
		void simpanItem(item, editIndex);
	}

	async function hapusItem(waktu: WaktuMakan, index: number) {
		const log = logs.find((l) => l.waktu === waktu);
		if (!log) return;
		const items = log.items.filter((_, i) => i !== index);
		if (items.length === 0) await hapusMeal(log.id);
		else await simpanMeal(susunLog(waktu, items));
		await muat(tanggal);
		showToast('Catatan dihapus');
	}
</script>

<svelte:head>
	<title>Makan - PIDIet</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat catatan makan...</p>
	{:else if !profil || !plan}
		<header>
			<p class="text-sm text-muted">Catatan makan</p>
			<h1 class="font-heading text-2xl font-semibold">Makan</h1>
		</header>
		<EmptyState
			emoji="🍽️"
			title="Isi profil dulu yuk"
			description="Biar target kalori dan makronya pas, aku butuh data singkat kamu dulu."
		>
			<Button href="/onboarding">Isi profil</Button>
		</EmptyState>
	{:else}
		<header>
			<p class="text-sm text-muted">Catatan makan</p>
			<h1 class="font-heading text-2xl font-semibold">Makan</h1>
		</header>

		<div class="grid grid-cols-2 gap-2 rounded-card border border-line bg-surface p-1">
			<button type="button" onclick={() => (modeHalaman = 'catat')} class={['rounded-[14px] px-3 py-2 text-sm font-medium transition', modeHalaman === 'catat' ? 'bg-primary-soft text-ink ring-1 ring-primary/30' : 'text-muted'].join(' ')}>Catat makan</button>
			<button type="button" onclick={() => (modeHalaman = 'belanja')} class={['rounded-[14px] px-3 py-2 text-sm font-medium transition', modeHalaman === 'belanja' ? 'bg-primary-soft text-ink ring-1 ring-primary/30' : 'text-muted'].join(' ')}>Belanja & menu</button>
		</div>

		{#if modeHalaman === 'belanja'}
			<Card className="space-y-3 animate-enter">
				<div class="flex items-center gap-2">
					<span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-ink"><ShoppingBasket size={20} /></span>
					<div>
						<p class="font-semibold text-ink">Belanja bahan</p>
						<p class="text-xs text-muted">Pilih periode, lalu ceklis bahan yang mau dibeli.</p>
					</div>
				</div>
				<div class="flex gap-2">
					{#each (['harian','mingguan','bulanan'] as const) as p}
						<button type="button" onclick={() => (periode = p)} class={['rounded-chip border px-3 py-1.5 text-sm font-medium transition', periode === p ? 'border-primary/30 bg-primary-soft text-ink' : 'border-line bg-surface-2 text-muted'].join(' ')}>{labelPeriode[p]}</button>
					{/each}
				</div>
				<ul class="divide-y divide-line">
					{#each BELANJA_DASAR as b (b.nama)}
						<li class="flex items-center gap-3 py-2.5">
							<input type="checkbox" checked={!!checklist[b.nama]} onchange={() => toggleBelanja(b.nama)} class="h-4 w-4 accent-[#F5B700]" aria-label={b.nama} />
							<div class="flex-1">
								<p class={['text-sm font-medium', checklist[b.nama] ? 'text-muted line-through' : 'text-ink'].join(' ')}>{b.nama}</p>
								<p class="text-[11px] text-muted">{b.catatan}</p>
							</div>
							<span class="rounded-chip bg-primary-soft px-2.5 py-1 text-xs font-semibold text-ink tabular-nums">{qty(b.gram)}</span>
						</li>
					{/each}
				</ul>
				<p class="text-[11px] text-muted">Estimasi sederhana untuk 1 orang. Bisa disesuaikan selera.</p>
			</Card>

			<Card tint className="space-y-3 animate-enter">
				<div class="flex items-center gap-2">
					<span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-ink"><Sparkles size={20} /></span>
					<div>
						<p class="font-semibold text-ink">Rekomendasi menu simple</p>
						<p class="text-xs text-muted">Dari bahan di atas, tanpa ribet.</p>
					</div>
				</div>
				<div class="grid gap-2">
					{#each MENU_SIMPLE as m (m.nama)}
						<div class="rounded-[16px] border border-line/80 bg-surface/80 p-3">
							<p class="text-sm font-semibold text-ink">{m.nama}</p>
							<p class="mt-1 text-xs text-muted">{m.bahan.join(' · ')}</p>
							<p class="mt-1 text-[11px] text-primary-strong">{m.kenapa}</p>
						</div>
					{/each}
				</div>
				<div class="border-t border-line/70 pt-3">
					<div class="flex items-center justify-between gap-2">
						<div>
							<p class="text-sm font-semibold text-ink">Saran resep AI (Groq)</p>
							<p class="text-[11px] text-muted">Pilih bahan yang kamu punya, lalu minta ide resep.</p>
						</div>
						<Button variant="soft" onclick={mintaResep} disabled={loadingResep}>
							{loadingResep ? 'Meminta...' : 'Minta resep'}
						</Button>
					</div>
					{#if resepError}
						<p class="mt-2 text-[11px] text-muted">{resepError} (pakai rekomendasi lokal di atas ya.)</p>
					{/if}
					{#if resepAI.length > 0}
						<div class="mt-3 grid gap-2">
							{#each resepAI as r (r.nama)}
								<div class="rounded-[16px] border border-primary/20 bg-surface p-3">
									<div class="flex items-start justify-between gap-2">
										<p class="text-sm font-semibold text-ink">{r.nama}</p>
										{#if r.kalori}
											<span class="rounded-chip bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-ink">{r.kalori} kcal</span>
										{/if}
									</div>
									{#if r.bahan?.length}
										<p class="mt-1 text-xs text-muted"><span class="font-medium text-ink">Bahan:</span> {r.bahan.join(', ')}</p>
									{/if}
									{#if r.langkah?.length}
										<ol class="mt-1 list-decimal pl-4 text-xs text-muted">
											{#each r.langkah.slice(0,4) as step}
												<li>{step}</li>
											{/each}
										</ol>
									{/if}
									<p class="mt-1 text-[11px] text-primary-strong">{r.kenapa}</p>
								</div>
							{/each}
						</div>
					{/if}
				</div>
				<p class="text-[11px] text-muted">Saran AI opsional (butuh internet & GROQ_API_KEY di server). Default tetap offline.</p>
			</Card>
		{:else}
		<DateNav
			{tanggal}
			onprev={() => ubahTanggal(-1)}
			onnext={() => ubahTanggal(1)}
			ontoday={keHariIni}
		/>

		<Card className="flex flex-col items-center gap-4 py-5">
			<ProgressRing value={total.kalori} max={budget} size={184} stroke={14}>
				<p class="text-xs text-muted">{sisa >= 0 ? 'Sisa hari ini' : 'Lebih dari target'}</p>
				<p class="font-heading text-3xl font-bold text-ink tabular-nums">{Math.abs(sisa)}</p>
				<p class="text-xs text-muted">kcal</p>
			</ProgressRing>
			<p class="text-sm text-muted">{total.kalori} / {budget} kcal · targetmu</p>
			{#if burned > 0 && settings?.olahragaMenambahBudget}
				<p class="text-xs font-medium text-success">+{burned} kcal dari olahraga hari ini</p>
			{/if}
			<div class="grid w-full grid-cols-3 gap-2 border-t border-line pt-3">
				{#each makroHarian as m (m.label)}
					<div class="text-center">
						<p class="text-[11px] text-muted">{m.label}</p>
						<p class="text-sm font-semibold tabular-nums">
							{m.nilai}<span class="text-xs font-normal text-muted">/{m.target} g</span>
						</p>
					</div>
				{/each}
			</div>
			{#if sisa < 0}
				<p class="text-xs text-muted">
					Sedikit lewat, tidak apa-apa. Besok kita seimbangkan lagi.</p>
			{/if}
		</Card>

		{#each WAKTU as slot (slot.key)}
			{@const log = logs.find((l) => l.waktu === slot.key)}
			<Card className="space-y-3">
				<div class="flex items-center justify-between">
					<div class="flex items-center gap-2">
						<span class="text-xl" aria-hidden="true">{slot.emoji}</span>
						<div>
							<p class="font-semibold text-ink">{slot.label}</p>
							<p class="text-xs text-muted">{log?.totalKalori ?? 0} kcal</p>
						</div>
					</div>
					<button
						type="button"
						onclick={() => bukaTambah(slot.key)}
						class="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
						aria-label={`Tambah ${slot.label}`}
					>
						<Plus size={18} />
					</button>
				</div>

				{#if log && log.items.length > 0}
					<ul class="divide-y divide-line">
						{#each log.items as item, i (i)}
							<li class="flex items-center gap-2 py-2">
								<button
									type="button"
									onclick={() => editItem(slot.key, i)}
									class="flex-1 text-left"
								>
									<span class="block text-sm font-medium text-ink">{item.nama}</span>
									<span class="block text-xs text-muted">
										{item.porsi > 0 ? `${item.porsi} ${item.unit ?? 'g'} · ` : ''}{item.kalori} kcal
									</span>
								</button>
								<button
									type="button"
									onclick={() => hapusItem(slot.key, i)}
									class="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
									aria-label={`Hapus ${item.nama}`}
								>
									<Trash2 size={16} />
								</button>
							</li>
						{/each}
					</ul>
				{:else}
					<button
						type="button"
						onclick={() => bukaTambah(slot.key)}
						class="w-full rounded-btn border border-dashed border-line py-3 text-sm text-muted"
					>
						Belum ada catatan · Tambah
					</button>
				{/if}
			</Card>
		{/each}
		{/if}
	{/if}
</div>

{#if sheetOpen && plan}
	<div class="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm">
		<div
			class="w-full max-w-md rounded-t-3xl bg-surface shadow-lift"
			role="dialog"
			aria-modal="true"
			aria-label={`Catat ${slotAktif?.label ?? ''}`}
		>
			<div class="flex items-center justify-between border-b border-line px-5 py-4">
				<h2 class="font-heading text-lg font-semibold">
					{mode === 'list'
						? `Tambah ${slotAktif?.label ?? ''}`
						: mode === 'food'
							? 'Atur porsi'
							: 'Makanan manual'}
				</h2>
				<button
					type="button"
					onclick={tutupSheet}
					class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
					aria-label="Tutup"
				>
					<X size={18} />
				</button>
			</div>

			<div class="max-h-[75vh] overflow-y-auto px-5 pt-4 pb-8">
				{#if mode === 'list'}
					<div class="relative mb-3">
						<Search
							size={18}
							className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
						/>
						<input
							bind:value={cari}
							placeholder="Cari makanan..."
							class="h-11 w-full rounded-btn border border-line bg-bg pr-4 pl-10 text-base text-ink placeholder:text-muted/70 focus:border-primary focus:outline-none"
						/>
					</div>

					<div class="-mx-1 mb-3 no-scrollbar flex gap-2 overflow-x-auto px-1 pb-1">
						{#each KATEGORI as k (k.value)}
							<button
								type="button"
								onclick={() => (kategori = k.value)}
								class={[
									'shrink-0 rounded-chip border px-3 py-1.5 text-sm font-medium transition',
									kategori === k.value
										? 'border-primary-soft bg-primary-soft text-primary-strong'
										: 'border-line bg-surface text-muted'
								].join(' ')}
							>
								{k.label}
							</button>
						{/each}
					</div>

					<button
						type="button"
						onclick={bukaManual}
						class="mb-3 flex w-full items-center justify-center gap-2 rounded-btn border border-dashed border-line py-3 text-sm font-medium text-primary-strong"
					>
						<Pencil size={16} /> Tambah makanan manual
					</button>

					{#if hasil.length > 0}
						<ul class="divide-y divide-line">
							{#each hasil as food (food.id)}
								{@const dipilih = !!terpilih[food.id]}
								<li>
									<button
										type="button"
										onclick={() => (editIndex === null ? toggleFood(food) : pilihFood(food))}
										class="flex w-full items-center gap-3 py-3 text-left"
									>
										{#if editIndex === null}
											<span
												class={[
													'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold',
													dipilih
														? 'border-primary bg-primary text-ink'
														: 'border-line bg-surface text-transparent'
												].join(' ')}
												aria-hidden="true"
											>
												✓
											</span>
										{/if}
										<span class="flex-1">
											<span class="block text-sm font-medium text-ink">{food.nama}</span>
											<span class="block text-xs text-muted">
												{food.porsiDefault}
												{food.unit} · {Math.round((food.kalori * food.porsiDefault) / 100)} kcal
											</span>
										</span>
										{#if editIndex !== null}
											<span
												class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
											>
												<Plus size={16} />
											</span>
										{/if}
									</button>
								</li>
							{/each}
						</ul>
						{#if editIndex === null && Object.keys(terpilih).length > 0}
							<div class="sticky bottom-0 mt-3 border-t border-line bg-surface pt-3 pb-1">
								<Button full onclick={tambahTerpilih}>
									Tambah {Object.keys(terpilih).length} makanan
								</Button>
								<p class="mt-1.5 text-center text-[11px] text-muted">Pakai porsi default. Tap lagi untuk batal pilih.</p>
							</div>
						{/if}
					{:else}
						<p class="py-6 text-center text-sm text-muted">
							Belum ketemu. Coba kata lain atau tambah manual.
						</p>
					{/if}
				{:else if mode === 'food' && selected && preview}
					<div class="space-y-4">
						<div class="rounded-card bg-primary-soft/60 p-4">
							<p class="font-semibold text-ink">{selected.nama}</p>
							<p class="text-xs text-muted">
								Per 100 {selected.unit}: {selected.kalori} kcal · P {selected.protein} g · K {selected.karbo} g · L {selected.lemak} g
							</p>
						</div>

						<Input
							label="Porsi"
							bind:value={porsiInput}
							suffix={selected.unit}
							inputmode="decimal"
						/>

						<div class="grid grid-cols-4 gap-2 rounded-card border border-line p-3 text-center">
							<div>
								<p class="text-[11px] text-muted">Kalori</p>
								<p class="text-sm font-semibold tabular-nums">{preview.kalori}</p>
							</div>
							<div>
								<p class="text-[11px] text-muted">Protein</p>
								<p class="text-sm font-semibold tabular-nums">{preview.protein}</p>
							</div>
							<div>
								<p class="text-[11px] text-muted">Karbo</p>
								<p class="text-sm font-semibold tabular-nums">{preview.karbo}</p>
							</div>
							<div>
								<p class="text-[11px] text-muted">Lemak</p>
								<p class="text-sm font-semibold tabular-nums">{preview.lemak}</p>
							</div>
						</div>

						<div class="flex gap-2">
							<Button variant="ghost" full onclick={kembaliList}>Kembali</Button>
							<Button full disabled={(Number(porsiInput) || 0) <= 0} onclick={tambahFood}>
								{editIndex === null ? 'Tambah' : 'Simpan'}
							</Button>
						</div>
					</div>
				{:else if mode === 'manual'}
					<div class="space-y-3">
						<Input label="Nama makanan" bind:value={manual.nama} placeholder="Contoh: Bubur ayam" />
						<div class="grid grid-cols-2 gap-3">
							<Input label="Porsi" bind:value={manual.porsi} inputmode="decimal" />
							<Input label="Kalori" bind:value={manual.kalori} suffix="kcal" inputmode="decimal" />
						</div>
						<div class="grid grid-cols-2 gap-3">
							<Input label="Protein" bind:value={manual.protein} suffix="g" inputmode="decimal" />
							<Input label="Karbo" bind:value={manual.karbo} suffix="g" inputmode="decimal" />
							<Input label="Lemak" bind:value={manual.lemak} suffix="g" inputmode="decimal" />
							<Input label="Serat" bind:value={manual.serat} suffix="g" inputmode="decimal" />
						</div>
						<div class="flex gap-2 pt-1">
							<Button variant="ghost" full onclick={kembaliList}>Kembali</Button>
							<Button full disabled={manual.nama.trim().length === 0} onclick={tambahManual}>
								{editIndex === null ? 'Tambah' : 'Simpan'}
							</Button>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}








