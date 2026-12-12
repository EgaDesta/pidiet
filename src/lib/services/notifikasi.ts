const IKON = '/apple-touch-icon-180x180.png';

export type AlasanNotif = 'ok' | 'unsupported' | 'insecure' | 'denied' | 'default' | 'unavailable';

export function notifikasiDidukung(): boolean {
	return typeof window !== 'undefined' && 'Notification' in window && window.isSecureContext;
}

export function alasanNotif(): AlasanNotif {
	if (typeof window === 'undefined') return 'unavailable';
	if (!window.isSecureContext) return 'insecure';
	if (!('Notification' in window)) return 'unsupported';
	if (Notification.permission === 'granted') return 'ok';
	if (Notification.permission === 'denied') return 'denied';
	return 'default';
}

export function izinNotifikasiDiberikan(): boolean {
	return alasanNotif() === 'ok';
}

export async function mintaIzinNotifikasi(): Promise<boolean> {
	if (typeof window === 'undefined' || !window.isSecureContext || !('Notification' in window))
		return false;
	if (Notification.permission === 'granted') return true;
	if (Notification.permission === 'denied') return false;
	try {
		const hasil = await Notification.requestPermission();
		return hasil === 'granted';
	} catch {
		return false;
	}
}

export async function tampilkanNotifikasi(judul: string, body: string): Promise<boolean> {
	if (alasanNotif() !== 'ok') return false;
	const opsi = { body, icon: IKON, badge: IKON, tag: 'pidiet-reminder' };
	try {
		if ('serviceWorker' in navigator) {
			const registrasi =
				(await navigator.serviceWorker.getRegistration()) ??
				(await Promise.race([
					navigator.serviceWorker.ready,
					new Promise<undefined>((r) => setTimeout(() => r(undefined), 1200))
				]));
			if (registrasi && 'showNotification' in registrasi) {
				await registrasi.showNotification(judul, opsi);
				return true;
			}
		}
	} catch {
		// lanjut ke Notification biasa
	}
	try {
		new Notification(judul, opsi);
		return true;
	} catch {
		return false;
	}
}

export function sudahDiingatkan(kunci: string): boolean {
	try {
		return localStorage.getItem(kunci) === '1';
	} catch {
		return false;
	}
}

export function tandaiDiingatkan(kunci: string): void {
	try {
		localStorage.setItem(kunci, '1');
	} catch {
		// abaikan
	}
}
