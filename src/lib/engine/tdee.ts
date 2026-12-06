import type { ActivityLevel } from './types';

export const FAKTOR_AKTIVITAS: Record<ActivityLevel, number> = {
	sedentary: 1.2,
	ringan: 1.375,
	sedang: 1.55,
	aktif: 1.725
};

export function hitungTdee(bmr: number, aktivitas: ActivityLevel): number {
	return Math.round(bmr * FAKTOR_AKTIVITAS[aktivitas]);
}
