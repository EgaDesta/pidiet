import type { Gender } from './types';

export interface BmrInput {
	gender: Gender;
	beratKg: number;
	tinggiCm: number;
	usia: number;
}

/** Mifflin-St Jeor. */
export function hitungBmr({ gender, beratKg, tinggiCm, usia }: BmrInput): number {
	const base = 10 * beratKg + 6.25 * tinggiCm - 5 * usia;
	return Math.round(gender === 'L' ? base + 5 : base - 161);
}
