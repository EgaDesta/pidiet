import type { Message } from '../db/schema';
import { ambilPesan, ambilSettings, simpanPesan, simpanSettings } from '../db/repo';

export async function tarikPesanDariServer(): Promise<Message[]> {
	try {
		const r = await fetch('/api/messages');
		const d = await r.json();
		if (!r.ok || !d?.ok || !Array.isArray(d.messages)) return await ambilPesan();
		const lokal = await ambilPesan();
		const ids = new Set(lokal.map((m) => m.id));
		for (const m of d.messages as Message[]) {
			if (!m?.id || ids.has(m.id) || !m.body) continue;
			await simpanPesan({
				id: m.id,
				fromRole: m.fromRole ?? 'admin',
				body: m.body,
				createdAt: m.createdAt ?? new Date().toISOString(),
				readAt: m.readAt ?? null
			});
		}
		const settings = await ambilSettings().catch(() => null);
		if (settings) {
			settings.syncMeta.lastSync = new Date().toISOString();
			await simpanSettings(settings);
		}
		return await ambilPesan();
	} catch {
		return await ambilPesan();
	}
}

export async function kirimPesanKeServer(
	body: string,
	fromRole: Message['fromRole'] = 'admin'
): Promise<boolean> {
	try {
		const r = await fetch('/api/messages', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ body, fromRole })
		});
		const d = await r.json().catch(() => null);
		return r.ok && Boolean(d?.ok);
	} catch {
		return false;
	}
}
