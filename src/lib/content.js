"use client";

import { getDb, getAuthInstance } from "@/lib/firebase";

// ---------- Nama koleksi Firestore ----------
const GALERI = "galeri"; //            { kategori, caption, thumb, dibuat }
const GALERI_FOTO = "galeri_foto"; //  { full }  (id sama dengan dokumen galeri; dimuat saat foto dibuka)
const BERITA = "berita"; //            { kategori, judul, tanggalIso, ringkasan, foto, dibuat }
const STATISTIK = "statistik"; //      dokumen "kependudukan"
const ADMINS = "admins"; //            dokumen id = UID akun admin

// ---------- Cache sederhana agar satu kunjungan tidak membaca berulang ----------
const cache = new Map();
const sekali = (kunci, fn) => {
  if (!cache.has(kunci)) {
    const p = fn().catch((err) => {
      cache.delete(kunci); // gagal → boleh dicoba lagi
      throw err;
    });
    cache.set(kunci, p);
  }
  return cache.get(kunci);
};
export const bersihkanCache = () => cache.clear();

export const formatTanggal = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(d);
};

// =====================================================
// BACA (publik)
// =====================================================

export const ambilGaleri = () =>
  sekali("galeri", async () => {
    const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
    const snap = await fs.getDocs(fs.query(fs.collection(db, GALERI), fs.orderBy("dibuat", "desc")));
    return snap.docs.map((d) => ({
      id: `fb-${d.id}`,
      docId: d.id,
      kategori: d.data().kategori,
      caption: d.data().caption,
      src: d.data().thumb,
      remote: true,
    }));
  });

export const ambilFotoGaleri = (docId) =>
  sekali(`foto-${docId}`, async () => {
    const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
    const snap = await fs.getDoc(fs.doc(db, GALERI_FOTO, docId));
    return snap.exists() ? snap.data().full : null;
  });

export const ambilBerita = () =>
  sekali("berita", async () => {
    const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
    const snap = await fs.getDocs(fs.query(fs.collection(db, BERITA), fs.orderBy("tanggalIso", "desc")));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: `fb-${d.id}`,
        docId: d.id,
        kategori: x.kategori,
        judul: x.judul,
        tanggalIso: x.tanggalIso,
        tanggal: formatTanggal(x.tanggalIso),
        ringkasan: x.ringkasan,
        foto: x.foto || "",
        remote: true,
      };
    });
  });

export const ambilKependudukan = () =>
  sekali("kependudukan", async () => {
    const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
    const snap = await fs.getDoc(fs.doc(db, STATISTIK, "kependudukan"));
    return snap.exists() ? snap.data() : null;
  });

// =====================================================
// AUTENTIKASI & PERAN ADMIN
// =====================================================

export async function pantauLogin(callback) {
  const [auth, { onAuthStateChanged }] = await Promise.all([getAuthInstance(), import("firebase/auth")]);
  return onAuthStateChanged(auth, callback);
}

export async function masuk(email, password) {
  const [auth, { signInWithEmailAndPassword }] = await Promise.all([getAuthInstance(), import("firebase/auth")]);
  return signInWithEmailAndPassword(auth, email, password);
}

export async function keluar() {
  const [auth, { signOut }] = await Promise.all([getAuthInstance(), import("firebase/auth")]);
  return signOut(auth);
}

// Admin = ada dokumen admins/{uid}. Aturan Firestore memakai pemeriksaan yang sama.
export async function apakahAdmin(uid) {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  const snap = await fs.getDoc(fs.doc(db, ADMINS, uid));
  return snap.exists();
}

// Terjemahan pesan kesalahan Firebase ke bahasa Indonesia
export function pesanError(err) {
  const kode = err?.code || "";
  if (kode.includes("invalid-credential") || kode.includes("wrong-password") || kode.includes("user-not-found") || kode.includes("invalid-email"))
    return "Email atau kata sandi salah.";
  if (kode.includes("too-many-requests")) return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
  if (kode.includes("network")) return "Koneksi internet bermasalah.";
  if (kode.includes("permission-denied")) return "Akun ini tidak punya izin mengubah data.";
  return err?.message || "Terjadi kesalahan. Coba lagi.";
}

// =====================================================
// TULIS (hanya admin; dijaga aturan Firestore)
// =====================================================

export async function tambahGaleri({ kategori, caption, thumb, full }) {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  const ref = fs.doc(fs.collection(db, GALERI));
  const batch = fs.writeBatch(db);
  batch.set(ref, { kategori, caption, thumb, dibuat: Date.now() });
  batch.set(fs.doc(db, GALERI_FOTO, ref.id), { full });
  await batch.commit();
  bersihkanCache();
  return ref.id;
}

export async function hapusGaleri(docId) {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  const batch = fs.writeBatch(db);
  batch.delete(fs.doc(db, GALERI, docId));
  batch.delete(fs.doc(db, GALERI_FOTO, docId));
  await batch.commit();
  bersihkanCache();
}

// Berita: tanpa docId = buat baru; dengan docId = ubah
export async function simpanBerita({ docId, kategori, judul, tanggalIso, ringkasan, foto }) {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  const data = { kategori, judul, tanggalIso, ringkasan, foto: foto || "" };
  if (docId) {
    await fs.updateDoc(fs.doc(db, BERITA, docId), data);
  } else {
    await fs.addDoc(fs.collection(db, BERITA), { ...data, dibuat: Date.now() });
  }
  bersihkanCache();
}

export async function hapusBerita(docId) {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  await fs.deleteDoc(fs.doc(db, BERITA, docId));
  bersihkanCache();
}

export async function simpanKependudukan(data) {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  await fs.setDoc(fs.doc(db, STATISTIK, "kependudukan"), { ...data, diperbarui: Date.now() });
  bersihkanCache();
}

export async function resetKependudukan() {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  await fs.deleteDoc(fs.doc(db, STATISTIK, "kependudukan"));
  bersihkanCache();
}
