-- Tabel pesan 2-arah untuk PIDIet (app <-> Discord bot)
-- Jalankan di Supabase Studio -> SQL Editor -> New query -> Run.
-- Akses hanya lewat server route /api/messages dan bot/ memakai service_role key.

create table if not exists public.messages (
  id text primary key,
  from_role text not null check (from_role in ('admin', 'system', 'discord', 'user')),
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz null
);

create index if not exists messages_created_at_idx
  on public.messages (created_at desc);

-- Pastikan constraint role mendukung 'user' (untuk pesan dari pacar lewat app).
alter table public.messages drop constraint if exists messages_from_role_check;
alter table public.messages add constraint messages_from_role_check
  check (from_role in ('admin', 'system', 'discord', 'user'));

-- RLS aktif tanpa policy = akses hanya via service_role (aman, server-only).
alter table public.messages enable row level security;

-- ===== Bucket Supabase Storage untuk foto progres (public) =====
insert into storage.buckets (id, name, public)
values ('progres', 'progres', true)
on conflict (id) do update set public = true;

-- Opsional bila memakai anon key (jangan aktifkan kalau pakai opsi server-only A):
-- create policy "messages_select_anon" on public.messages for select to anon using (true);
-- create policy "messages_insert_anon" on public.messages for insert to anon with check (true);
