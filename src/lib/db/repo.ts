import { getDb } from './db';
import type {
	BbLog,
	ExerciseLog,
	FotoLog,
	MealLog,
	Message,
	Profil,
	Settings,
	Streak,
	UkurLog,
	WaktuMakan
} from './schema';
import { buatId } from '../utils/id';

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
		dailySummaryDate: null,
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
	if (existing) {
		// migrasi ringan untuk field baru
		const merged: Settings = { ...buatSettingsDefault(), ...existing, syncMeta: { ...buatSettingsDefault().syncMeta, ...existing.syncMeta } };
		if (merged.dailySummaryDate !== existing.dailySummaryDate) {
			await db.put('settings', merged);
		}
		return merged;
	}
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

export async function ambilSemuaMeal(): Promise<MealLog[]> {
	const db = await getDb();
	return db.getAll('mealLog');
}

export async function ambilBbLog(): Promise<BbLog[]> {
	const db = await getDb();
	return db.getAll('bbLog');
}

export async function simpanBb(log: BbLog): Promise<void> {
	const db = await getDb();
	await db.put('bbLog', log);
}

export async function hapusBb(id: string): Promise<void> {
	const db = await getDb();
	await db.delete('bbLog', id);
}

export async function ambilUkurLog(): Promise<UkurLog[]> {
	const db = await getDb();
	return db.getAll('ukurLog');
}

export async function simpanUkur(log: UkurLog): Promise<void> {
	const db = await getDb();
	await db.put('ukurLog', log);
}

export async function ambilFotoLog(): Promise<FotoLog[]> {
	const db = await getDb();
	return db.getAll('fotoLog');
}

export async function simpanFoto(log: FotoLog): Promise<void> {
	const db = await getDb();
	await db.put('fotoLog', log);
}

export async function hapusFoto(id: string): Promise<void> {
	const db = await getDb();
	await db.delete('fotoLog', id);
}

export async function ambilPesan(): Promise<Message[]> {
	const db = await getDb();
	const semua = await db.getAllFromIndex('messages', 'by-created');
	return semua.slice().reverse();
}

export async function kirimPesan(
	body: string,
	fromRole: Message['fromRole'] = 'admin'
): Promise<Message> {
	const pesan: Message = {
		id: buatId('pesan'),
		fromRole,
		body: body.trim(),
		createdAt: new Date().toISOString(),
		readAt: null
	};
	const db = await getDb();
	await db.put('messages', pesan);
	return pesan;
}

export async function simpanPesan(pesan: Message): Promise<void> {
	const db = await getDb();
	await db.put('messages', pesan);
}

export async function tandaiPesanDibaca(id: string): Promise<void> {
	const db = await getDb();
	const pesan = await db.get('messages', id);
	if (!pesan || pesan.readAt) return;
	await db.put('messages', { ...pesan, readAt: new Date().toISOString() });
}

export async function hapusPesan(id: string): Promise<void> {
	const db = await getDb();
	await db.delete('messages', id);
}

export async function ambilStreak(): Promise<Streak | undefined> {
	const db = await getDb();
	return db.get('streak', 'streak');
}

export async function simpanStreak(streak: Streak): Promise<void> {
	const db = await getDb();
	await db.put('streak', streak);
}
