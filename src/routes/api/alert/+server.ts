import { json } from '@sveltejs/kit';
import { DISCORD_WEBHOOK_URL, DISCORD_CHAT_WEBHOOK_URL } from '$app/env/private';

import type { RequestHandler } from './$types';

type JenisAlert = 'feedback' | 'chat' | 'streak' | 'meal' | 'exercise' | 'weight' | 'photo' | 'daily';

const JEDA_MS = 30_000;
const batas = new Map<string, number>();

const JUDUL: Record<JenisAlert, string> = {
	feedback: '💛 Pesan untuk Sayang',
	chat: '💬 Pesan dari Sayang',
	streak: '🔥 Update streak',
	meal: '🍽️ Update makan',
	exercise: '🏃 Update olahraga',
	weight: '⚖️ Update berat/ukuran',
	photo: '📸 Update foto progres',
	daily: '📊 Ringkasan harian'
};

function isJenisAlert(nilai: unknown): nilai is JenisAlert {
	return (
		nilai === 'feedback' ||
		nilai === 'chat' ||
		nilai === 'streak' ||
		nilai === 'meal' ||
		nilai === 'exercise' ||
		nilai === 'weight' ||
		nilai === 'photo' ||
		nilai === 'daily'
	);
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

async function bacaPayload(request: Request): Promise<{ jenis?: unknown; pesan?: unknown; foto?: File | null }> {
	const ct = request.headers.get('content-type') ?? '';
	if (ct.includes('multipart/form-data')) {
		const fd = await request.formData();
		const foto = fd.get('foto');
		return {
			jenis: fd.get('jenis'),
			pesan: fd.get('pesan'),
			foto: foto instanceof File ? foto : null
		};
	}
	const data = (await request.json()) as Record<string, unknown>;
	return { jenis: data.jenis, pesan: data.pesan, foto: null };
}

export const GET: RequestHandler = () => {
	return json({
		ok: true,
		configured: Boolean(DISCORD_WEBHOOK_URL),
		chatConfigured: Boolean(DISCORD_CHAT_WEBHOOK_URL || DISCORD_WEBHOOK_URL)
	});
};

export const POST: RequestHandler = async ({ request }) => {
	let payload: { jenis?: unknown; pesan?: unknown; foto?: File | null };
	try {
		payload = await bacaPayload(request);
	} catch {
		return json({ ok: false, error: 'Body tidak valid.' }, { status: 400 });
	}

	const jenis = payload.jenis;
	if (!isJenisAlert(jenis)) {
		return json({ ok: false, error: 'Jenis alert tidak dikenal.' }, { status: 400 });
	}

	const webhook = jenis === 'chat' ? DISCORD_CHAT_WEBHOOK_URL || DISCORD_WEBHOOK_URL : DISCORD_WEBHOOK_URL;
	if (!webhook) {
		return json({ ok: false, error: 'Webhook Discord belum diset.' }, { status: 503 });
	}
	if (typeof payload.pesan !== 'string') {
		return json({ ok: false, error: 'Pesan wajib berupa teks.' }, { status: 400 });
	}

	const teks = payload.pesan.trim().slice(0, 1800);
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

	const content = `**${JUDUL[jenis]}**\n${teks}`;

	try {
		let respons: Response;
		if (payload.foto && payload.foto.size > 0) {
			const fd = new FormData();
			fd.set('payload_json', JSON.stringify({
				username: 'PIDIet',
				content,
				allowed_mentions: { parse: [] }
			}));
			const nama = payload.foto.name || 'foto.jpg';
			fd.set('files[0]', payload.foto, nama);
			respons = await fetch(webhook, { method: 'POST', body: fd });
		} else {
			respons = await fetch(webhook, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ username: 'PIDIet', content, allowed_mentions: { parse: [] } })
			});
		}
		if (!respons.ok) {
			return json({ ok: false, error: 'Discord menolak pesan.' }, { status: 502 });
		}
	} catch {
		return json({ ok: false, error: 'Gagal menghubungi Discord.' }, { status: 502 });
	}

	return json({ ok: true });
};
