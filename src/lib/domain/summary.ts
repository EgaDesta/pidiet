import type { BbLog, ExerciseLog, MealLog, Streak } from '../db/schema';
import { totalHari } from './meal';
import { totalBakar } from './exercise';

export function formatRingkasanHarian(input: {
	tanggal: string;
	nama?: string;
	meals: MealLog[];
	exercises: ExerciseLog[];
	bb?: BbLog | null;
	streak?: Streak | null;
	targetKalori?: number;
}): string {
	const t = totalHari(input.meals);
	const bakar = totalBakar(input.exercises);
	const sisa = typeof input.targetKalori === 'number' ? input.targetKalori - t.kalori : null;
	const lines: string[] = [];
	lines.push(`Ringkasan ${input.tanggal}${input.nama ? ' - ' + input.nama : ''}`);
	lines.push(`Makan: ${t.kalori} kcal (P ${t.protein}g · K ${t.karbo}g · L ${t.lemak}g)`);
	if (typeof input.targetKalori === 'number') lines.push(`Target: ${input.targetKalori} kcal · Sisa: ${sisa} kcal`);
	lines.push(`Olahraga: ${input.exercises.length} sesi · ${bakar} kcal terbakar`);
	if (input.bb) lines.push(`Berat terakhir: ${input.bb.bb} kg (${input.bb.tanggal})`);
	if (input.streak) lines.push(`Streak: ${input.streak.current} hari (rekor ${input.streak.best})`);
	if (input.meals.length === 0) lines.push('Belum ada catatan makan hari ini.');
	return lines.join('\n');
}
