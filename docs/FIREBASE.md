# Panduan Setup Firebase (Panel Admin)

Panel admin ada di **`/admin`** (mis. `https://padukuhanplupuh.web.id/admin`). Tidak ada tautan ke halaman ini di menu
dan halaman ini tidak diindeks Google. Perangkat padukuhan login di sana untuk menambah/menghapus **foto galeri**,
menambah/mengubah/menghapus **berita**, dan memperbarui **statistik kependudukan**.

Foto disimpan di Firestore (bukan Firebase Storage), sehingga cukup paket **Spark (gratis)** tanpa kartu kredit.

## 1. Buat project
1. Buka <https://console.firebase.google.com> → **Create a project** (Google Analytics boleh dimatikan).

## 2. Aktifkan login email + password
1. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
2. **Authentication → Settings → Authorized domains** → tambahkan `padukuhanplupuh.web.id` (dan domain `*.vercel.app` bila dipakai).
3. (Disarankan) **Authentication → Settings → User actions** → matikan **Enable create (sign-up)** bila opsinya ada,
   supaya orang luar tidak bisa mendaftar. Walaupun ada yang mendaftar, mereka tetap **tidak bisa mengubah data**
   karena aturan keamanan hanya mengizinkan akun yang terdaftar di koleksi `admins`.

## 3. Buat database Firestore
1. **Build → Firestore Database → Create database** → lokasi `asia-southeast2 (Jakarta)` → **Production mode**.
2. Tab **Rules** → hapus isinya → tempel seluruh isi file **`firestore.rules`** di proyek ini → **Publish**.

## 4. Ambil konfigurasi web
1. **Project settings (ikon roda gigi) → General → Your apps → ikon web `</>`** → beri nama → **Register app**.
2. Dari `firebaseConfig`, salin 4 nilai ini:

| Variabel lingkungan | Nilai dari firebaseConfig |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |

3. Lokal: salin `.env.example` menjadi `.env.local` dan isi. Di Vercel: **Settings → Environment Variables**, lalu **Redeploy**.
   (Nilai ini memang tampil di browser; itu normal untuk Firebase. Keamanan dijaga oleh aturan Firestore di langkah 3.)

## 5. Daftarkan perangkat sebagai admin
Untuk **setiap orang**:
1. **Authentication → Users → Add user** → isi email + kata sandi → **Add user**. Salin **User UID** orang tersebut.
2. **Firestore Database → Start collection** (pertama kali) → ID koleksi `admins` →
   **Document ID = User UID tadi** → tambahkan satu field apa saja, mis. `nama` (string) = `Pak Dukuh` → **Save**.
3. Orang tersebut kini bisa login di `/admin`.

Bila seseorang login tetapi belum didaftarkan, halaman `/admin` menampilkan **UID**-nya agar mudah disalin ke langkah 2.

Mencabut akses: hapus dokumen di `admins` (dan/atau hapus user di Authentication).
Lupa kata sandi: Authentication → Users → titik tiga → **Reset password**.

## Cara kerja & batas pemakaian
- Konten bawaan (foto/berita di kode) **tetap tampil**. Foto & berita dari admin ditampilkan **di depan** konten bawaan.
  Konten bawaan tidak bisa dihapus dari panel admin (ubah lewat kode).
- **Statistik**: begitu admin menekan *Simpan*, data itu **menggantikan seluruh** data statistik bawaan.
  Tombol *Kembalikan ke data bawaan* menghapus data simpanan.
- Foto dikecilkan otomatis di browser: thumbnail ±40 KB dan versi penuh ±200–400 KB.
- Paket Spark: penyimpanan 1 GiB, 50.000 baca/hari, 20.000 tulis/hari. Setiap pengunjung beranda membaca semua
  dokumen galeri + berita, jadi 30 foto + 10 berita ≈ 40 pembacaan per kunjungan (±1.200 kunjungan/hari sebelum
  batas gratis). Untuk menjaga situs ringan dan hemat kuota, **sebaiknya jangan menyimpan lebih dari ±40 foto tambahan**;
  hapus foto lama bila sudah banyak.
