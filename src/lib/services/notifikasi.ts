const IKON = '/apple-touch-icon-180x180.png';

export function notifikasiDidukung(): boolean {
	return typeof window !== 'undefined' && 'Notification' in window;
}

export function izinNotifikasiDiberikan(): boolean {
	return notifikasiDidukung() && Notification.permission === 'granted';
}

export async function mintaIzinNotifikasi(): Promise<boolean> {
	if (!notifikasiDidukung()) return false;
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
	if (!izinNotifikasiDiberikan()) return false;

	const opsi = { body, icon: IKON, badge: '/favicon.ico' };

	try {
		if ('serviceWorker' in navigator) {
			const registrasi = await navigator.serviceWorker.getRegistration();
			if (registrasi) {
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
		// penyimpanan lokal tidak tersedia, abaikan
	}
}
