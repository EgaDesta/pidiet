import { hitungBmi, kategoriBmi } from './bmi';
import { hitungBmr } from './bmr';
import { clamp, round } from './number';
import { hitungMakro } from './macros';
import { hitungTdee } from './tdee';
import type { PlanResult, ProfileMetricsInput } from './types';

const KCAL_PER_KG_FAT = 7700;

export function hitungRencana(input: ProfileMetricsInput): PlanResult {
	const { gender, usia, tinggiCm, beratKg, beratTargetKg, aktivitas, fase } = input;

	const bmi = hitungBmi(beratKg, tinggiCm);
	const bmiKategori = kategoriBmi(bmi);
	const bmr = hitungBmr({ gender, beratKg, tinggiCm, usia });
	const tdee = hitungTdee(bmr, aktivitas);

	const peringatan: string[] = [];
	const defisitDiminta = input.defisit ?? 0.2;
	const defisit = fase === 'cutting' ? clamp(defisitDiminta, 0.15, 0.25) : 0;

	if (fase === 'cutting' && defisitDiminta > 0.25) {
		peringatan.push('Defisit dibatasi 25% supaya tetap aman untuk tubuhmu.');
	}

	let kaloriMentah: number;
	if (fase === 'cutting') kaloriMentah = tdee * (1 - defisit);
	else if (fase === 'bulk') kaloriMentah = tdee * 1.1;
	else kaloriMentah = tdee;

	if (fase !== 'bulk' && kaloriMentah < bmr) {
		kaloriMentah = bmr;
		peringatan.push('Target kalori disesuaikan agar tidak di bawah BMR demi keamananmu.');
	}

	const kalori = Math.round(kaloriMentah);
	const makro = hitungMakro({
		kalori,
		beratKg,
		proteinPerKg: input.proteinPerKg,
		lemakPerKg: input.lemakPerKg
	});

	const selisihHarian = Math.max(0, tdee - kalori);
	const turunPerMinggu = round((selisihHarian * 7) / KCAL_PER_KG_FAT, 2);

	let estimasiMinggu: number | null = null;
	const sisaKg = beratKg - beratTargetKg;
	if (fase === 'cutting' && sisaKg > 0 && turunPerMinggu > 0) {
		estimasiMinggu = Math.ceil(sisaKg / turunPerMinggu);
	}

	const bmiTarget = hitungBmi(beratTargetKg, tinggiCm);
	const bmiTargetKategori = kategoriBmi(bmiTarget);

	if (bmiTarget < 18.5) {
		peringatan.push(
			'Target beratmu di bawah BMI sehat (18,5). Yuk pilih target yang lebih aman 💕'
		);
	}

	if (turunPerMinggu > beratKg * 0.01) {
		peringatan.push('Penurunan per minggu cukup cepat. Jaga protein & istirahatmu ya.');
	}

	return {
		bmi,
		bmiKategori,
		bmr,
		tdee,
		kalori,
		defisit,
		protein: makro.protein,
		lemak: makro.lemak,
		karbo: makro.karbo,
		serat: makro.serat,
		proteinPerKg: makro.proteinPerKg,
		lemakPerKg: makro.lemakPerKg,
		turunPerMinggu,
		estimasiMinggu,
		bmiTarget,
		bmiTargetKategori,
		peringatan
	};
}
