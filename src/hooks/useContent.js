"use client";

import { useEffect, useMemo, useState } from "react";
import { firebaseTerkonfigurasi } from "@/lib/firebase";
import { ambilGaleri, ambilBerita, ambilKependudukan } from "@/lib/content";
import { galeriData, beritaData } from "@/data/siteData";
import { bangunKependudukan, kependudukanAwal } from "@/data/kependudukan";

// Memuat data dari Firestore setelah halaman tampil. Selama belum selesai (atau gagal /
// belum dikonfigurasi) yang dipakai adalah data bawaan, jadi halaman tidak pernah kosong
// dan HTML dari server tetap berisi konten untuk mesin pencari.
function useRemote(fetcher) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!firebaseTerkonfigurasi) return;
    let batal = false;
    fetcher()
      .then((hasil) => !batal && setData(hasil))
      .catch(() => {}); // diam: tampilkan data bawaan
    return () => {
      batal = true;
    };
  }, [fetcher]);
  return data;
}

// Galeri: foto baru dari admin tampil lebih dulu, lalu foto bawaan.
export function useGaleri() {
  const remote = useRemote(ambilGaleri);
  return useMemo(() => [...(remote || []), ...galeriData], [remote]);
}

export function useBerita() {
  const remote = useRemote(ambilBerita);
  return useMemo(() => [...(remote || []), ...beritaData], [remote]);
}

// Statistik: bila admin sudah menyimpan data, data itu menggantikan data bawaan seluruhnya.
export function useKependudukan() {
  const remote = useRemote(ambilKependudukan);
  return useMemo(() => (remote ? bangunKependudukan(remote) : kependudukanAwal), [remote]);
}
