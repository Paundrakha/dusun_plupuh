// Mengecilkan foto di browser sebelum disimpan (Firestore membatasi 1 MB per dokumen).
// Mengembalikan data URL JPEG. Kualitas diturunkan bertahap sampai ukurannya muat.

const muatGambar = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("File bukan gambar yang valid."));
    };
    img.src = url;
  });

export async function kompresGambar(file, { sisiMaks = 1280, kualitas = 0.75, batasKarakter = 700_000 } = {}) {
  if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar (JPG/PNG/WebP).");
  const img = await muatGambar(file);

  const skala = Math.min(1, sisiMaks / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * skala));
  const h = Math.max(1, Math.round(img.height * skala));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // PNG transparan → latar putih
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  let q = kualitas;
  let hasil = canvas.toDataURL("image/jpeg", q);
  while (hasil.length > batasKarakter && q > 0.35) {
    q -= 0.1;
    hasil = canvas.toDataURL("image/jpeg", q);
  }
  if (hasil.length > batasKarakter) throw new Error("Foto terlalu besar meski sudah dikompres. Gunakan foto yang lebih kecil.");
  return hasil;
}
