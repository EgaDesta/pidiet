<script lang="ts">
	import { onMount } from 'svelte';
	import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, X } from '@lucide/svelte';
	import Card from '#lib/components/Card.svelte';
	import Button from '#lib/components/Button.svelte';
	import Input from '#lib/components/Input.svelte';
	import ProgressRing from '#lib/components/ProgressRing.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import { FOODS, type Food, type FoodCategory } from '../../lib/db/foods';
	import { ambilMealHari, ambilProfil, hapusMeal, simpanMeal } from '../../lib/db/repo';
	import type { MealItem, MealLog, Profil, WaktuMakan } from '../../lib/db/schema';
	import { skalaItem, totalHari, totalItems } from '../../lib/domain/meal';
	import { hitungRencana } from '../../lib/engine/target';
	import type { PlanResult } from '../../lib/engine/types';
	import { formatTanggal, geserTanggal, isHariIni, todayKey } from '../../lib/utils/date';
	import { showToast } from '../../lib/stores/toast';

	const WAKTU: { key: WaktuMakan; label: string; emoji: string }[] = [
		{ key: 'sarapan', label: 'Sarapan', emoji: '🌅' },
		{ key: 'snack_pagi', label: 'Snack pagi', emoji: '🍎' },
		{ key: 'makan_siang', label: 'Makan siang', emoji: '☀️' },
		{ key: 'snack_sore', label: 'Snack sore', emoji: '🍪' },
		{ key: 'makan_malam', label: 'Makan malam', emoji: '🌙' }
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
	let loading = $state(true);
	let tanggal = $state(todayKey());
	let logs = $state<MealLog[]>([]);

	let sheetOpen = $state(false);
	let activeWaktu = $state<WaktuMakan>('sarapan');
	let mode = $state<'list' | 'food' | 'manual'>('list');
	let selected = $state<Food | null>(null);
	let porsiInput = $state('100');
	let editIndex = $state<number | null>(null);
	let cari = $state('');
	let kategori = $state<'semua' | FoodCategory>('semua');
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
	let sisa = $derived((plan?.kalori ?? 0) - total.kalori);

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
		logs = await ambilMealHari(t);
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
		await muat(tanggal);
		tutupSheet();
		showToast(index === null ? `${item.nama} ditambahkan` : 'Catatan diperbarui', 'success');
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
	<title>Makan — PIDIet</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat catatan makan…</p>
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
		<header class="flex items-end justify-between gap-3">
			<div>
				<p class="text-sm text-muted">Catatan makan</p>
				<h1 class="font-heading text-2xl font-semibold">Makan</h1>
			</div>
			{#if !isHariIni(tanggal)}
				<Button variant="soft" onclick={keHariIni}>Hari ini</Button>
			{/if}
		</header>

		<div
			class="flex items-center justify-between rounded-card border border-line bg-surface p-2 shadow-soft"
		>
			<button
				type="button"
				onclick={() => ubahTanggal(-1)}
				class="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-primary-soft/50"
				aria-label="Hari sebelumnya"
			>
				<ChevronLeft size={20} />
			</button>
			<div class="text-center">
				<p class="text-sm font-semibold">
					{isHariIni(tanggal) ? 'Hari ini' : formatTanggal(tanggal)}
				</p>
				{#if isHariIni(tanggal)}
					<p class="text-[11px] text-muted">{formatTanggal(tanggal)}</p>
				{/if}
			</div>
			<button
				type="button"
				onclick={() => ubahTanggal(1)}
				disabled={isHariIni(tanggal)}
				class="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-primary-soft/50 disabled:pointer-events-none disabled:opacity-30"
				aria-label="Hari berikutnya"
			>
				<ChevronRight size={20} />
			</button>
		</div>

		<Card className="flex flex-col items-center gap-4 py-5">
			<ProgressRing value={total.kalori} max={plan.kalori} size={184} stroke={14}>
				<p class="text-xs text-muted">{sisa >= 0 ? 'Sisa hari ini' : 'Lebih dari target'}</p>
				<p class="font-heading text-3xl font-bold text-ink tabular-nums">{Math.abs(sisa)}</p>
				<p class="text-xs text-muted">kcal</p>
			</ProgressRing>
			<p class="text-sm text-muted">{total.kalori} / {plan.kalori} kcal · targetmu</p>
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
					Sedikit lewat, tidak apa-apa. Besok kita seimbangkan lagi 💕
				</p>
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
							placeholder="Cari makanan…"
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
								<li>
									<button
										type="button"
										onclick={() => pilihFood(food)}
										class="flex w-full items-center gap-3 py-3 text-left"
									>
										<span class="flex-1">
											<span class="block text-sm font-medium text-ink">{food.nama}</span>
											<span class="block text-xs text-muted">
												{food.porsiDefault}
												{food.unit} · ±{Math.round((food.kalori * food.porsiDefault) / 100)} kcal
											</span>
										</span>
										<span
											class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary-strong"
										>
											<Plus size={16} />
										</span>
									</button>
								</li>
							{/each}
						</ul>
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
								Per 100 {selected.unit}: {selected.kalori} kcal · P {selected.protein} · K {selected.karbo}
								· L {selected.lemak}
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
