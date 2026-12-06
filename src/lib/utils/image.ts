export async function kompresGambar(file: File, maxSize = 800, quality = 0.8): Promise<Blob> {
	if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
		return file;
	}

	const bitmap = await createImageBitmap(file);
	const skala = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
	const lebar = Math.max(1, Math.round(bitmap.width * skala));
	const tinggi = Math.max(1, Math.round(bitmap.height * skala));

	const canvas = document.createElement('canvas');
	canvas.width = lebar;
	canvas.height = tinggi;
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		bitmap.close();
		return file;
	}

	ctx.drawImage(bitmap, 0, 0, lebar, tinggi);
	bitmap.close();

	return await new Promise<Blob>((resolve) => {
		canvas.toBlob((hasil) => resolve(hasil ?? file), 'image/jpeg', quality);
	});
}
