export type JenisAlert = 'feedback' | 'streak';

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
