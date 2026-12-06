import { round } from './number';
import type { BmiCategory } from './types';

export function hitungBmi(beratKg: number, tinggiCm: number): number {
	const meter = tinggiCm / 100;
	if (meter <= 0 || beratKg <= 0) return 0;
	return round(beratKg / (meter * meter), 1);
}

export function kategoriBmi(bmi: number): BmiCategory {
	if (bmi < 18.5) return { key: 'kurus', label: 'Kurus' };
	if (bmi < 25) return { key: 'normal', label: 'Normal' };
	if (bmi < 30) return { key: 'overweight', label: 'Overweight' };
	return { key: 'obesitas', label: 'Obesitas' };
}
