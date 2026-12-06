import { clamp, round } from './number';
import type { MacroResult } from './types';

export interface MacroInput {
	kalori: number;
	beratKg: number;
	proteinPerKg?: number;
	lemakPerKg?: number;
}

export function hitungMakro({
	kalori,
	beratKg,
	proteinPerKg = 2.0,
	lemakPerKg = 0.8
}: MacroInput): MacroResult {
	const lemakPerKgAman = Math.max(0.5, lemakPerKg);
	const protein = Math.round(proteinPerKg * beratKg);
	const lemak = Math.round(lemakPerKgAman * beratKg);
	const karbo = Math.max(0, Math.round((kalori - protein * 4 - lemak * 9) / 4));
	const serat = clamp(Math.round(kalori * 0.014), 25, 40);

	return {
		protein,
		lemak,
		karbo,
		serat,
		proteinPerKg,
		lemakPerKg: round(lemakPerKgAman, 2)
	};
}
