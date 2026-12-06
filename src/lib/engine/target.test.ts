import { describe, expect, it } from 'vitest';
import { hitungRencana } from './target';
import type { ProfileMetricsInput } from './types';

const base: ProfileMetricsInput = {
	gender: 'P',
	usia: 25,
	tinggiCm: 160,
	beratKg: 60,
	beratTargetKg: 55,
	aktivitas: 'sedang',
	fase: 'cutting',
	defisit: 0.2
};

describe('hitungRencana', () => {
	it('menghitung rencana cutting lengkap', () => {
		const plan = hitungRencana(base);
		expect(plan.bmi).toBe(23.4);
		expect(plan.bmr).toBe(1314);
		expect(plan.tdee).toBe(2037);
		expect(plan.kalori).toBe(1630);
		expect(plan.protein).toBe(120);
		expect(plan.lemak).toBe(48);
		expect(plan.karbo).toBe(180);
		expect(plan.turunPerMinggu).toBe(0.37);
		expect(plan.estimasiMinggu).toBe(14);
		expect(plan.bmiTarget).toBe(21.5);
		expect(plan.peringatan).toHaveLength(0);
	});

	it('tidak membiarkan kalori di bawah BMR', () => {
		const plan = hitungRencana({
			...base,
			aktivitas: 'sedentary',
			defisit: 0.25
		});
		expect(plan.kalori).toBe(plan.bmr);
		expect(plan.peringatan.some((p) => p.includes('BMR'))).toBe(true);
	});

	it('memberi peringatan bila target BMI di bawah 18,5', () => {
		const plan = hitungRencana({ ...base, beratTargetKg: 45 });
		expect(plan.bmiTargetKategori.key).toBe('kurus');
		expect(plan.peringatan.some((p) => p.includes('BMI sehat'))).toBe(true);
	});

	it('maintenance tidak menurunkan berat', () => {
		const plan = hitungRencana({ ...base, fase: 'maintenance' });
		expect(plan.kalori).toBe(plan.tdee);
		expect(plan.turunPerMinggu).toBe(0);
		expect(plan.estimasiMinggu).toBeNull();
	});

	it('bulk menambah 10% dari TDEE', () => {
		const plan = hitungRencana({ ...base, fase: 'bulk' });
		expect(plan.kalori).toBe(Math.round(plan.tdee * 1.1));
	});
});
