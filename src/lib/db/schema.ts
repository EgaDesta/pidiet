import type { DBSchema } from 'idb';
import type { ActivityLevel, Gender, Phase } from '../engine/types';

export type WaktuMakan = 'sarapan' | 'snack_pagi' | 'makan_siang' | 'snack_sore' | 'makan_malam';

export interface Profil {
	id: 1;
	nama: string;
	panggilan: string;
	gender: Gender;
	usia: number;
	tb: number;
	bbAwal: number;
	bbTarget: number;
	aktivitas: ActivityLevel;
	fase: Phase;
	defisit: number;
	consentMonitoring: boolean;
	consentAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface MealItem {
	foodId?: string;
	nama: string;
	kalori: number;
	protein: number;
	karbo: number;
	lemak: number;
	serat: number;
	porsi: number;
	unit?: 'g' | 'ml';
}

export interface MealLog {
	id: string;
	tanggal: string;
	waktu: WaktuMakan;
	items: MealItem[];
	totalKalori: number;
	totalProtein: number;
	synced: boolean;
	updatedAt: string;
}

export interface ExerciseLog {
	id: string;
	tanggal: string;
	tipe: 'cardio' | 'beban';
	aktivitas: string;
	met: number;
	durasiMenit: number;
	kalori: number;
	sets?: number;
	reps?: number;
	beban?: number;
	rpe?: number;
	synced: boolean;
	updatedAt: string;
}

export interface BbLog {
	id: string;
	tanggal: string;
	bb: number;
	synced: boolean;
	updatedAt: string;
}

export interface UkurLog {
	id: string;
	tanggal: string;
	pinggang?: number;
	pinggul?: number;
	lengan?: number;
	paha?: number;
	synced: boolean;
	updatedAt: string;
}

export interface FotoLog {
	id: string;
	tanggal: string;
	blob: Blob;
	synced: boolean;
	storagePath?: string;
	updatedAt: string;
}

export interface Streak {
	id: 'streak';
	current: number;
	best: number;
	lastSuccess: string | null;
	synced: boolean;
	updatedAt: string;
}

export interface ReminderSettings {
	sarapan: string;
	snack_pagi: string;
	makan_siang: string;
	snack_sore: string;
	makan_malam: string;
	air: string;
	bb: string;
}

export interface Settings {
	id: 'settings';
	mode: 'simple' | 'lengkap';
	pin?: string;
	reminder: ReminderSettings;
	pushEnabled: boolean;
	olahragaMenambahBudget: boolean;
	dailySummaryDate: string | null;
	syncEnabled: boolean;
	syncMeta: {
		lastSync: string | null;
		lastSeen: string | null;
		device: string;
	};
}

export interface Message {
	id: string;
	fromRole: 'admin' | 'system' | 'discord' | 'user';
	body: string;
	createdAt: string;
	readAt: string | null;
}

export interface PidietDB extends DBSchema {
	profil: { key: number; value: Profil };
	mealLog: { key: string; value: MealLog; indexes: { 'by-tanggal': string } };
	exerciseLog: { key: string; value: ExerciseLog; indexes: { 'by-tanggal': string } };
	bbLog: { key: string; value: BbLog; indexes: { 'by-tanggal': string } };
	ukurLog: { key: string; value: UkurLog; indexes: { 'by-tanggal': string } };
	fotoLog: { key: string; value: FotoLog; indexes: { 'by-tanggal': string } };
	streak: { key: string; value: Streak };
	settings: { key: string; value: Settings };
	messages: { key: string; value: Message; indexes: { 'by-created': string } };
}
