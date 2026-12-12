import { describe, expect, it } from 'vitest';
import type { ReminderSettings } from '../db/schema';
import { menitDariJam, slotJatuhTempo, streakPutus } from './pengingat';

const reminder: ReminderSettings = {
	sarapan: '07:00',
	snack_pagi: '10:00',
	makan_siang: '12:30',
	snack_sore: '15:30',
	makan_malam: '18:30',
	air: 'every_2h',
	bb: 'weekly'
};

function pada(jam: number, menit: number): Date {
	return new Date(2026, 11, 6, jam, menit);
}

describe('menitDariJam', () => {
	it('mengubah jam valid menjadi menit', () => {
		expect(menitDariJam('07:05')).toBe(425);
		expect(menitDariJam('23:59')).toBe(1439);
	});

	it('menolak format atau nilai yang tidak valid', () => {
		expect(menitDariJam('7:5')).toBeNull();
		expect(menitDariJam('24:00')).toBeNull();
		expect(menitDariJam('12:60')).toBeNull();
		expect(menitDariJam('abc')).toBeNull();
	});
});

describe('slotJatuhTempo', () => {
	it('menemukan slot yang sudah lewat dalam toleransi', () => {
		expect(slotJatuhTempo(reminder, pada(7, 30))).toEqual({ slot: 'sarapan', jam: '07:00' });
	});

	it('mengambil slot terbaru bila beberapa sudah lewat', () => {
		expect(slotJatuhTempo(reminder, pada(10, 45))).toEqual({
			slot: 'snack_pagi',
			jam: '10:00'
		});
	});

	it('mengembalikan null di luar toleransi', () => {
		expect(slotJatuhTempo(reminder, pada(14, 0), 30)).toBeNull();
	});
});

describe('streakPutus', () => {
	it('tidak dianggap putus tanpa catatan sebelumnya', () => {
		expect(streakPutus(undefined, '2026-12-06')).toBe(false);
		expect(streakPutus({ lastSuccess: null }, '2026-12-06')).toBe(false);
	});

	it('masih toleran bila terakhir tercatat kemarin', () => {
		expect(streakPutus({ lastSuccess: '2026-12-05' }, '2026-12-06')).toBe(false);
	});

	it('putus bila sudah melewatkan satu hari penuh', () => {
		expect(streakPutus({ lastSuccess: '2026-12-04' }, '2026-12-06')).toBe(true);
	});
});
