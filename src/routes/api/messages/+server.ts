import { json } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, MESSAGES_API_SECRET } from '$app/env/private';
import type { RequestHandler } from './$types';

function sb() {
  const url = SUPABASE_URL;
  const key = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export const GET: RequestHandler = async ({ url }) => {
  const client = sb();
  if (!client) return json({ ok: false, error: 'Supabase belum dikonfigurasi.' }, { status: 503 });
  const since = url.searchParams.get('since');
  let q = client.from('messages').select('id,from_role,body,created_at,read_at').order('created_at', { ascending: false }).limit(50);
  if (since) q = q.gt('created_at', since);
  const { data, error } = await q;
  if (error) return json({ ok: false, error: error.message }, { status: 500 });
  const messages = (data ?? []).map((m: any) => ({ id: m.id, fromRole: m.from_role, body: m.body, createdAt: m.created_at, readAt: m.read_at }));
  const keyMode = SUPABASE_SERVICE_ROLE_KEY ? 'service' : 'anon';
  return json({ ok: true, messages, keyMode });
};

export const POST: RequestHandler = async ({ request }) => {
  const client = sb();
  if (!client) return json({ ok: false, error: 'Supabase belum dikonfigurasi.' }, { status: 503 });
  let body: any;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Body tidak valid.' }, { status: 400 }); }
  const text = typeof body?.body === 'string' ? body.body.trim().slice(0, 1500) : '';
  const rawRole = body?.fromRole;
  const fromRole = rawRole === 'admin' || rawRole === 'discord' || rawRole === 'user' ? rawRole : 'system';
  if (!text) return json({ ok: false, error: 'Pesan kosong.' }, { status: 400 });
  // simple shared-secret guard for write (optional)
  const required = MESSAGES_API_SECRET;
  if (required) {
    const got = request.headers.get('x-messages-secret');
    if (got !== required) return json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
  }
  const row = { id: body?.id ?? crypto.randomUUID(), from_role: fromRole, body: text, created_at: new Date().toISOString(), read_at: null };
  const { error } = await client.from('messages').insert(row);
  if (error) return json({ ok: false, error: error.message }, { status: 500 });
  return json({ ok: true, message: { id: row.id, fromRole: row.from_role, body: row.body, createdAt: row.created_at, readAt: row.read_at } });
};
