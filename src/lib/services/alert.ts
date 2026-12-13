export type JenisAlert =
	| 'feedback'
	| 'chat'
	| 'streak'
	| 'meal'
	| 'exercise'
	| 'weight'
	| 'photo'
	| 'daily';

export async function kirimAlert(jenis: JenisAlert, pesan: string): Promise<boolean> {
	try {
		const respons = await fetch('/api/alert', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ jenis, pesan })
		});
		return respons.ok;
	} catch {
		return false;
	}
}

export async function kirimAlertFoto(
	jenis: JenisAlert,
	pesan: string,
	foto: Blob,
	nama = 'foto.jpg'
): Promise<boolean> {
	try {
		const fd = new FormData();
		fd.set('jenis', jenis);
		fd.set('pesan', pesan);
		fd.set('foto', foto, nama);
		const respons = await fetch('/api/alert', { method: 'POST', body: fd });
		return respons.ok;
	} catch {
		return false;
	}
}
