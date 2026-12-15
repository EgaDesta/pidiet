<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { ArrowLeft, Send } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { ambilPesan, kirimPesan, tandaiPesanDibaca } from '../../lib/db/repo';
	import type { Message } from '../../lib/db/schema';
	import { kirimAlert } from '../../lib/services/alert';
	import {
		diagnosaServerPesan,
		kirimPesanKeServer,
		tarikPesanDariServer
	} from '../../lib/services/sync';
	import { showToast } from '../../lib/stores/toast';

	let pesanList = $state<Message[]>([]);
	let body = $state('');
	let memproses = $state(false);
	let antrean: string[] = [];
	let serverHint = $state('');
	let loading = $state(true);
	let threadEl = $state<HTMLDivElement | null>(null);
	let textareaEl = $state<HTMLTextAreaElement | null>(null);

	const percakapan = $derived(
		[...pesanList]
			.filter((p) => p.fromRole !== 'system')
			.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
	);

	onMount(() => {
		void muatAwal();
		const timer = setInterval(() => void tarikDiamDiam(), 15000);
		return () => clearInterval(timer);
	});

	async function muatAwal() {
		void cekServerDiagnosa();
		try {
			await tarikPesanDariServer().catch(() => []);
			pesanList = await ambilPesan();
			await tandaiDariDestaDibaca(pesanList);
		} catch {
			showToast('Gagal memuat pesan.');
		} finally {
			loading = false;
			await tick();
			scrollKeBawah();
		}
	}

	async function cekServerDiagnosa() {
		const d = await diagnosaServerPesan();
		if (!d.ok) {
			serverHint = `Pesan dari server gagal dimuat: ${d.error ?? 'tidak diketahui'}. Cek env Supabase di server.`;
		} else if (d.keyMode === 'anon' && (d.jumlah ?? 0) === 0) {
			serverHint =
				'Server memakai anon key sehingga tidak bisa membaca pesan. Set SUPABASE_SERVICE_ROLE_KEY di server lalu redeploy.';
		} else {
			serverHint = '';
		}
	}

	async function tarikDiamDiam() {
		const dekatBawah = dekatDasar();
		const baru = await tarikPesanDariServer().catch(() => pesanList);
		if (baru.length !== pesanList.length) {
			pesanList = baru;
			await tandaiDariDestaDibaca(baru);
			if (dekatBawah) {
				await tick();
				scrollKeBawah();
			}
		}
	}

	function dekatDasar(): boolean {
		const el = threadEl;
		if (!el) return true;
		return el.scrollHeight - el.scrollTop - el.clientHeight < 140;
	}

	function scrollKeBawah() {
		const el = threadEl;
		if (el) el.scrollTop = el.scrollHeight;
	}

	async function tandaiDariDestaDibaca(daftar: Message[]) {
		const belum = daftar.filter(
			(p) => p.fromRole !== 'user' && p.fromRole !== 'system' && !p.readAt
		);
		for (const p of belum) {
			await tandaiPesanDibaca(p.id);
		}
	}

	function formatWaktu(iso: string): string {
		return new Intl.DateTimeFormat('id-ID', {
			hour: '2-digit',
			minute: '2-digit'
		}).format(new Date(iso));
	}

	function formatTanggal(iso: string): string {
		return new Intl.DateTimeFormat('id-ID', {
			day: 'numeric',
			month: 'short'
		}).format(new Date(iso));
	}

	function aturTinggi() {
		const el = textareaEl;
		if (!el) return;
		el.style.height = 'auto';
		el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			(event.currentTarget as HTMLTextAreaElement).closest('form')?.requestSubmit();
		}
	}

	async function kirim(event: SubmitEvent) {
		event.preventDefault();
		const isi = body.trim();
		if (!isi) return;
		// Kosongkan input segera supaya pesan berikutnya tidak tertelan.
		body = '';
		await tick();
		aturTinggi();
		antrean.push(isi);
		void prosesAntrean();
	}

	async function prosesAntrean() {
		if (memproses) return;
		memproses = true;
		let gagalServer = 0;
		let gagalDiscord = 0;
		try {
			while (antrean.length > 0) {
				const isi = antrean.shift();
				if (!isi) continue;
				try {
					await kirimPesan(isi, 'user');
				} catch {
					// tetap coba kirim ke server/Discord walau lokal gagal
				}
				const okServer = await kirimPesanKeServer(isi, 'user');
				const okDiscord = await kirimAlert('chat', isi);
				if (!okServer) gagalServer++;
				if (!okDiscord) gagalDiscord++;
				pesanList = await ambilPesan();
				await tick();
				scrollKeBawah();
				// beri jeda agar tidak kena rate limit webhook Discord
				if (antrean.length > 0) await new Promise((r) => setTimeout(r, 400));
			}
		} finally {
			memproses = false;
		}
		if (gagalServer > 0 && gagalDiscord > 0) {
			showToast('Tersimpan lokal (server/Discord belum tersambung)', 'info');
		} else if (gagalServer > 0) {
			showToast('Terkirim ke Discord, tapi belum tersimpan di server.', 'info');
		}
	}
</script>

<svelte:head>
	<title>Pesan untuk Desta - PIDIet</title>
</svelte:head>

<div class="flex min-h-0 flex-1 flex-col">
	<header
		class="flex shrink-0 items-center gap-3 border-b border-line/70 bg-surface/85 px-3 py-2.5 backdrop-blur-xl"
	>
		<a
			href={resolve('/')}
			class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-primary-soft"
			aria-label="Kembali"
		>
			<ArrowLeft size={20} />
		</a>
		<span
			class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-ink shadow-[0_4px_14px_rgba(255,208,0,0.35)]"
		>
			D
		</span>
		<div class="min-w-0">
			<p class="truncate font-semibold leading-tight text-ink">Desta</p>
			<p class="truncate text-[11px] leading-tight text-muted">Pesanmu tampil di Discord-nya</p>
		</div>
	</header>

	{#if serverHint}
		<p class="shrink-0 border-b border-line/70 bg-primary-soft/70 px-3 py-2 text-[11px] leading-snug text-ink">
			{serverHint}
		</p>
	{/if}

	<div
		bind:this={threadEl}
		class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4"
	>
		{#if loading}
			<div class="flex min-h-[40vh] items-center justify-center">
				<p class="text-sm text-muted">Memuat pesan...</p>
			</div>
		{:else if percakapan.length === 0}
			<div class="flex min-h-[45vh] flex-col items-center justify-center gap-2 px-6 py-10 text-center">
				<span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-2xl">
					💛
				</span>
				<p class="font-medium text-ink">Belum ada pesan</p>
				<p class="text-sm text-muted">Tulis pesan pertamamu untuk Desta di bawah.</p>
			</div>
		{:else}
			<ul class="flex flex-col gap-1.5">
				{#each percakapan as pesan, i (pesan.id)}
					{@const dariDesta = pesan.fromRole !== 'user'}
					{@const bedaHari =
						i === 0 ||
						formatTanggal(pesan.createdAt) !== formatTanggal(percakapan[i - 1].createdAt)}
					{#if bedaHari}
						<li class="my-2 flex justify-center">
							<span
								class="rounded-full bg-surface/80 px-2.5 py-0.5 text-[10px] font-medium text-muted ring-1 ring-line"
							>
								{formatTanggal(pesan.createdAt)}
							</span>
						</li>
					{/if}
					<li class={['flex', dariDesta ? 'justify-start' : 'justify-end'].join(' ')}>
						<div
							class={[
								'max-w-[80%] rounded-2xl px-3 py-1.5 text-sm',
								dariDesta
									? 'rounded-tl-md bg-surface text-ink shadow-sm ring-1 ring-line'
									: 'rounded-tr-md bg-primary text-ink shadow-[0_2px_10px_rgba(255,208,0,0.35)]'
							].join(' ')}
						>
							<p class="whitespace-pre-line break-words">{pesan.body}</p>
							<p
								class={[
									'mt-0.5 text-right text-[10px]',
									dariDesta ? 'text-muted' : 'text-ink/55'
								].join(' ')}
							>
								{formatWaktu(pesan.createdAt)}
							</p>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	<form
		class="flex shrink-0 items-end gap-2 border-t border-line/70 bg-surface/90 px-3 pt-2.5 backdrop-blur-xl"
		style="padding-bottom: calc(env(safe-area-inset-bottom) + 10px)"
		onsubmit={kirim}
	>
		<label
			class="flex min-h-11 flex-1 items-center rounded-[24px] bg-bg px-4 py-2 ring-1 ring-line transition focus-within:ring-primary/60"
		>
			<span class="sr-only">Pesanmu</span>
			<textarea
				bind:this={textareaEl}
				bind:value={body}
				oninput={aturTinggi}
				onkeydown={onKeydown}
				rows="1"
				maxlength={1000}
				placeholder="Tulis pesan..."
				class="max-h-32 w-full resize-none bg-transparent text-sm leading-relaxed text-ink placeholder:text-muted focus:outline-none"
			></textarea>
		</label>
		<button
			type="submit"
			disabled={body.trim().length === 0}
			class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-ink shadow-[0_6px_18px_rgba(255,208,0,0.45)] transition active:scale-95 disabled:opacity-40 disabled:shadow-none"
			aria-label="Kirim pesan"
		>
			<Send size={18} />
		</button>
	</form>
</div>
