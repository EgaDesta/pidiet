import { json } from '@sveltejs/kit';
import { DISCORD_WEBHOOK_URL } from '$app/env/private';
import type { RequestHandler } from './$types';

type JenisAlert = 'feedback' | 'streak';

const JEDA_MS = 60_000;
const batas = new Map<string, number>();

function isJenisAlert(nilai: unknown): nilai is JenisAlert {
	return nilai === 'feedback' || nilai === 'streak';
}

function ambilIp(request: Request): string {
	const forwarded = request.headers.get('x-forwarded-for');
	if (forwarded) return forwarded.split(',')[0]?.trim() ?? 'lokal';
	return request.headers.get('x-real-ip') ?? 'lokal';
}

function bersihkanBatas(sekarang: number): void {
	if (batas.size <= 500) return;
	for (const [kunci, waktu] of batas) {
		if (sekarang - waktu > JEDA_MS) batas.delete(kunci);
	}
}

export const GET: RequestHandler = () => {
	return json({ ok: true, configured: Boolean(DISCORD_WEBHOOK_URL) });
};

export const POST: RequestHandler = async ({ request }) => {
	const webhook = DISCORD_WEBHOOK_URL;
	if (!webhook) {
		return json({ ok: false, error: 'Webhook Discord belum diset.' }, { status: 503 });
	}

	let data: unknown;
	try {
		data = await request.json();
	} catch {
		return json({ ok: false, error: 'Body tidak valid.' }, { status: 400 });
	}

	if (typeof data !== 'object' || data === null) {
		return json({ ok: false, error: 'Body tidak valid.' }, { status: 400 });
	}

	const body = data as Record<string, unknown>;
	const jenis = body.jenis;
	if (!isJenisAlert(jenis)) {
		return json({ ok: false, error: 'Jenis alert tidak dikenal.' }, { status: 400 });
	}

	if (typeof body.pesan !== 'string') {
		return json({ ok: false, error: 'Pesan wajib berupa teks.' }, { status: 400 });
	}

	const teks = body.pesan.trim().slice(0, 1500);
	if (!teks) {
		return json({ ok: false, error: 'Pesan tidak boleh kosong.' }, { status: 400 });
	}

	const kunci = `${ambilIp(request)}:${jenis}`;
	const sekarang = Date.now();
	if (sekarang - (batas.get(kunci) ?? 0) < JEDA_MS) {
		return json({ ok: false, error: 'Terlalu sering, coba lagi nanti.' }, { status: 429 });
	}
	batas.set(kunci, sekarang);
	bersihkanBatas(sekarang);

	const judul = jenis === 'feedback' ? 'ðŸ’Œ Pesan untuk Sayang' : 'ðŸ’” Streak putus';

	try {
		const respons = await fetch(webhook, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({
				username: 'FITTIA',
				content: `**${judul}**\n${teks}`,
				allowed_mentions: { parse: [] }
			})
		});

		if (!respons.ok) {
			return json({ ok: false, error: 'Discord menolak pesan.' }, { status: 502 });
		}
	} catch {
		return json({ ok: false, error: 'Gagal menghubungi Discord.' }, { status: 502 });
	}

	return json({ ok: true });
};

