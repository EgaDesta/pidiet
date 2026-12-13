// Bot Discord sederhana: forward pesan dari kamu (Discord) -> Supabase messages
// Jalankan: node bot/index.mjs (env: DISCORD_BOT_TOKEN, DISCORD_CHANNEL_ID, DISCORD_ADMIN_USER_ID, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { createClient } from '@supabase/supabase-js';

const {
  DISCORD_BOT_TOKEN,
  DISCORD_CHANNEL_ID,
  DISCORD_ADMIN_USER_ID,
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY
} = process.env;

if (!DISCORD_BOT_TOKEN || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Env bot belum lengkap.');
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.DirectMessages],
  partials: [Partials.Channel]
});

client.once('ready', () => console.log('Bot siap sebagai', client.user?.tag));

client.on('messageCreate', async (msg) => {
  try {
    if (msg.author.bot) return;
    if (DISCORD_ADMIN_USER_ID && msg.author.id !== DISCORD_ADMIN_USER_ID) return;
    if (DISCORD_CHANNEL_ID && msg.channelId !== DISCORD_CHANNEL_ID) return;
    const body = (msg.content || '').trim();
    if (!body) return;
    // perintah khusus: !pesan <teks>
    const text = body.startsWith('!pesan') ? body.replace(/^!pesan\s*/, '').trim() : body;
    if (!text) return;
    const row = {
      id: crypto.randomUUID(),
      from_role: 'admin',
      body: text.slice(0, 1500),
      created_at: new Date().toISOString(),
      read_at: null
    };
    const { error } = await sb.from('messages').insert(row);
    if (error) {
      console.error('Gagal simpan pesan:', error.message);
      await msg.react('❌').catch(()=>{});
    } else {
      await msg.react('✅').catch(()=>{});
    }
  } catch (e) {
    console.error(e);
  }
});

client.login(DISCORD_BOT_TOKEN);
