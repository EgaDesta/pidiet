# PIDIet Discord Bot (Fase 7 - Opsi A)

Forward pesan dari chat Discord kamu -> Supabase `messages` agar muncul di app pacar.

## Setup
1. Buat Discord Bot di Developer Portal, aktifkan MESSAGE CONTENT INTENT.
2. Invite bot ke server/channel kamu.
3. Buat tabel Supabase `messages` + bucket foto: jalankan `supabase/messages.sql` di SQL Editor (sudah termasuk kolom `from_role` dengan role `admin/system/discord/user` dan bucket `progres`).
4. Isi env (jangan commit): `DISCORD_BOT_TOKEN`, `DISCORD_CHANNEL_ID` (opsional), `DISCORD_ADMIN_USER_ID` (id discord kamu), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
5. Install dep & jalankan:
```bash
npm i discord.js @supabase/supabase-js
node --env-file=.env bot/index.mjs
```

Kirim pesan di channel: `!pesan Halo sayang` (atau plain text jika channel khusus).
Bot bereaksi ✅ saat tersimpan.
