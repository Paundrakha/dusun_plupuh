"use client";

import { useCallback, useEffect, useState } from "react";
import { ambilBerita, simpanBerita, hapusBerita, bersihkanCache, pesanError } from "@/lib/content";
import { kompresGambar } from "@/lib/image";
import { beritaData } from "@/data/siteData";
import { Field, Tombol, Notice, Kartu, inputClass } from "@/components/admin/ui";

const kategoriBawaan = [...new Set(beritaData.map((b) => b.kategori))];
const hariIni = () => new Date().toISOString().slice(0, 10);
const kosong = { docId: null, judul: "", kategori: kategoriBawaan[0] || "", tanggalIso: hariIni(), ringkasan: "", foto: "" };

export default function BeritaManager() {
  const [daftar, setDaftar] = useState(null);
  const [form, setForm] = useState(kosong);
  const [fileBaru, setFileBaru] = useState(null);
  const [formKey, setFormKey] = useState(0); // untuk mengosongkan input file
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState({ tipe: "info", teks: "" });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const muat = useCallback(async () => {
    bersihkanCache();
    try {
      setDaftar(await ambilBerita());
    } catch (err) {
      setPesan({ tipe: "error", teks: pesanError(err) });
      setDaftar([]);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  const reset = () => {
    setForm({ ...kosong, tanggalIso: hariIni() });
    setFileBaru(null);
    setFormKey((k) => k + 1);
  };

  const simpan = async (e) => {
    e.preventDefault();
    if (!form.judul.trim() || !form.ringkasan.trim()) return setPesan({ tipe: "error", teks: "Judul dan ringkasan wajib diisi." });
    setBusy(true);
    setPesan({ tipe: "info", teks: "" });
    try {
      let foto = form.foto;
      if (fileBaru) foto = await kompresGambar(fileBaru, { sisiMaks: 900, kualitas: 0.75, batasKarakter: 300_000 });
      await simpanBerita({
        docId: form.docId,
        kategori: form.kategori.trim(),
        judul: form.judul.trim(),
        tanggalIso: form.tanggalIso,
        ringkasan: form.ringkasan.trim(),
        foto,
      });
      setPesan({ tipe: "sukses", teks: form.docId ? "Berita diperbarui." : "Berita ditambahkan." });
      reset();
      muat();
    } catch (err) {
      setPesan({ tipe: "error", teks: err.code ? pesanError(err) : err.message });
    } finally {
      setBusy(false);
    }
  };

  const ubah = (item) => {
    setForm({
      docId: item.docId,
      judul: item.judul,
      kategori: item.kategori,
      tanggalIso: item.tanggalIso,
      ringkasan: item.ringkasan,
      foto: item.foto,
    });
    setFileBaru(null);
    setFormKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hapus = async (item) => {
    if (!window.confirm(`Hapus berita "${item.judul}"?`)) return;
    try {
      await hapusBerita(item.docId);
      if (form.docId === item.docId) reset();
      setPesan({ tipe: "sukses", teks: "Berita dihapus." });
      muat();
    } catch (err) {
      setPesan({ tipe: "error", teks: pesanError(err) });
    }
  };

  return (
    <div className="space-y-6">
      <Kartu judul={form.docId ? "Ubah Berita" : "Tambah Berita"}>
        <form onSubmit={simpan} key={formKey} className="space-y-4">
          <Field label="Judul">
            <input required value={form.judul} onChange={set("judul")} className={inputClass} maxLength={150} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Kategori" hint="Pilih yang ada atau ketik kategori baru.">
              <input list="kategori-berita" required value={form.kategori} onChange={set("kategori")} className={inputClass} maxLength={40} />
              <datalist id="kategori-berita">
                {[...new Set([...kategoriBawaan, ...(daftar || []).map((d) => d.kategori)])].map((k) => (
                  <option key={k} value={k} />
                ))}
              </datalist>
            </Field>
            <Field label="Tanggal kegiatan">
              <input type="date" required value={form.tanggalIso} onChange={set("tanggalIso")} className={inputClass} />
            </Field>
          </div>
          <Field label="Ringkasan" hint={`${form.ringkasan.length}/500 karakter`}>
            <textarea required rows={4} value={form.ringkasan} onChange={set("ringkasan")} maxLength={500} className={inputClass} />
          </Field>
          <Field label="Foto (opsional)" hint={form.docId && form.foto ? "Biarkan kosong untuk mempertahankan foto saat ini." : "Foto otomatis dikecilkan."}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFileBaru(e.target.files[0] || null)}
              className={`${inputClass} file:mr-4 file:rounded-lg file:border-0 file:bg-tosca-50 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-tosca-700`}
            />
          </Field>
          {form.docId && form.foto && !fileBaru && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.foto} alt="Foto saat ini" className="h-16 w-24 rounded-lg object-cover" />
              <Tombol variant="bahaya" onClick={() => setForm((f) => ({ ...f, foto: "" }))} className="!py-1.5 !text-xs">Hapus foto</Tombol>
            </div>
          )}
          <Notice tipe={pesan.tipe}>{pesan.teks}</Notice>
          <div className="flex gap-3">
            <Tombol type="submit" disabled={busy}>{busy ? "Menyimpan..." : form.docId ? "Simpan Perubahan" : "Tambah Berita"}</Tombol>
            {form.docId && <Tombol variant="ghost" onClick={reset}>Batal</Tombol>}
          </div>
        </form>
      </Kartu>

      <Kartu judul={`Berita yang Ditambahkan Admin${daftar ? ` (${daftar.length})` : ""}`}>
        {daftar === null && <p className="text-sm text-ink-500">Memuat...</p>}
        {daftar && daftar.length === 0 && (
          <p className="text-sm text-ink-500">Belum ada berita tambahan. Berita bawaan situs tidak tampil di sini.</p>
        )}
        <ul className="divide-y divide-ink-100">
          {(daftar || []).map((item) => (
            <li key={item.docId} className="py-4 flex gap-4 items-start">
              {item.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.foto} alt="" className="h-16 w-24 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="h-16 w-24 rounded-lg bg-tosca-50 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink-900 text-sm">{item.judul}</p>
                <p className="text-xs text-ink-400 mt-0.5">{item.kategori} · {item.tanggal}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Tombol variant="ghost" onClick={() => ubah(item)} className="!py-1.5 !text-xs">Ubah</Tombol>
                <Tombol variant="bahaya" onClick={() => hapus(item)} className="!py-1.5 !text-xs">Hapus</Tombol>
              </div>
            </li>
          ))}
        </ul>
      </Kartu>
    </div>
  );
}
