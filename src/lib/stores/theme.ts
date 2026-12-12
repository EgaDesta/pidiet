import { writable } from 'svelte/store';

export type Theme = 'light' | 'dark';

const KEY = 'fittia:theme';

function getInitial(): Theme {
	if (typeof localStorage === 'undefined') return 'light';
	const v = localStorage.getItem(KEY);
	if (v === 'dark' || v === 'light') return v;
	return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function apply(theme: Theme) {
	if (typeof document === 'undefined') return;
	document.documentElement.classList.toggle('dark', theme === 'dark');
	const meta = document.querySelector('meta[name="theme-color"]');
	if (meta) meta.setAttribute('content', theme === 'dark' ? '#1D1D1B' : '#FFD000');
}

function createTheme() {
	const initial = getInitial();
	const { subscribe, set, update } = writable<Theme>(initial);
	return {
		subscribe,
		init() {
			const t = getInitial();
			set(t);
			apply(t);
		},
		setTheme(t: Theme) {
			localStorage.setItem(KEY, t);
			set(t);
			apply(t);
		},
		toggle() {
			update((t) => {
				const n: Theme = t === 'dark' ? 'light' : 'dark';
				localStorage.setItem(KEY, n);
				apply(n);
				return n;
			});
		}
	};
}

export const theme = createTheme();
