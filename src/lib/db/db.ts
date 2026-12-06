import { openDB, type IDBPDatabase } from 'idb';
import type { PidietDB } from './schema';

export const DB_NAME = 'pidiet';
export const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PidietDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<PidietDB>> {
	if (typeof indexedDB === 'undefined') {
		throw new Error('IndexedDB tidak tersedia di lingkungan ini');
	}

	if (!dbPromise) {
		dbPromise = openDB<PidietDB>(DB_NAME, DB_VERSION, {
			upgrade(db) {
				db.createObjectStore('profil', { keyPath: 'id' });

				const meal = db.createObjectStore('mealLog', { keyPath: 'id' });
				meal.createIndex('by-tanggal', 'tanggal');

				const exercise = db.createObjectStore('exerciseLog', { keyPath: 'id' });
				exercise.createIndex('by-tanggal', 'tanggal');

				const bb = db.createObjectStore('bbLog', { keyPath: 'id' });
				bb.createIndex('by-tanggal', 'tanggal');

				const ukur = db.createObjectStore('ukurLog', { keyPath: 'id' });
				ukur.createIndex('by-tanggal', 'tanggal');

				const foto = db.createObjectStore('fotoLog', { keyPath: 'id' });
				foto.createIndex('by-tanggal', 'tanggal');

				db.createObjectStore('streak', { keyPath: 'id' });
				db.createObjectStore('settings', { keyPath: 'id' });

				const messages = db.createObjectStore('messages', { keyPath: 'id' });
				messages.createIndex('by-created', 'createdAt');
			}
		});
	}

	return dbPromise;
}
