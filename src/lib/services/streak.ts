import type { Streak } from '../db/schema';
import { ambilSemuaMeal, ambilStreak, simpanStreak } from '../db/repo';
import { streakPutus } from '../domain/pengingat';
import { hitungStreak } from '../domain/progress';
import { todayKey } from '../utils/date';

export interface HasilStreak {
	streak: Streak;
	putus: boolean;
}

export async function segarkanStreak(tanggalMeal?: string[]): Promise<HasilStreak> {
	const tanggal = tanggalMeal ?? (await ambilSemuaMeal()).map((meal) => meal.tanggal);
	const hariIni = todayKey();
	const { current, best } = hitungStreak(tanggal, hariIni);

	const sebelumnya = await ambilStreak();
	const unik = [...new Set(tanggal)].sort();
	const terakhir = unik[unik.length - 1] ?? null;
	const bestTersimpan = Math.max(best, sebelumnya?.best ?? 0);
	const putus = streakPutus(sebelumnya, hariIni);

	if (
		sebelumnya &&
		sebelumnya.current === current &&
		sebelumnya.best === bestTersimpan &&
		sebelumnya.lastSuccess === terakhir
	) {
		return { streak: sebelumnya, putus };
	}

	const streak: Streak = {
		id: 'streak',
		current,
		best: bestTersimpan,
		lastSuccess: terakhir,
		synced: false,
		updatedAt: new Date().toISOString()
	};
	await simpanStreak(streak);

	return { streak, putus };
}
