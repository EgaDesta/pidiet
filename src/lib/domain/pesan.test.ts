import { describe, expect, it } from 'vitest';
import type { Message } from '../db/schema';
import { PESAN_FALLBACK, ringkasanPesan, waktuHari } from './pesan';

function pesan(id: string, createdAt: string, readAt: string | null = null): Message {
	return { id, fromRole: 'admin', body: `isi ${id}`, createdAt, readAt };
}

describe('waktuHari', () => {
	it('membagi pagi, siang, dan malam', () => {
		expect(waktuHari(6)).toBe('pagi');
		expect(waktuHari(10)).toBe('pagi');
		expect(waktuHari(11)).toBe('siang');
		expect(waktuHari(17)).toBe('siang');
		expect(waktuHari(18)).toBe('malam');
	});
});

describe('ringkasanPesan', () => {
	it('memprioritaskan pesan terbaru yang belum dibaca', () => {
		const hasil = ringkasanPesan(
			[
				pesan('lama', '2026-12-01T08:00:00.000Z'),
				pesan('baru', '2026-12-03T08:00:00.000Z', '2026-12-03T09:00:00.000Z')
			],
			8
		);
		expect(hasil.pesan?.id).toBe('lama');
		expect(hasil.baru).toBe(true);
		expect(hasil.belumDibaca).toBe(1);
	});

	it('menampilkan pesan terbaru jika semua sudah dibaca', () => {
		const hasil = ringkasanPesan(
			[
				pesan('lama', '2026-12-01T08:00:00.000Z', '2026-12-01T09:00:00.000Z'),
				pesan('baru', '2026-12-03T08:00:00.000Z', '2026-12-03T09:00:00.000Z')
			],
			8
		);
		expect(hasil.pesan?.id).toBe('baru');
		expect(hasil.baru).toBe(false);
		expect(hasil.belumDibaca).toBe(0);
	});

	it('memakai pesan fallback sesuai waktu bila kosong', () => {
		expect(ringkasanPesan([], 7).teks).toBe(PESAN_FALLBACK.pagi);
		expect(ringkasanPesan([], 13).teks).toBe(PESAN_FALLBACK.siang);
		expect(ringkasanPesan([], 20).teks).toBe(PESAN_FALLBACK.malam);
		expect(ringkasanPesan([], 20).pesan).toBeNull();
	});
});
