<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';
	import { formatTanggal, isHariIni } from '../utils/date';

	let {
		tanggal,
		onprev,
		onnext,
		ontoday
	}: {
		tanggal: string;
		onprev: () => void;
		onnext: () => void;
		ontoday: () => void;
	} = $props();
</script>

<div
	class="flex items-center justify-between rounded-card border border-line bg-surface p-2 shadow-soft"
>
	<button
		type="button"
		onclick={onprev}
		class="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-primary-soft/50"
		aria-label="Hari sebelumnya"
	>
		<ChevronLeft size={20} />
	</button>
	<button
		type="button"
		onclick={ontoday}
		disabled={isHariIni(tanggal)}
		class="text-center disabled:cursor-default"
		aria-label={isHariIni(tanggal) ? 'Hari ini' : 'Kembali ke hari ini'}
	>
		<p class="text-sm font-semibold">
			{isHariIni(tanggal) ? 'Hari ini' : formatTanggal(tanggal)}
		</p>
		{#if isHariIni(tanggal)}
			<p class="text-[11px] text-muted">{formatTanggal(tanggal)}</p>
		{:else}
			<p class="text-[11px] text-primary-strong">Ketuk untuk hari ini</p>
		{/if}
	</button>
	<button
		type="button"
		onclick={onnext}
		disabled={isHariIni(tanggal)}
		class="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-primary-soft/50 disabled:pointer-events-none disabled:opacity-30"
		aria-label="Hari berikutnya"
	>
		<ChevronRight size={20} />
	</button>
</div>
