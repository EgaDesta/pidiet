export interface ResepItem {
  nama: string;
  bahan: string[];
  langkah: string[];
  kalori?: number;
  protein?: number;
  kenapa: string;
}

export interface ResepResponse {
  ok: boolean;
  resep?: ResepItem[];
  error?: string;
  fallback?: boolean;
}

export async function mintaResepAI(payload: {
  bahan: string[];
  targetKalori?: number;
  preferensi?: string;
}): Promise<ResepResponse> {
  try {
    const r = await fetch('/api/resep', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = (await r.json()) as ResepResponse;
    if (!r.ok) return { ok: false, error: data.error || 'Gagal minta saran AI.' };
    return data;
  } catch {
    return { ok: false, error: 'Tidak bisa terhubung ke layanan AI.' };
  }
}
