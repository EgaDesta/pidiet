import type { BbLog } from '../db/schema';
import { geserTanggal } from '../utils/date';

export interface TitikBerat {
	tanggal: string;
	bb: number;
}

export function seriBerat(logs: BbLog[], limit = 30): TitikBerat[] {
	return [...logs]
		.sort((a, b) => a.tanggal.localeCompare(b.tanggal))
		.slice(-limit)
		.map((log) => ({ tanggal: log.tanggal, bb: log.bb }));
}

export interface StreakHasil {
	current: number;
	best: number;
}

export function hitungStreak(tanggalUnik: string[], hariIni: string): StreakHasil {
	const set = new Set(tanggalUnik);
	const urut = [...set].sort();

	let best = 0;
	let jalan = 0;
	let sebelumnya: string | null = null;
	for (const tanggal of urut) {
		if (sebelumnya && geserTanggal(sebelumnya, 1) === tanggal) jalan += 1;
		else jalan = 1;
		if (jalan > best) best = jalan;
		sebelumnya = tanggal;
	}

	let kursor = set.has(hariIni) ? hariIni : geserTanggal(hariIni, -1);
	let current = 0;
	while (set.has(kursor)) {
		current += 1;
		kursor = geserTanggal(kursor, -1);
	}

	return { current, best };
}
