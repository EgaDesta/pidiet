import { describe, expect, it } from 'vitest';
import type { ExerciseLog } from '../db/schema';
import { kaloriLatihan, MET_BEBAN, totalBakar } from './exercise';

describe('kaloriLatihan', () => {
	it('menghitung kalori cardio dari MET', () => {
		expect(kaloriLatihan({ met: 8, durasiMenit: 30, beratKg: 60 })).toBe(240);
	});

	it('menghitung kalori latihan beban dengan MET tetap', () => {
		expect(kaloriLatihan({ met: MET_BEBAN, durasiMenit: 45, beratKg: 60 })).toBe(225);
	});
});

describe('totalBakar', () => {
	it('menjumlahkan kalori semua latihan', () => {
		const logs = [
			{ id: 'a', kalori: 240 },
			{ id: 'b', kalori: 120 }
		] as ExerciseLog[];
		expect(totalBakar(logs)).toBe(360);
	});

	it('mengembalikan 0 untuk daftar kosong', () => {
		expect(totalBakar([])).toBe(0);
	});
});
