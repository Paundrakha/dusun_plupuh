"use client";

import { useEffect, useMemo, useState } from "react";
import { ambilKependudukan, simpanKependudukan, resetKependudukan, bersihkanCache, pesanError } from "@/lib/content";
import { dataAwal, normalisasi, bangunKependudukan, KATEGORI } from "@/data/kependudukan";
import { formatAngka } from "@/lib/format";
import { Field, Tombol, Notice, Kartu, inputClass } from "@/components/admin/ui";

// Angka disimpan sebagai teks selama diedit agar kolom boleh dikosongkan sementara.
const keFormulir = (raw) => {
  const d = normalisasi(raw);
  const teks = (list) => list.map((r) => ({ label: r.label, laki: String(r.laki), perempuan: String(r.perempuan) }));
  return {
    periode: d.periode,
    sumber: d.sumber,
    jumlahLaki: String(d.jumlahLaki),
    jumlahPerempuan: String(d.jumlahPerempuan),
    kkLaki: String(d.kkLaki),
    kkPerempuan: String(d.kkPerempuan),
    kelompokUmur: teks(d.kelompokUmur),
    pendidikan: teks(d.pendidikan),
    pekerjaan: teks(d.pekerjaan),
    agama: teks(d.agama),
    statusPerkawinan: teks(d.statusPerkawinan),
  };
};

const inputAngka = `${inputClass} !px-3 !py-2 text-right tabular-nums`;

export default function StatistikEditor() {
  const [form, setForm] = useState(null);
  const [tersimpanDiFirestore, setTersimpan] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState({ tipe: "info", teks: "" });

  useEffect(() => {
    bersihkanCache();
    ambilKependudukan()
      .then((raw) => {
        setTersimpan(Boolean(raw));
        setForm(keFormulir(raw || dataAwal));
      })
      .catch((err) => {
        setPesan({ tipe: "error", teks: pesanError(err) });
        setForm(keFormulir(dataAwal));
      });
  }, []);

  const hasil = useMemo(() => (form ? bangunKependudukan(form) : null), [form]);

  if (!form) return <p className="text-sm text-ink-500">Memuat data...</p>;

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const ubahBaris = (kat, i, k, v) =>
    setForm((f) => ({ ...f, [kat]: f[kat].map((r, idx) => (idx === i ? { ...r, [k]: v } : r)) }));
  const tambahBaris = (kat) => setForm((f) => ({ ...f, [kat]: [...f[kat], { label: "", laki: "0", perempuan: "0" }] }));
  const hapusBaris = (kat, i) => setForm((f) => ({ ...f, [kat]: f[kat].filter((_, idx) => idx !== i) }));

  const simpan = async () => {
    if (hasil.ringkasan.jumlahPenduduk <= 0) return setPesan({ tipe: "error", teks: "Jumlah laki-laki dan perempuan belum diisi." });
    setBusy(true);
    setPesan({ tipe: "info", teks: "" });
    try {
      const bersih = normalisasi(form);
      await simpanKependudukan(bersih);
      setForm(keFormulir(bersih));
      setTersimpan(true);
      setPesan({ tipe: "sukses", teks: "Data statistik disimpan dan langsung tampil di situs." });
    } catch (err) {
      setPesan({ tipe: "error", teks: pesanError(err) });
    } finally {
      setBusy(false);
    }
  };

  const kembalikan = async () => {
    if (!window.confirm("Kembalikan statistik ke data bawaan situs? Data yang pernah Anda simpan akan dihapus.")) return;
    setBusy(true);
    try {
      await resetKependudukan();
      setForm(keFormulir(dataAwal));
      setTersimpan(false);
      setPesan({ tipe: "sukses", teks: "Statistik dikembalikan ke data bawaan." });
    } catch (err) {
      setPesan({ tipe: "error", teks: pesanError(err) });
    } finally {
      setBusy(false);
    }
  };

  const { ringkasan, selisih, totalKategori } = hasil;

  return (
    <div className="space-y-6">
      <Notice tipe="info">
        {tersimpanDiFirestore
          ? "Situs sedang memakai data hasil simpanan admin."
          : "Situs sedang memakai data bawaan. Setelah Anda menyimpan, data di bawah menggantikan data bawaan."}
      </Notice>

      <Kartu judul="Ringkasan Penduduk">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Periode data" hint='Contoh: "per 2 September 2025"'>
            <input value={form.periode} onChange={setField("periode")} className={inputClass} maxLength={60} />
          </Field>
          <Field label="Sumber data">
            <input value={form.sumber} onChange={setField("sumber")} className={inputClass} maxLength={120} />
          </Field>
          <Field label="Jumlah laki-laki">
            <input type="number" min="0" inputMode="numeric" value={form.jumlahLaki} onChange={setField("jumlahLaki")} className={inputClass} />
          </Field>
          <Field label="Jumlah perempuan">
            <input type="number" min="0" inputMode="numeric" value={form.jumlahPerempuan} onChange={setField("jumlahPerempuan")} className={inputClass} />
          </Field>
          <Field label="Kepala keluarga laki-laki">
            <input type="number" min="0" inputMode="numeric" value={form.kkLaki} onChange={setField("kkLaki")} className={inputClass} />
          </Field>
          <Field label="Kepala keluarga perempuan">
            <input type="number" min="0" inputMode="numeric" value={form.kkPerempuan} onChange={setField("kkPerempuan")} className={inputClass} />
          </Field>
        </div>
        <p className="mt-4 text-sm text-ink-600">
          Jumlah penduduk: <strong>{formatAngka(ringkasan.jumlahPenduduk)}</strong> · Kepala keluarga:{" "}
          <strong>{formatAngka(ringkasan.jumlahKK)}</strong> (dihitung otomatis)
        </p>
      </Kartu>

      {KATEGORI.map(({ key, nama }) => (
        <Kartu key={key} judul={`Berdasarkan ${nama}`}>
          <div className="hidden sm:grid grid-cols-[1fr_6rem_6rem_2.5rem] gap-2 text-xs font-semibold text-ink-400 mb-2 px-1">
            <span>Kategori</span>
            <span className="text-right">Laki-laki</span>
            <span className="text-right">Perempuan</span>
            <span />
          </div>
          <div className="space-y-2">
            {form[key].map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_5rem_5rem_2.5rem] sm:grid-cols-[1fr_6rem_6rem_2.5rem] gap-2 items-center">
                <input
                  aria-label="Nama kategori"
                  value={r.label}
                  onChange={(e) => ubahBaris(key, i, "label", e.target.value)}
                  className={`${inputClass} !py-2`}
                  maxLength={60}
                />
                <input
                  aria-label={`${r.label} laki-laki`}
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={r.laki}
                  onChange={(e) => ubahBaris(key, i, "laki", e.target.value)}
                  className={inputAngka}
                />
                <input
                  aria-label={`${r.label} perempuan`}
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={r.perempuan}
                  onChange={(e) => ubahBaris(key, i, "perempuan", e.target.value)}
                  className={inputAngka}
                />
                <button
                  type="button"
                  onClick={() => hapusBaris(key, i)}
                  aria-label={`Hapus baris ${r.label}`}
                  className="h-9 w-9 rounded-lg text-red-500 hover:bg-red-50 text-lg"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Tombol variant="ghost" onClick={() => tambahBaris(key)} className="!py-1.5 !text-xs">+ Tambah baris</Tombol>
            <p className={`text-sm ${selisih[key] === 0 ? "text-forest-700" : "text-harvest-700"}`}>
              Total {formatAngka(totalKategori[key])}
              {selisih[key] === 0
                ? " · cocok dengan jumlah penduduk"
                : ` · selisih ${selisih[key] > 0 ? "+" : ""}${selisih[key]} dari jumlah penduduk`}
            </p>
          </div>
        </Kartu>
      ))}

      <div className="sticky bottom-4 z-10 rounded-2xl bg-white/95 backdrop-blur border border-ink-100 shadow-soft p-4 space-y-3">
        <Notice tipe={pesan.tipe}>{pesan.teks}</Notice>
        {Object.values(selisih).some((v) => v !== 0) && (
          <Notice tipe="peringatan">
            Ada kategori yang totalnya berbeda dari jumlah penduduk. Data tetap bisa disimpan; periksa lagi bila selisih itu tidak sesuai data sumber.
          </Notice>
        )}
        <div className="flex flex-wrap gap-3">
          <Tombol onClick={simpan} disabled={busy}>{busy ? "Menyimpan..." : "Simpan Statistik"}</Tombol>
          {tersimpanDiFirestore && (
            <Tombol variant="bahaya" onClick={kembalikan} disabled={busy}>Kembalikan ke data bawaan</Tombol>
          )}
        </div>
      </div>
    </div>
  );
}
