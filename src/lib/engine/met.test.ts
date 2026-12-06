import { describe, expect, it } from 'vitest';
import { kaloriOlahraga, MET_AKTIVITAS } from './met';

describe('kaloriOlahraga', () => {
	it('menghitung MET x BB x jam', () => {
		expect(kaloriOlahraga(8, 60, 30)).toBe(240);
		expect(kaloriOlahraga(3.5, 60, 60)).toBe(210);
	});

	it('mengembalikan 0 untuk input tidak valid', () => {
		expect(kaloriOlahraga(0, 60, 30)).toBe(0);
		expect(kaloriOlahraga(8, 0, 30)).toBe(0);
		expect(kaloriOlahraga(8, 60, 0)).toBe(0);
	});

	it('menyediakan preset MET sesuai PRD', () => {
		const map = Object.fromEntries(MET_AKTIVITAS.map((m) => [m.key, m.met]));
		expect(map.jalan).toBe(3.5);
		expect(map.lari).toBe(8);
		expect(map.sepeda).toBe(6);
		expect(map.yoga).toBe(2.5);
		expect(map.senam).toBe(5);
		expect(map.beban).toBe(5);
	});
});
