<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, Send, Trash2 } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/Button.svelte';
	import Card from '#lib/components/Card.svelte';
	import Textarea from '#lib/components/Textarea.svelte';
	import { ambilPesan, hapusPesan, kirimPesan } from '../../lib/db/repo';
	import type { Message } from '../../lib/db/schema';
	import { showToast } from '../../lib/stores/toast';
	import { kirimPesanKeServer, tarikPesanDariServer } from '../../lib/services/sync';

	let pesanList = $state<Message[]>([]);
	let body = $state('');
	let mengirim = $state(false);
	let loading = $state(true);

	const riwayat = $derived(
		[...pesanList].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
	);

	onMount(async () => {
		try {
			await tarikPesanDariServer().catch(() => []);
			pesanList = await ambilPesan();
		} catch {
			showToast('Gagal memuat pesan.');
		} finally {
			loading = false;
		}
	});

	function formatWaktu(iso: string): string {
		return new Intl.DateTimeFormat('id-ID', {
			day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
		}).format(new Date(iso));
	}

	async function muatPesan() {
		pesanList = await ambilPesan();
	}

	async function kirim(event: SubmitEvent) {
		event.preventDefault();
		const isi = body.trim();
		if (!isi || mengirim) return;
		mengirim = true;
		try {
			await kirimPesan(isi);
			const terkirimServer = await kirimPesanKeServer(isi);
			body = '';
			await muatPesan();
			showToast(terkirimServer ? 'Pesan terkirim (sinkron)' : 'Pesan tersimpan lokal (server belum sinkron)', terkirimServer ? 'success' : 'info');
		} catch {
			showToast('Gagal menyimpan pesan.');
		} finally {
			mengirim = false;
		}
	}

	async function hapus(id: string) {
		try {
			await hapusPesan(id);
			await muatPesan();
			showToast('Pesan dihapus');
		} catch {
			showToast('Gagal menghapus pesan.');
		}
	}
</script>

<svelte:head>
	<title>Dashboard pesan - PIDIet</title>
</svelte:head>

<div class="flex flex-col gap-4 py-4">
	<header class="flex items-start justify-between gap-3">
		<div>
			<p class="text-sm text-muted">Khusus kamu</p>
			<h1 class="font-heading text-2xl font-semibold">Dashboard pesan</h1>
		</div>
		<Button variant="ghost" href={resolve('/')}><ArrowLeft size={16} /> Kembali</Button>
	</header>

	<Card tint className="text-sm text-ink">
		Kirim pesan ke pacar. Pesan disimpan lokal dan dicoba sinkron ke server (Supabase) agar bisa 2 arah dengan bot Discord.
	</Card>

	<Card className="space-y-3">
		<p class="font-semibold text-ink">Tulis pesan baru</p>
		<form class="space-y-3" onsubmit={kirim}>
			<Textarea
				label="Pesan untuk Sayang"
				bind:value={body}
				placeholder="Contoh: Semangat hari ini ya, aku bangga sama kamu 💛"
				maxlength={500}
			/>
			<Button type="submit" full disabled={mengirim || body.trim().length === 0}>
				<Send size={16} />
				{mengirim ? 'Menyimpan...' : 'Simpan pesan'}
			</Button>
		</form>
	</Card>

	<Card className="space-y-3">
		<p class="font-semibold text-ink">Riwayat pesan ({riwayat.length})</p>
		{#if loading}
			<p class="py-4 text-center text-sm text-muted">Memuat pesan...</p>
		{:else if riwayat.length === 0}
			<p class="py-4 text-center text-sm text-muted">Belum ada pesan. Tulis yang pertama di atas.</p>
		{:else}
			<ul class="divide-y divide-line">
				{#each riwayat as pesan (pesan.id)}
					<li class="flex items-start gap-3 py-3">
						<div class="min-w-0 flex-1 space-y-1">
							<p class="text-sm whitespace-pre-line text-ink">{pesan.body}</p>
							<div class="flex items-center gap-2 text-[11px] text-muted">
								<span>{formatWaktu(pesan.createdAt)}</span>
								<span class={pesan.readAt ? 'text-success' : 'font-semibold text-primary-strong'}>
									{pesan.readAt ? 'Sudah dibaca' : 'Belum dibaca'}
								</span>
							</div>
						</div>
						<button
							type="button"
							onclick={() => hapus(pesan.id)}
							class="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-primary-soft/50"
							aria-label="Hapus pesan"
						>
							<Trash2 size={15} />
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</Card>
</div>
