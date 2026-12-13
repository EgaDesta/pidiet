import { json } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } from '$app/env/private';
import type { RequestHandler } from './$types';

const BUCKET = 'progres';

export const POST: RequestHandler = async ({ request }) => {
	if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
		return json({ ok: false, error: 'Supabase belum dikonfigurasi.' }, { status: 503 });
	}

	let fd: FormData;
	try {
		fd = await request.formData();
	} catch {
		return json({ ok: false, error: 'Body tidak valid.' }, { status: 400 });
	}

	const file = fd.get('foto');
	if (!(file instanceof File) || file.size === 0) {
		return json({ ok: false, error: 'Foto wajib diisi.' }, { status: 400 });
	}

	const tanggalRaw = String(fd.get('tanggal') ?? '');
	const tanggal = /^\d{4}-\d{2}-\d{2}$/.test(tanggalRaw)
		? tanggalRaw
		: new Date().toISOString().slice(0, 10);
	const idRaw = String(fd.get('id') ?? '');
	const id = /^[a-zA-Z0-9_-]{1,64}$/.test(idRaw) ? idRaw : crypto.randomUUID();
	const ext = file.type === 'image/png' ? 'png' : 'jpg';
	const path = `${tanggal}/${id}.${ext}`;

	try {
		const client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
			auth: { persistSession: false }
		});
		const buffer = await file.arrayBuffer();
		const { error } = await client.storage
			.from(BUCKET)
			.upload(path, buffer, { contentType: file.type || 'image/jpeg', upsert: true });
		if (error) return json({ ok: false, error: error.message }, { status: 500 });

		const { data } = client.storage.from(BUCKET).getPublicUrl(path);
		return json({ ok: true, path, url: data.publicUrl });
	} catch {
		return json({ ok: false, error: 'Gagal mengunggah foto.' }, { status: 502 });
	}
};
