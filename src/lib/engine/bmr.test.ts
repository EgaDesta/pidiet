import { describe, expect, it } from 'vitest';
import { hitungBmr } from './bmr';

describe('hitungBmr (Mifflin-St Jeor)', () => {
	it('menghitung BMR wanita', () => {
		expect(hitungBmr({ gender: 'P', beratKg: 60, tinggiCm: 160, usia: 25 })).toBe(1314);
	});

	it('menghitung BMR pria', () => {
		expect(hitungBmr({ gender: 'L', beratKg: 80, tinggiCm: 180, usia: 30 })).toBe(1780);
	});
});
