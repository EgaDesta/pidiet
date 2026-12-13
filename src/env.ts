import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DISCORD_WEBHOOK_URL: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	},
	DISCORD_CHAT_WEBHOOK_URL: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	},
	GROQ_API_KEY: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	},
	GROQ_MODEL: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value || 'llama-3.1-8b-instant'
	},
	SUPABASE_URL: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	},
	SUPABASE_SERVICE_ROLE_KEY: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	},
	SUPABASE_ANON_KEY: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	},
	MESSAGES_API_SECRET: {
		public: false,
		static: false,
		schema: (value: string | undefined) => value
	}
});
