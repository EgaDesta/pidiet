import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import vercel from '@sveltejs/adapter-vercel';
import node from '@sveltejs/adapter-node';
import { withPwa } from '@vite-pwa/sveltekit';

// adapater-vercel butuh symlink (butuh admin di Windows), jadi pakai node saat build lokal.
// Vercel men-set env VERCEL=1 sehingga adapter-vercel yang dipakai.
const adapter = process.env.VERCEL ? vercel() : node();

export default defineConfig({
	plugins: [
		tailwindcss(),
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter
			},
			{
				registerType: 'autoUpdate',
				includeAssets: ['favicon.ico', 'logo.svg', 'apple-touch-icon-180x180.png'],
				manifest: {
					id: '/',
					name: 'PIDIet',
					short_name: 'PIDIet',
					description: 'Dietmu, ditemani.',
					start_url: '/',
					scope: '/',
					display: 'standalone',
					background_color: '#F7F6F2',
					theme_color: '#FFD000',
					orientation: 'portrait',
					lang: 'id',
					icons: [
						{ src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
						{ src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
						{ src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
						{
							src: 'maskable-icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
				},
				generateSW: {
					globPatterns: ['**/*.{js,css,html}'],
					globStrict: false,
					cleanupOutdatedCaches: true
				}
			}
		)
	],
	test: {
		expect: { requireAssertions: true },
		passWithNoTests: true,
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});

