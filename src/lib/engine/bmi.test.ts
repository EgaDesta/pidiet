import { describe, expect, it } from 'vitest';
import { hitungBmi, kategoriBmi } from './bmi';

describe('hitungBmi', () => {
	it('menghitung BMI dengan rumus BB / TB(m)^2', () => {
		expect(hitungBmi(60, 160)).toBe(23.4);
		expect(hitungBmi(80, 180)).toBe(24.7);
	});

	it('mengembalikan 0 untuk input tidak valid', () => {
		expect(hitungBmi(0, 160)).toBe(0);
		expect(hitungBmi(60, 0)).toBe(0);
	});
});

describe('kategoriBmi', () => {
	it('mengklasifikasikan sesuai ambang standar', () => {
		expect(kategoriBmi(17).key).toBe('kurus');
		expect(kategoriBmi(22).key).toBe('normal');
		expect(kategoriBmi(27).key).toBe('overweight');
		expect(kategoriBmi(32).key).toBe('obesitas');
	});
});
