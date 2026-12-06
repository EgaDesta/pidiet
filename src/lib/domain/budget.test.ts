import { describe, expect, it } from 'vitest';
import { hitungBudgetHarian } from './budget';

describe('hitungBudgetHarian', () => {
	it('menambah kuota bila opsi olahraga aktif', () => {
		expect(hitungBudgetHarian(1650, 240, true)).toBe(1890);
	});

	it('tidak menambah kuota bila opsi nonaktif', () => {
		expect(hitungBudgetHarian(1650, 240, false)).toBe(1650);
	});

	it('mengabaikan kalori olahraga negatif', () => {
		expect(hitungBudgetHarian(1650, -100, true)).toBe(1650);
	});
});
