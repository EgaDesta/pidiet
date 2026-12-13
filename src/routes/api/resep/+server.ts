import { json } from '@sveltejs/kit';
import { GROQ_API_KEY, GROQ_MODEL } from '$app/env/private';

import type { RequestHandler } from './$types';

interface ResepItem { nama: string; bahan: string[]; langkah: string[]; kalori?: number; protein?: number; kenapa: string; }

function ambilJson(teks: string): ResepItem[] | null {
  const m = teks.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (!m) return null;
  try {
    const parsed = JSON.parse(m[0]);
    const arr = Array.isArray(parsed) ? parsed : parsed.resep;
    if (!Array.isArray(arr)) return null;
    return arr.slice(0, 4).map((r: any) => ({
      nama: String(r.nama ?? 'Menu'),
      bahan: Array.isArray(r.bahan) ? r.bahan.map(String).slice(0, 12) : [],
      langkah: Array.isArray(r.langkah) ? r.langkah.map(String).slice(0, 8) : [],
      kalori: typeof r.kalori === 'number' ? Math.round(r.kalori) : undefined,
      protein: typeof r.protein === 'number' ? Math.round(r.protein) : undefined,
      kenapa: String(r.kenapa ?? 'Menu simpel dan seimbang.')
    }));
  } catch { return null; }
}

export const POST: RequestHandler = async ({ request }) => {
  const apiKey = GROQ_API_KEY;
  if (!apiKey) return json({ ok: false, error: 'GROQ_API_KEY belum diset di server.' }, { status: 503 });

  let body: any;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Body tidak valid.' }, { status: 400 }); }
  const bahan = Array.isArray(body?.bahan) ? body.bahan.map(String).map((s:string)=>s.trim()).filter(Boolean).slice(0, 20) : [];
  if (bahan.length === 0) return json({ ok: false, error: 'Pilih minimal 1 bahan.' }, { status: 400 });
  const targetKalori = typeof body?.targetKalori === 'number' ? body.targetKalori : undefined;
  const preferensi = typeof body?.preferensi === 'string' ? body.preferensi.slice(0, 120) : '';

  const prompt = [
    'Buat 3 ide menu masakan rumahan Indonesia/simple untuk 1 porsi.',
    'Gunakan terutama bahan yang tersedia. Boleh tambah bumbu dasar umum (garam, bawang, merica, minyak sedikit).',
    'Fokus: simpel, tidak ribet, bernutrisi, cocok untuk diet sehat.',
    targetKalori ? `Perkiraan target kalori harian user: ${targetKalori} kcal (buat porsi wajar).` : '',
    preferensi ? `Preferensi: ${preferensi}` : '',
    `Bahan tersedia: ${bahan.join(', ')}`,
    'Balas HANYA JSON valid dengan bentuk: {"resep":[{"nama":"","bahan":[""],"langkah":[""],"kalori":0,"protein":0,"kenapa":""}]}'
  ].filter(Boolean).join('\n');

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: GROQ_MODEL || 'llama-3.1-8b-instant',
        temperature: 0.7,
        messages: [
          { role: 'system', content: 'Kamu ahli gizi praktis. Jawab ringkas dalam Bahasa Indonesia. Output harus JSON valid saja.' },
          { role: 'user', content: prompt }
        ]
      })
    });
    const data: any = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || 'Groq API error.';
      return json({ ok: false, error: msg }, { status: 502 });
    }
    const text = data?.choices?.[0]?.message?.content ?? '';
    const resep = ambilJson(text);
    if (!resep || resep.length === 0) return json({ ok: false, error: 'Jawaban AI tidak bisa dibaca.' }, { status: 502 });
    return json({ ok: true, resep });
  } catch {
    return json({ ok: false, error: 'Gagal menghubungi Groq.' }, { status: 502 });
  }
};
