function pad(n: number): string {
	return String(n).padStart(2, '0');
}

export function tanggalKey(date: Date): string {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(): string {
	return tanggalKey(new Date());
}

export function parseTanggal(key: string): Date {
	const [y, m, d] = key.split('-').map(Number);
	return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function geserTanggal(key: string, deltaHari: number): string {
	const date = parseTanggal(key);
	date.setDate(date.getDate() + deltaHari);
	return tanggalKey(date);
}

export function formatTanggal(key: string): string {
	return new Intl.DateTimeFormat('id-ID', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	}).format(parseTanggal(key));
}

export function isHariIni(key: string): boolean {
	return key === todayKey();
}

export function formatTanggalPendek(key: string): string {
	return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(
		parseTanggal(key)
	);
}
