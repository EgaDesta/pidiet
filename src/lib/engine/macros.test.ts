import { describe, expect, it } from 'vitest';
import { hitungMakro } from './macros';

describe('hitungMakro', () => {
	it('menghitung protein, lemak, karbo, serat default', () => {
		const m = hitungMakro({ kalori: 1630, beratKg: 60 });
		expect(m.protein).toBe(120);
		expect(m.lemak).toBe(48);
		expect(m.karbo).toBe(180);
		expect(m.serat).toBe(25);
		expect(m.proteinPerKg).toBe(2);
		expect(m.lemakPerKg).toBe(0.8);
	});

	it('mengunci lemak minimal 0,5 g/kg', () => {
		const m = hitungMakro({ kalori: 2000, beratKg: 60, lemakPerKg: 0.2 });
		expect(m.lemakPerKg).toBe(0.5);
		expect(m.lemak).toBe(30);
	});

	it('tidak menghasilkan karbo negatif', () => {
		const m = hitungMakro({ kalori: 500, beratKg: 80 });
		expect(m.karbo).toBe(0);
	});
});
