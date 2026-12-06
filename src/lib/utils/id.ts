export function buatId(prefix = 'id'): string {
	const cryptoObj = typeof globalThis.crypto !== 'undefined' ? globalThis.crypto : undefined;
	const acak =
		cryptoObj && typeof cryptoObj.randomUUID === 'function'
			? cryptoObj.randomUUID()
			: Math.random().toString(36).slice(2) + Date.now().toString(36);
	return `${prefix}_${acak}`;
}
