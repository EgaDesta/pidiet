import { round } from './number';

export interface MetInfo {
	key: string;
	label: string;
	met: number;
}

export const MET_AKTIVITAS: MetInfo[] = [
	{ key: 'jalan', label: 'Jalan kaki', met: 3.5 },
	{ key: 'lari', label: 'Lari', met: 8 },
	{ key: 'sepeda', label: 'Bersepeda', met: 6 },
	{ key: 'yoga', label: 'Yoga', met: 2.5 },
	{ key: 'senam', label: 'Senam', met: 5 },
	{ key: 'beban', label: 'Latihan beban', met: 5 }
];

/** Kalori = MET × BB(kg) × durasi(jam). */
export function kaloriOlahraga(met: number, beratKg: number, menit: number): number {
	if (met <= 0 || beratKg <= 0 || menit <= 0) return 0;
	return round(met * beratKg * (menit / 60), 0);
}
