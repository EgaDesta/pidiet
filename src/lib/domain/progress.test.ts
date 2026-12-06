import { describe, expect, it } from 'vitest';
import type { BbLog } from '../db/schema';
import { hitungStreak, seriBerat } from './progress';

function bb(id: string, tanggal: string, nilai: number): BbLog {
	return { id, tanggal, bb: nilai, synced: false, updatedAt: '' };
}

describe('seriBerat', () => {
	it('mengurutkan naik dan membatasi jumlah titik', () => {
		const logs = [bb('c', '2026-12-06', 58), bb('a', '2026-12-01', 60), bb('b', '2026-12-03', 59)];
		expect(seriBerat(logs, 2)).toEqual([
			{ tanggal: '2026-12-03', bb: 59 },
			{ tanggal: '2026-12-06', bb: 58 }
		]);
	});
});

describe('hitungStreak', () => {
	it('menghitung streak berurutan sampai hari ini', () => {
		const hasil = hitungStreak(['2026-12-04', '2026-12-05', '2026-12-06'], '2026-12-06');
		expect(hasil).toEqual({ current: 3, best: 3 });
	});

	it('memberi toleransi bila hari ini belum tercatat', () => {
		const hasil = hitungStreak(['2026-12-04', '2026-12-05'], '2026-12-06');
		expect(hasil.current).toBe(2);
	});

	it('menghitung rekor terpanjang walau saat ini terputus', () => {
		const hasil = hitungStreak(
			['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-06'],
			'2026-12-06'
		);
		expect(hasil).toEqual({ current: 1, best: 3 });
	});

	it('mengembalikan nol tanpa catatan', () => {
		expect(hitungStreak([], '2026-12-06')).toEqual({ current: 0, best: 0 });
	});
});
