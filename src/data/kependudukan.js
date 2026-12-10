// =========================================================
// DATA KEPENDUDUKAN PADUKUHAN PLUPUH
//
// `dataAwal` adalah data bawaan (dari "Rekapitulasi Data Kependudukan
// Kalurahan Wukirsari, per 2 September 2025"). Setelah fitur admin aktif,
// perangkat padukuhan memperbarui data lewat halaman /admin dan hasilnya
// disimpan di Firestore (dokumen statistik/kependudukan). Bila Firestore
// kosong / belum dikonfigurasi, situs memakai `dataAwal` ini.
//
// Semua nilai turunan (total, jumlah per baris, 10 pekerjaan terbanyak,
// persentase) dihitung oleh bangunKependudukan(); jangan diisi manual.
// =========================================================

const baris = (label, laki, perempuan) => ({ label, laki, perempuan });

export const dataAwal = {
  periode: "per 2 September 2025",
  sumber: "Rekapitulasi Data Kependudukan Kalurahan Wukirsari",

  jumlahLaki: 301,
  jumlahPerempuan: 315,
  // Kepala Keluarga
  kkLaki: 169,
  kkPerempuan: 45,

  // "Penggolongan Menurut Usia 1"
  kelompokUmur: [
    baris("0–6", 23, 21),
    baris("7–12", 32, 24),
    baris("13–18", 38, 43),
    baris("19–24", 25, 23),
    baris("25–55", 132, 139),
    baris("56–79", 49, 55),
    baris("80+", 2, 8),
  ],

  pendidikan: [
    baris("Belum / Tidak Sekolah", 35, 37),
    baris("Belum Tamat SD", 42, 41),
    baris("Lulus SD", 27, 50),
    baris("Lulus SLTP", 41, 41),
    baris("Lulus SLTA", 122, 105),
    baris("Lulus D1 / D2", 5, 2),
    baris("Lulus D3", 2, 7),
    baris("Lulus S1", 26, 30),
    baris("Strata II (S2)", 0, 1),
    baris("Strata III (S3)", 0, 0),
  ],

  // Hanya jenis pekerjaan yang jumlahnya > 0
  pekerjaan: [
    baris("Pelajar / Mahasiswa", 75, 74),
    baris("Mengurus Rumah Tangga", 0, 95),
    baris("Belum / Tidak Bekerja", 42, 44),
    baris("Karyawan Swasta", 46, 25),
    baris("Buruh Harian Lepas", 42, 11),
    baris("Petani / Pekebun", 20, 22),
    baris("Wiraswasta", 28, 12),
    baris("Pegawai Negeri Sipil (PNS)", 11, 8),
    baris("Kepolisian RI (Polri)", 9, 2),
    baris("Pensiunan", 7, 3),
    baris("Buruh Tani / Perkebunan", 3, 6),
    baris("Guru", 1, 6),
    baris("Karyawan Honorer", 3, 2),
    baris("Sopir", 4, 0),
    baris("Pedagang", 2, 1),
    baris("Perangkat Desa", 1, 0),
    baris("Tentara Nasional Indonesia (TNI)", 1, 0),
    baris("Tukang Batu", 1, 0),
    baris("Tukang Kayu", 1, 0),
    baris("Karyawan BUMN", 1, 0),
    baris("Pengacara", 0, 1),
    baris("Peneliti", 0, 1),
  ],

  agama: [
    baris("Islam", 301, 315),
    baris("Katolik", 0, 0),
    baris("Kristen", 0, 0),
    baris("Hindu", 0, 0),
    baris("Buddha", 0, 0),
    baris("Konghucu", 0, 0),
    baris("Kepercayaan", 0, 0),
  ],

  // Kawin = Kawin + Kawin Tercatat + Kawin Belum Tercatat; Cerai Hidup = "Cerai Tercatat"
  statusPerkawinan: [
    baris("Kawin", 46 + 101 + 6, 49 + 101 + 6),
    baris("Belum Kawin", 135, 123),
    baris("Cerai Mati", 8, 27),
    baris("Cerai Hidup", 4, 9),
  ],
};

export const KATEGORI = [
  { key: "kelompokUmur", nama: "Kelompok Umur" },
  { key: "pendidikan", nama: "Pendidikan" },
  { key: "pekerjaan", nama: "Pekerjaan" },
  { key: "agama", nama: "Agama" },
  { key: "statusPerkawinan", nama: "Status Perkawinan" },
];

const TOP_PEKERJAAN = 10;

const angka = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const teks = (v, cadangan = "") => (typeof v === "string" ? v.trim() : cadangan);

const bersihkanBaris = (list, cadangan) => {
  if (!Array.isArray(list)) return cadangan.map((r) => ({ ...r }));
  return list
    .map((r) => ({ label: teks(r?.label), laki: angka(r?.laki), perempuan: angka(r?.perempuan) }))
    .filter((r) => r.label !== "");
};

// Membersihkan data mentah (mis. dari Firestore / formulir admin) agar aman dipakai.
export function normalisasi(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return {
    periode: teks(r.periode, dataAwal.periode) || dataAwal.periode,
    sumber: teks(r.sumber, dataAwal.sumber) || dataAwal.sumber,
    jumlahLaki: angka(r.jumlahLaki),
    jumlahPerempuan: angka(r.jumlahPerempuan),
    kkLaki: angka(r.kkLaki),
    kkPerempuan: angka(r.kkPerempuan),
    kelompokUmur: bersihkanBaris(r.kelompokUmur, dataAwal.kelompokUmur),
    pendidikan: bersihkanBaris(r.pendidikan, dataAwal.pendidikan),
    pekerjaan: bersihkanBaris(r.pekerjaan, dataAwal.pekerjaan),
    agama: bersihkanBaris(r.agama, dataAwal.agama),
    statusPerkawinan: bersihkanBaris(r.statusPerkawinan, dataAwal.statusPerkawinan),
  };
}

const jumlahkan = (list, key = "jumlah") => list.reduce((acc, item) => acc + item[key], 0);
const denganJumlah = (list) => list.map((r) => ({ ...r, jumlah: r.laki + r.perempuan }));

// Menghitung semua nilai turunan yang dipakai halaman statistik.
export function bangunKependudukan(raw) {
  const d = normalisasi(raw);

  const jumlahPenduduk = d.jumlahLaki + d.jumlahPerempuan;
  const jumlahKK = d.kkLaki + d.kkPerempuan;

  const kelompokUmur = denganJumlah(d.kelompokUmur);
  const pendidikan = denganJumlah(d.pendidikan);
  const pekerjaanLengkap = denganJumlah(d.pekerjaan).filter((r) => r.jumlah > 0);
  const agama = denganJumlah(d.agama);
  const statusPerkawinan = denganJumlah(d.statusPerkawinan);

  // Grafik pekerjaan: 10 terbanyak, sisanya digabung.
  const urut = [...pekerjaanLengkap].sort((a, b) => b.jumlah - a.jumlah);
  const sisa = urut.slice(TOP_PEKERJAAN);
  const pekerjaan = [
    ...urut.slice(0, TOP_PEKERJAAN),
    ...(sisa.length > 0 ? [{ label: `Lainnya (${sisa.length} jenis)`, jumlah: jumlahkan(sisa) }] : []),
  ];

  const totalKategori = {
    kelompokUmur: jumlahkan(kelompokUmur),
    pendidikan: jumlahkan(pendidikan),
    pekerjaan: jumlahkan(pekerjaanLengkap),
    agama: jumlahkan(agama),
    statusPerkawinan: jumlahkan(statusPerkawinan),
  };

  // selisih = total kategori − jumlah penduduk (0 berarti cocok)
  const selisih = Object.fromEntries(
    Object.entries(totalKategori).map(([k, total]) => [k, total - jumlahPenduduk])
  );

  return {
    meta: { periode: d.periode, sumber: d.sumber },
    ringkasan: {
      jumlahPenduduk,
      jumlahKK,
      kkLaki: d.kkLaki,
      kkPerempuan: d.kkPerempuan,
      jumlahLaki: d.jumlahLaki,
      jumlahPerempuan: d.jumlahPerempuan,
      rasioJenisKelamin: d.jumlahPerempuan > 0 ? Math.round((d.jumlahLaki / d.jumlahPerempuan) * 100) : 0,
      rataAnggotaKK: jumlahKK > 0 ? Math.round((jumlahPenduduk / jumlahKK) * 10) / 10 : 0,
    },
    kelompokUmur,
    pendidikan,
    pekerjaan,
    pekerjaanLengkap,
    agama,
    statusPerkawinan,
    totalKategori,
    selisih,
  };
}

// Versi bawaan (dipakai saat Firestore kosong / belum dikonfigurasi, dan saat render di server)
export const kependudukanAwal = bangunKependudukan(dataAwal);
export const ringkasan = kependudukanAwal.ringkasan;
