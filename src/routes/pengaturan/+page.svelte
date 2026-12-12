<script lang="ts">
	import { onMount } from 'svelte';
	import { Bell, ChevronRight, MessageCircle, Moon, Send, Sun, UserRound } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/Button.svelte';
	import Card from '#lib/components/Card.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import Input from '#lib/components/Input.svelte';
	import Textarea from '#lib/components/Textarea.svelte';
	import { ambilSettings, simpanSettings } from '../../lib/db/repo';
	import type { Settings } from '../../lib/db/schema';
	import type { SlotMakan } from '../../lib/domain/pengingat';
	import { kirimAlert } from '../../lib/services/alert';
	import {
		alasanNotif,
		mintaIzinNotifikasi,
		notifikasiDidukung,
		tampilkanNotifikasi
	} from '../../lib/services/notifikasi';
	import { theme } from '../../lib/stores/theme';
	import { showToast } from '../../lib/stores/toast';

	let settings = $state<Settings | undefined>(undefined);
	let jam = $state<Record<SlotMakan, string>>({
		sarapan: '07:00',
		snack_pagi: '10:00',
		makan_siang: '12:30',
		snack_sore: '15:30',
		makan_malam: '18:30'
	});
	let pushAktif = $state(false);
	let didukung = $state(false);
	let loading = $state(true);
	let pesan = $state('');
	let mengirim = $state(false);

	onMount(async () => {
		try {
			settings = await ambilSettings();
			jam = {
				sarapan: settings.reminder.sarapan,
				snack_pagi: settings.reminder.snack_pagi,
				makan_siang: settings.reminder.makan_siang,
				snack_sore: settings.reminder.snack_sore,
				makan_malam: settings.reminder.makan_malam
			};
			pushAktif = settings.pushEnabled;
			didukung = notifikasiDidukung();
		} catch {
			showToast('Gagal memuat pengaturan.');
		} finally {
			loading = false;
		}
	});

	async function simpanPengingat() {
		if (!settings) return;
		settings.reminder = { ...settings.reminder, ...jam };
		await simpanSettings(settings);
		showToast('Jadwal pengingat tersimpan', 'success');
	}

	async function ubahPush(event: Event) {
		const target = event.currentTarget as HTMLInputElement;

		if (target.checked) {
			const diizinkan = await mintaIzinNotifikasi();
			if (!diizinkan) {
				target.checked = false;
				pushAktif = false;
				showToast('Izin notifikasi belum diberikan.');
				return;
			}
		}

		pushAktif = target.checked;
		if (settings) {
			settings.pushEnabled = pushAktif;
			await simpanSettings(settings);
		}
	}

	async function tesPengingat() {
		const diizinkan = await mintaIzinNotifikasi();
		if (!diizinkan) {
			showToast('Aktifkan izin notifikasi dulu ya.');
			return;
		}

		const tampil = await tampilkanNotifikasi(
			'Tes pengingat',
			'Ini contoh pengingat dari PIDIet. Kamu hebat!'
		);
		const alasan = alasanNotif();
if (tampil) {
	showToast('Notifikasi dikirim', 'success');
} else if (alasan === 'denied') {
	showToast('Izin notifikasi ditolak. Aktifkan dari pengaturan browser.', 'info');
} else if (alasan === 'insecure') {
	showToast('Notifikasi butuh HTTPS atau localhost.', 'info');
} else if (alasan === 'unsupported') {
	showToast('Browser ini belum mendukung notifikasi. Coba install sebagai aplikasi (PWA).', 'info');
} else {
	showToast('Notifikasi belum bisa ditampilkan. Coba izinkan notifikasi dulu.', 'info');
}
	}

	async function kirimPesanSayang(event: SubmitEvent) {
		event.preventDefault();
		const teks = pesan.trim();
		if (!teks || mengirim) return;

		mengirim = true;
		const terkirim = await kirimAlert('feedback', teks);
		mengirim = false;

		if (terkirim) {
			pesan = '';
			showToast('Pesan terkirim ke Sayang', 'success');
		} else {
			showToast('Belum terkirim, coba lagi ya.');
		}
	}
</script>

<svelte:head>
	<title>Pengaturan - PIDIet</title>
</svelte:head>

<div class="py-4">
	<h1 class="font-heading text-2xl font-semibold">Pengaturan</h1>
	<p class="mt-1 text-sm text-muted">Sesuaikan PIDIet sesuka kamu.</p>

	{#if loading}
		<p class="py-12 text-center text-sm text-muted">Memuat pengaturan...</p>
	{:else if settings}
		<div class="mt-4 flex flex-col gap-4">
			<a
				href={resolve('/profil')}
				class="flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-soft"
			>
				<span
					class="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-ink"
				>
					<UserRound size={22} />
				</span>
				<span class="flex-1">
					<span class="block font-semibold text-ink">Profil & target</span>
					<span class="block text-xs text-muted">Ubah data, berat target, dan fase</span>
				</span>
				<ChevronRight size={18} class="text-muted" />
			</a>

			<a
				href={resolve('/admin')}
				class="flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-soft"
			>
				<span
					class="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-ink"
				>
					<MessageCircle size={22} />
				</span>
				<span class="flex-1">
					<span class="block font-semibold text-ink">Dashboard pesan (lokal)</span>
					<span class="block text-xs text-muted">
						Tulis pesan untuk Beranda. Hanya perangkat ini.
					</span>
				</span>
				<ChevronRight size={18} class="text-muted" />
			</a>

			<Card className="space-y-3">
				<div class="flex items-center justify-between gap-3">
					<div class="flex items-center gap-2">
						{#if $theme === 'dark'}
							<Moon size={18} class="text-primary-strong" />
						{:else}
							<Sun size={18} class="text-primary-strong" />
						{/if}
						<div>
							<p class="font-semibold text-ink">Tampilan</p>
							<p class="text-xs text-muted">Mode {$theme === 'dark' ? 'gelap' : 'terang'}</p>
						</div>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={$theme === 'dark'}
						aria-label="Aktifkan mode gelap"
						onclick={() => theme.toggle()}
						class={[
							'relative inline-flex h-8 w-14 items-center rounded-full border transition',
							$theme === 'dark' ? 'border-primary/40 bg-primary' : 'border-line bg-surface-2'
						].join(' ')}
					>
						<span
							class={[
								'inline-block h-6 w-6 rounded-full bg-surface shadow-soft transition',
								$theme === 'dark' ? 'translate-x-7' : 'translate-x-1'
							].join(' ')}
						></span>
					</button>
				</div>
			</Card>

			<Card className="space-y-3">
				<div class="flex items-center gap-2">
					<Bell size={18} class="text-primary-strong" />
					<p class="font-semibold text-ink">Pengingat makan</p>
				</div>
				<p class="text-xs text-muted">Atur jam pengingat sesuai rutinitasmu.</p>

				<div class="grid grid-cols-2 gap-3">
					<Input label="Sarapan" type="time" bind:value={jam.sarapan} />
					<Input label="Snack pagi" type="time" bind:value={jam.snack_pagi} />
					<Input label="Makan siang" type="time" bind:value={jam.makan_siang} />
					<Input label="Snack sore" type="time" bind:value={jam.snack_sore} />
					<Input label="Makan malam" type="time" bind:value={jam.makan_malam} />
				</div>

				<Button full variant="soft" onclick={simpanPengingat}>Simpan jadwal</Button>

				<div class="flex items-center justify-between gap-3 border-t border-line pt-3">
					<div>
						<p class="text-sm font-medium text-ink">Notifikasi lokal</p>
						<p class="text-[11px] text-muted">Hanya muncul saat aplikasi terbuka.</p>
					</div>
					<input
						type="checkbox"
						checked={pushAktif}
						onchange={ubahPush}
						disabled={!didukung}
						aria-label="Aktifkan notifikasi lokal"
						class="h-5 w-5 accent-primary"
					/>
				</div>
				{#if !didukung}
					{@const alasan = alasanNotif()}
					<p class="text-[11px] text-muted">
						{alasan === 'insecure'
							? 'Notifikasi butuh koneksi HTTPS / localhost.'
							: alasan === 'denied'
								? 'Izin notifikasi ditolak. Aktifkan dari pengaturan browser.'
								: 'Notifikasi browser belum tersedia. Di iPhone, install dulu ke Home Screen (PWA) lalu izinkan notifikasi.'}
					</p>
				{/if}

				<Button full variant="ghost" onclick={tesPengingat} disabled={!didukung}>
					Tes notifikasi
				</Button>
			</Card>

			<Card className="space-y-3">
				<div class="flex items-center gap-2">
					<MessageCircle size={18} class="text-primary-strong" />
					<p class="font-semibold text-ink">Pesan untuk Sayang</p>
				</div>
				<form class="space-y-3" onsubmit={kirimPesanSayang}>
					<Textarea
						label="Tulis pesan"
						bind:value={pesan}
						placeholder="Cerita sedikit tentang harimu..."
						maxlength={500}
					/>
					<Button type="submit" full disabled={mengirim || pesan.trim().length === 0}>
						<Send size={16} />
						{mengirim ? 'Mengirim...' : 'Kirim pesan'}
					</Button>
				</form>
				<p class="text-[11px] text-muted">
					Pesan dikirim lewat Discord dan tidak disimpan di perangkat ini.
				</p>
			</Card>

			<Card padded={false}>
				<EmptyState
					emoji="✨"
					title="Segera hadir"
					description="PIN, export/import, dan consent monitoring akan aktif di fase berikutnya."
				/>
			</Card>
		</div>
	{/if}
</div>
