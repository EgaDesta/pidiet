export type Gender = 'L' | 'P';
export type ActivityLevel = 'sedentary' | 'ringan' | 'sedang' | 'aktif';
export type Phase = 'cutting' | 'maintenance' | 'bulk';

export interface BmiCategory {
	key: 'kurus' | 'normal' | 'overweight' | 'obesitas';
	label: string;
}

export interface ProfileMetricsInput {
	gender: Gender;
	usia: number;
	tinggiCm: number;
	beratKg: number;
	beratTargetKg: number;
	aktivitas: ActivityLevel;
	fase: Phase;
	defisit?: number;
	proteinPerKg?: number;
	lemakPerKg?: number;
}

export interface MacroResult {
	protein: number;
	lemak: number;
	karbo: number;
	serat: number;
	proteinPerKg: number;
	lemakPerKg: number;
}

export interface PlanResult {
	bmi: number;
	bmiKategori: BmiCategory;
	bmr: number;
	tdee: number;
	kalori: number;
	defisit: number;
	protein: number;
	lemak: number;
	karbo: number;
	serat: number;
	proteinPerKg: number;
	lemakPerKg: number;
	turunPerMinggu: number;
	estimasiMinggu: number | null;
	bmiTarget: number;
	bmiTargetKategori: BmiCategory;
	peringatan: string[];
}
