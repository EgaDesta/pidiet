import { writable } from 'svelte/store';

export type ToastKind = 'info' | 'success';

export interface ToastData {
	id: number;
	message: string;
	kind: ToastKind;
}

export const toast = writable<ToastData | null>(null);

let timer: ReturnType<typeof setTimeout> | undefined;

export function showToast(message: string, kind: ToastKind = 'info', ms = 2800): void {
	toast.set({ id: Date.now(), message, kind });
	if (timer) clearTimeout(timer);
	timer = setTimeout(() => toast.set(null), ms);
}
