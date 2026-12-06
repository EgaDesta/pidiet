import type { ExerciseLog } from '../db/schema';
import { kaloriOlahraga } from '../engine/met';

export const MET_BEBAN = 5;

export interface LatihanInput {
	met: number;
	durasiMenit: number;
	beratKg: number;
}

export function kaloriLatihan({ met, durasiMenit, beratKg }: LatihanInput): number {
	return kaloriOlahraga(met, beratKg, durasiMenit);
}

export function totalBakar(logs: ExerciseLog[]): number {
	return logs.reduce((total, log) => total + (log.kalori || 0), 0);
}
