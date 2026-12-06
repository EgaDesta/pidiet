export type FoodCategory = 'pokok' | 'lauk' | 'sayur' | 'buah' | 'minuman' | 'camilan';

export interface Food {
	id: string;
	nama: string;
	kategori: FoodCategory;
	/** Nilai gizi per 100 g / 100 ml. */
	kalori: number;
	protein: number;
	karbo: number;
	lemak: number;
	serat: number;
	porsiDefault: number;
	unit: 'g' | 'ml';
}

export const FOODS: Food[] = [
	// Pokok
	{
		id: 'nasi-putih',
		nama: 'Nasi putih',
		kategori: 'pokok',
		kalori: 130,
		protein: 2.7,
		karbo: 28,
		lemak: 0.3,
		serat: 0.4,
		porsiDefault: 150,
		unit: 'g'
	},
	{
		id: 'nasi-merah',
		nama: 'Nasi merah',
		kategori: 'pokok',
		kalori: 110,
		protein: 2.6,
		karbo: 23,
		lemak: 0.9,
		serat: 1.8,
		porsiDefault: 150,
		unit: 'g'
	},
	{
		id: 'roti-gandum',
		nama: 'Roti gandum',
		kategori: 'pokok',
		kalori: 250,
		protein: 9,
		karbo: 43,
		lemak: 4,
		serat: 6,
		porsiDefault: 50,
		unit: 'g'
	},
	{
		id: 'oatmeal',
		nama: 'Oatmeal',
		kategori: 'pokok',
		kalori: 380,
		protein: 13,
		karbo: 66,
		lemak: 7,
		serat: 10,
		porsiDefault: 40,
		unit: 'g'
	},
	{
		id: 'kentang',
		nama: 'Kentang rebus',
		kategori: 'pokok',
		kalori: 87,
		protein: 2,
		karbo: 20,
		lemak: 0.1,
		serat: 2,
		porsiDefault: 150,
		unit: 'g'
	},
	{
		id: 'ubi',
		nama: 'Ubi jalar',
		kategori: 'pokok',
		kalori: 86,
		protein: 1.6,
		karbo: 20,
		lemak: 0.1,
		serat: 3,
		porsiDefault: 150,
		unit: 'g'
	},
	{
		id: 'mie-instan',
		nama: 'Mie instan',
		kategori: 'pokok',
		kalori: 380,
		protein: 8,
		karbo: 50,
		lemak: 15,
		serat: 2,
		porsiDefault: 80,
		unit: 'g'
	},
	{
		id: 'nasi-goreng',
		nama: 'Nasi goreng',
		kategori: 'pokok',
		kalori: 190,
		protein: 5,
		karbo: 25,
		lemak: 8,
		serat: 1,
		porsiDefault: 200,
		unit: 'g'
	},

	// Lauk
	{
		id: 'telur-rebus',
		nama: 'Telur rebus',
		kategori: 'lauk',
		kalori: 155,
		protein: 13,
		karbo: 1.1,
		lemak: 11,
		serat: 0,
		porsiDefault: 60,
		unit: 'g'
	},
	{
		id: 'ayam-goreng',
		nama: 'Ayam goreng',
		kategori: 'lauk',
		kalori: 260,
		protein: 25,
		karbo: 5,
		lemak: 15,
		serat: 0,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'ayam-bakar',
		nama: 'Ayam bakar',
		kategori: 'lauk',
		kalori: 180,
		protein: 27,
		karbo: 0,
		lemak: 7,
		serat: 0,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'ikan-kembung',
		nama: 'Ikan kembung',
		kategori: 'lauk',
		kalori: 120,
		protein: 21,
		karbo: 0,
		lemak: 4,
		serat: 0,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'tahu',
		nama: 'Tahu',
		kategori: 'lauk',
		kalori: 80,
		protein: 8,
		karbo: 2,
		lemak: 5,
		serat: 1,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'tempe',
		nama: 'Tempe',
		kategori: 'lauk',
		kalori: 190,
		protein: 19,
		karbo: 8,
		lemak: 11,
		serat: 4,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'bakso',
		nama: 'Bakso',
		kategori: 'lauk',
		kalori: 150,
		protein: 12,
		karbo: 8,
		lemak: 8,
		serat: 0,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'soto-ayam',
		nama: 'Soto ayam',
		kategori: 'lauk',
		kalori: 90,
		protein: 8,
		karbo: 5,
		lemak: 3,
		serat: 1,
		porsiDefault: 250,
		unit: 'g'
	},
	{
		id: 'rendang',
		nama: 'Rendang',
		kategori: 'lauk',
		kalori: 250,
		protein: 20,
		karbo: 5,
		lemak: 17,
		serat: 1,
		porsiDefault: 100,
		unit: 'g'
	},

	// Sayur
	{
		id: 'bayam',
		nama: 'Sayur bayam',
		kategori: 'sayur',
		kalori: 30,
		protein: 2.5,
		karbo: 4,
		lemak: 0.5,
		serat: 2,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'brokoli',
		nama: 'Brokoli',
		kategori: 'sayur',
		kalori: 35,
		protein: 2.8,
		karbo: 7,
		lemak: 0.4,
		serat: 2.6,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'buncis',
		nama: 'Buncis',
		kategori: 'sayur',
		kalori: 31,
		protein: 1.8,
		karbo: 7,
		lemak: 0.2,
		serat: 2.7,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'wortel',
		nama: 'Wortel',
		kategori: 'sayur',
		kalori: 41,
		protein: 0.9,
		karbo: 10,
		lemak: 0.2,
		serat: 2.8,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'gado-gado',
		nama: 'Gado-gado',
		kategori: 'sayur',
		kalori: 140,
		protein: 6,
		karbo: 10,
		lemak: 8,
		serat: 3,
		porsiDefault: 200,
		unit: 'g'
	},

	// Buah
	{
		id: 'pisang',
		nama: 'Pisang',
		kategori: 'buah',
		kalori: 89,
		protein: 1.1,
		karbo: 23,
		lemak: 0.3,
		serat: 2.6,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'apel',
		nama: 'Apel',
		kategori: 'buah',
		kalori: 52,
		protein: 0.3,
		karbo: 14,
		lemak: 0.2,
		serat: 2.4,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'pepaya',
		nama: 'Pepaya',
		kategori: 'buah',
		kalori: 43,
		protein: 0.5,
		karbo: 11,
		lemak: 0.3,
		serat: 1.7,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'semangka',
		nama: 'Semangka',
		kategori: 'buah',
		kalori: 30,
		protein: 0.6,
		karbo: 8,
		lemak: 0.2,
		serat: 0.4,
		porsiDefault: 150,
		unit: 'g'
	},

	// Minuman
	{
		id: 'susu-uht',
		nama: 'Susu UHT',
		kategori: 'minuman',
		kalori: 60,
		protein: 3.2,
		karbo: 5,
		lemak: 3.3,
		serat: 0,
		porsiDefault: 200,
		unit: 'ml'
	},
	{
		id: 'yoghurt',
		nama: 'Yoghurt',
		kategori: 'minuman',
		kalori: 60,
		protein: 3.5,
		karbo: 5,
		lemak: 3,
		serat: 0,
		porsiDefault: 150,
		unit: 'ml'
	},
	{
		id: 'es-teh',
		nama: 'Es teh manis',
		kategori: 'minuman',
		kalori: 60,
		protein: 0,
		karbo: 15,
		lemak: 0,
		serat: 0,
		porsiDefault: 250,
		unit: 'ml'
	},
	{
		id: 'kopi-susu',
		nama: 'Kopi susu',
		kategori: 'minuman',
		kalori: 90,
		protein: 2,
		karbo: 12,
		lemak: 4,
		serat: 0,
		porsiDefault: 250,
		unit: 'ml'
	},

	// Camilan
	{
		id: 'almond',
		nama: 'Kacang almond',
		kategori: 'camilan',
		kalori: 580,
		protein: 21,
		karbo: 22,
		lemak: 50,
		serat: 12,
		porsiDefault: 30,
		unit: 'g'
	},
	{
		id: 'tempe-mendoan',
		nama: 'Tempe mendoan',
		kategori: 'camilan',
		kalori: 220,
		protein: 12,
		karbo: 15,
		lemak: 13,
		serat: 2,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'martabak-manis',
		nama: 'Martabak manis',
		kategori: 'camilan',
		kalori: 300,
		protein: 5,
		karbo: 40,
		lemak: 14,
		serat: 1,
		porsiDefault: 100,
		unit: 'g'
	},
	{
		id: 'biskuit',
		nama: 'Biskuit gandum',
		kategori: 'camilan',
		kalori: 450,
		protein: 7,
		karbo: 65,
		lemak: 17,
		serat: 5,
		porsiDefault: 30,
		unit: 'g'
	}
];
