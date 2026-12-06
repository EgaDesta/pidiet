import { describe, expect, it } from 'vitest';
import { bodyFatNavy } from './bodyfat';

describe('bodyFatNavy', () => {
	it('menghitung body fat pria', () => {
		const bf = bodyFatNavy({
			gender: 'L',
			tinggiCm: 180,
			pinggangCm: 85,
			leherCm: 40
		});
		expect(bf).not.toBeNull();
		expect(bf as number).toBeCloseTo(21, 0);
	});

	it('menghitung body fat wanita dengan lingkar pinggul', () => {
		const bf = bodyFatNavy({
			gender: 'P',
			tinggiCm: 165,
			pinggangCm: 72,
			pinggulCm: 96,
			leherCm: 32
		});
		expect(bf).not.toBeNull();
		expect(bf as number).toBeGreaterThan(0);
	});

	it('mengembalikan null bila data tidak valid', () => {
		expect(bodyFatNavy({ gender: 'L', tinggiCm: 180, pinggangCm: 38, leherCm: 40 })).toBeNull();
		expect(bodyFatNavy({ gender: 'P', tinggiCm: 165, pinggangCm: 72, leherCm: 32 })).toBeNull();
	});
});
