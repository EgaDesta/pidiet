import type { Food } from '../db/foods';
import type { MealItem, MealLog } from '../db/schema';
import { round } from '../engine/number';

export interface TotalGizi {
	kalori: number;
	protein: number;
	karbo: number;
	lemak: number;
	serat: number;
}

export const TOTAL_NOL: TotalGizi = { kalori: 0, protein: 0, karbo: 0, lemak: 0, serat: 0 };

export function skalaItem(food: Food, porsi: number): MealItem {
	const porsiAman = Math.max(0, porsi);
	const faktor = porsiAman / 100;
	return {
		foodId: food.id,
		nama: food.nama,
		porsi: porsiAman,
		unit: food.unit,
		kalori: round(food.kalori * faktor, 0),
		protein: round(food.protein * faktor, 1),
		karbo: round(food.karbo * faktor, 1),
		lemak: round(food.lemak * faktor, 1),
		serat: round(food.serat * faktor, 1)
	};
}

export function totalItems(items: MealItem[]): TotalGizi {
	let kalori = 0;
	let protein = 0;
	let karbo = 0;
	let lemak = 0;
	let serat = 0;

	for (const item of items) {
		kalori += item.kalori;
		protein += item.protein;
		karbo += item.karbo;
		lemak += item.lemak;
		serat += item.serat;
	}

	return {
		kalori: Math.round(kalori),
		protein: round(protein, 1),
		karbo: round(karbo, 1),
		lemak: round(lemak, 1),
		serat: round(serat, 1)
	};
}

export function totalHari(logs: MealLog[]): TotalGizi {
	return totalItems(logs.flatMap((log) => log.items));
}
