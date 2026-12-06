import { getDb } from './db';
import type { ExerciseLog, MealLog, Profil, Settings, WaktuMakan } from './schema';

export async function ambilProfil(): Promise<Profil | undefined> {
	const db = await getDb();
	return db.get('profil', 1);
}

export async function simpanProfil(profil: Profil): Promise<void> {
	const db = await getDb();
	await db.put('profil', profil);
}

export async function hapusProfil(): Promise<void> {
	const db = await getDb();
	await db.delete('profil', 1);
}

export function buatSettingsDefault(): Settings {
	const device = typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : 'unknown';

	return {
		id: 'settings',
		mode: 'simple',
		reminder: {
			sarapan: '07:00',
			snack_pagi: '10:00',
			makan_siang: '12:30',
			snack_sore: '15:30',
			makan_malam: '18:30',
			air: 'every_2h',
			bb: 'weekly'
		},
		pushEnabled: false,
		olahragaMenambahBudget: true,
		syncEnabled: false,
		syncMeta: {
			lastSync: null,
			lastSeen: null,
			device
		}
	};
}

export async function ambilSettings(): Promise<Settings> {
	const db = await getDb();
	const existing = await db.get('settings', 'settings');
	if (existing) return existing;
	const defaults = buatSettingsDefault();
	await db.put('settings', defaults);
	return defaults;
}

export async function simpanSettings(settings: Settings): Promise<void> {
	const db = await getDb();
	await db.put('settings', settings);
}

export async function ambilMealHari(tanggal: string): Promise<MealLog[]> {
	const db = await getDb();
	return db.getAllFromIndex('mealLog', 'by-tanggal', tanggal);
}

export async function ambilMeal(tanggal: string, waktu: WaktuMakan): Promise<MealLog | undefined> {
	const db = await getDb();
	return db.get('mealLog', `${tanggal}_${waktu}`);
}

export async function simpanMeal(log: MealLog): Promise<void> {
	const db = await getDb();
	await db.put('mealLog', log);
}

export async function hapusMeal(id: string): Promise<void> {
	const db = await getDb();
	await db.delete('mealLog', id);
}

export async function ambilExerciseHari(tanggal: string): Promise<ExerciseLog[]> {
	const db = await getDb();
	return db.getAllFromIndex('exerciseLog', 'by-tanggal', tanggal);
}

export async function simpanExercise(log: ExerciseLog): Promise<void> {
	const db = await getDb();
	await db.put('exerciseLog', log);
}

export async function hapusExercise(id: string): Promise<void> {
	const db = await getDb();
	await db.delete('exerciseLog', id);
}
