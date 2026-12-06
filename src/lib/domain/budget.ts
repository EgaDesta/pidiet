export function hitungBudgetHarian(
	kaloriDasar: number,
	kaloriOlahraga: number,
	tambahDariOlahraga: boolean
): number {
	const ekstra = tambahDariOlahraga ? Math.max(0, kaloriOlahraga) : 0;
	return Math.round(kaloriDasar + ekstra);
}
