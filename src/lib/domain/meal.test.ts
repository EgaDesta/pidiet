import { describe, expect, it } from 'vitest';
import { FOODS, type Food } from '../db/foods';
import type { MealLog } from '../db/schema';
import { skalaItem, totalHari, totalItems, TOTAL_NOL } from './meal';

function food(id: string): Food {
	const found = FOODS.find((f) => f.id === id);
	if (!found) throw new Error(`Makanan ${id} tidak ditemukan`);
	return found;
}

const nasi = food('nasi-putih');
const telur = food('telur-rebus');

describe('skalaItem', () => {
	it('menskalakan nilai gizi sesuai porsi', () => {
		const item = skalaItem(nasi, 150);
		expect(item.foodId).toBe('nasi-putih');
		expect(item.porsi).toBe(150);
		expect(item.unit).toBe('g');
		expect(item.kalori).toBe(195);
		expect(item.protein).toBe(4.1);
		expect(item.karbo).toBe(42);
		expect(item.lemak).toBe(0.5);
		expect(item.serat).toBe(0.6);
	});

	it('tidak menghasilkan nilai negatif', () => {
		const item = skalaItem(nasi, -50);
		expect(item.kalori).toBe(0);
		expect(item.porsi).toBe(0);
	});
});

describe('totalItems', () => {
	it('menjumlahkan gizi semua item', () => {
		const items = [skalaItem(nasi, 150), skalaItem(telur, 60)];
		const total = totalItems(items);
		expect(total.kalori).toBe(288);
		expect(total.protein).toBe(11.9);
		expect(total.karbo).toBe(42.7);
	});

	it('mengembalikan nol untuk daftar kosong', () => {
		expect(totalItems([])).toEqual(TOTAL_NOL);
	});
});

describe('totalHari', () => {
	it('menggabungkan item dari beberapa log', () => {
		const logs = [
			{
				id: 'a',
				tanggal: '2026-12-06',
				waktu: 'sarapan',
				items: [skalaItem(nasi, 150)],
				totalKalori: 195,
				totalProtein: 4.1,
				synced: false,
				updatedAt: ''
			},
			{
				id: 'b',
				tanggal: '2026-12-06',
				waktu: 'makan_siang',
				items: [skalaItem(telur, 60)],
				totalKalori: 93,
				totalProtein: 7.8,
				synced: false,
				updatedAt: ''
			}
		] satisfies MealLog[];
		const total = totalHari(logs);
		expect(total.kalori).toBe(288);
		expect(total.protein).toBe(11.9);
	});
});
