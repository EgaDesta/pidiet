import { round } from './number';
import type { Gender } from './types';

export interface NavyInput {
	gender: Gender;
	tinggiCm: number;
	pinggangCm: number;
	leherCm: number;
	pinggulCm?: number;
}

/** Estimasi body fat % metode Navy. Mengembalikan null bila data tak valid. */
export function bodyFatNavy({
	gender,
	tinggiCm,
	pinggangCm,
	leherCm,
	pinggulCm
}: NavyInput): number | null {
	if (tinggiCm <= 0 || pinggangCm <= 0 || leherCm <= 0) return null;

	if (gender === 'L') {
		const ukur = pinggangCm - leherCm;
		if (ukur <= 0) return null;
		const bf = 86.01 * Math.log10(ukur) - 70.041 * Math.log10(tinggiCm) + 36.76;
		return bf > 0 ? round(bf, 1) : null;
	}

	if (!pinggulCm || pinggulCm <= 0) return null;
	const ukur = pinggangCm + pinggulCm - leherCm;
	if (ukur <= 0) return null;
	const bf = 163.205 * Math.log10(ukur) - 97.684 * Math.log10(tinggiCm) - 78.387;
	return bf > 0 ? round(bf, 1) : null;
}
