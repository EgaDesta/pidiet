import { describe, expect, it } from 'vitest';
import { formatTanggal, geserTanggal, todayKey } from './date';

describe('tanggal', () => {
	it('todayKey berformat YYYY-MM-DD', () => {
		expect(todayKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
	});

	it('geserTanggal melewati batas bulan dan tahun', () => {
		expect(geserTanggal('2026-12-31', 1)).toBe('2027-01-01');
		expect(geserTanggal('2026-03-01', -1)).toBe('2026-02-28');
		expect(geserTanggal('2026-12-06', 7)).toBe('2026-12-13');
	});

	it('formatTanggal memakai bahasa Indonesia', () => {
		const hasil = formatTanggal('2026-12-06');
		expect(hasil).toContain('2026');
		expect(hasil).toContain('Desember');
	});
});
