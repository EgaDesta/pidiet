import type { ReminderSettings, Streak } from '../db/schema';
import { geserTanggal } from '../utils/date';

export type SlotMakan = 'sarapan' | 'snack_pagi' | 'makan_siang' | 'snack_sore' | 'makan_malam';

export const SLOT_MAKAN: readonly SlotMakan[] = [
	'sarapan',
	'snack_pagi',
	'makan_siang',
	'snack_sore',
	'makan_malam'
];

export const LABEL_SLOT: Record<SlotMakan, string> = {
	sarapan: 'sarapan',
	snack_pagi: 'snack pagi',
	makan_siang: 'makan siang',
	snack_sore: 'snack sore',
	makan_malam: 'makan malam'
};

export interface SlotJatuhTempo {
	slot: SlotMakan;
	jam: string;
}

export function menitDariJam(jam: string): number | null {
	const cocok = /^(\d{1,2}):(\d{2})$/.exec(jam.trim());
	if (!cocok) return null;

	const jamAngka = Number(cocok[1]);
	const menitAngka = Number(cocok[2]);
	if (jamAngka < 0 || jamAngka > 23) return null;
	if (menitAngka < 0 || menitAngka > 59) return null;

	return jamAngka * 60 + menitAngka;
}

export function slotJatuhTempo(
	reminder: ReminderSettings,
	sekarang: Date,
	toleransiMenit = 60
): SlotJatuhTempo | null {
	const sekarangMenit = sekarang.getHours() * 60 + sekarang.getMinutes();
	let hasil: SlotJatuhTempo | null = null;
	let menitHasil = -1;

	for (const slot of SLOT_MAKAN) {
		const jam = reminder[slot];
		const menit = menitDariJam(jam);
		if (menit === null) continue;

		const selisih = sekarangMenit - menit;
		if (selisih < 0 || selisih > toleransiMenit) continue;
		if (menit > menitHasil) {
			menitHasil = menit;
			hasil = { slot, jam };
		}
	}

	return hasil;
}

export function streakPutus(
	sebelumnya: Pick<Streak, 'lastSuccess'> | undefined,
	hariIni: string
): boolean {
	if (!sebelumnya?.lastSuccess) return false;
	return sebelumnya.lastSuccess < geserTanggal(hariIni, -1);
}
