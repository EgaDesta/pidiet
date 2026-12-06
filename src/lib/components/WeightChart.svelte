<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import type { Chart } from 'chart.js';
	import type { TitikBerat } from '../domain/progress';
	import { formatTanggalPendek } from '../utils/date';

	let { series, target }: { series: TitikBerat[]; target: number } = $props();

	let canvas: HTMLCanvasElement | undefined = $state();
	let chart: Chart | undefined;
	let ChartCtor: typeof import('chart.js/auto').default | undefined;

	function gambar() {
		if (!ChartCtor || !canvas) return;
		chart?.destroy();
		chart = new ChartCtor(canvas, {
			type: 'line',
			data: {
				labels: series.map((t) => formatTanggalPendek(t.tanggal)),
				datasets: [
					{
						label: 'Berat',
						data: series.map((t) => t.bb),
						borderColor: '#d97b85',
						backgroundColor: 'rgba(232, 160, 168, 0.18)',
						fill: true,
						tension: 0.35,
						borderWidth: 2,
						pointRadius: 3,
						pointBackgroundColor: '#d97b85'
					},
					{
						label: 'Target',
						data: series.map(() => target),
						borderColor: '#a8c8a0',
						borderDash: [6, 6],
						borderWidth: 1.5,
						pointRadius: 0,
						fill: false
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				animation: { duration: 300 },
				plugins: { legend: { display: false } },
				scales: {
					x: {
						grid: { display: false },
						ticks: { maxTicksLimit: 6, color: '#8a7e80', font: { size: 10 } }
					},
					y: {
						grid: { color: '#f0e4e2' },
						ticks: { color: '#8a7e80', font: { size: 10 } }
					}
				}
			}
		});
	}

	onMount(async () => {
		const mod = await import('chart.js/auto');
		ChartCtor = mod.default;
		gambar();
	});

	$effect(() => {
		const jumlahTitik = series.length;
		const acuan = target;
		if (ChartCtor && canvas && jumlahTitik >= 0 && Number.isFinite(acuan)) gambar();
	});

	onDestroy(() => chart?.destroy());
</script>

<div class="h-48 w-full">
	<canvas bind:this={canvas}></canvas>
</div>
