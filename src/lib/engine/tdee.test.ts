import { describe, expect, it } from 'vitest';
import { FAKTOR_AKTIVITAS, hitungTdee } from './tdee';

describe('hitungTdee', () => {
	it('mengalikan BMR dengan faktor aktivitas', () => {
		expect(hitungTdee(1314, 'sedentary')).toBe(1577);
		expect(hitungTdee(1314, 'sedang')).toBe(2037);
	});

	it('memakai faktor sesuai PRD', () => {
		expect(FAKTOR_AKTIVITAS).toEqual({
			sedentary: 1.2,
			ringan: 1.375,
			sedang: 1.55,
			aktif: 1.725
		});
	});
});
