import type { Message } from '../db/schema';

export type WaktuHari = 'pagi' | 'siang' | 'malam';

export const PESAN_FALLBACK: Record<WaktuHari, string> = {
	pagi: 'Selamat pagii sayanggg. Mulai hari pelan-pelan ya, sarapan duluu 💕',
	siang: 'Makan siang jangan lupaa, istirahat jugaa yaa 💕',
	malam: 'Makasihh harii inii. Kamuu hebatt, stirahat yang cukupp, Lovee uu 💕'
};

export interface RingkasanPesan {
	pesan: Message | null;
	teks: string;
	belumDibaca: number;
	baru: boolean;
}

export function waktuHari(jam: number): WaktuHari {
	if (jam < 11) return 'pagi';
	if (jam < 18) return 'siang';
	return 'malam';
}

export function ringkasanPesan(pesan: Message[], jam: number): RingkasanPesan {
	const urut = [...pesan].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	const belum = urut.filter((item) => !item.readAt);
	const tampil = belum[0] ?? urut[0] ?? null;

	return {
		pesan: tampil,
		teks: tampil?.body ?? PESAN_FALLBACK[waktuHari(jam)],
		belumDibaca: belum.length,
		baru: Boolean(tampil && !tampil.readAt)
	};
}
