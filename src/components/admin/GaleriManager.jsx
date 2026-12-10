"use client";

import { useCallback, useEffect, useState } from "react";
import { ambilGaleri, tambahGaleri, hapusGaleri, bersihkanCache, pesanError } from "@/lib/content";
import { kompresGambar } from "@/lib/image";
import { galeriData } from "@/data/siteData";
import { Field, Tombol, Notice, Kartu, inputClass } from "@/components/admin/ui";

const kategoriBawaan = [...new Set(galeriData.map((g) => g.kategori))];

export default function GaleriManager() {
  const [daftar, setDaftar] = useState(null);
  const [files, setFiles] = useState([]);
  const [kategori, setKategori] = useState(kategoriBawaan[0] || "");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [progres, setProgres] = useState("");
  const [pesan, setPesan] = useState({ tipe: "info", teks: "" });

  const muat = useCallback(async () => {
    bersihkanCache();
    try {
      setDaftar(await ambilGaleri());
    } catch (err) {
      setPesan({ tipe: "error", teks: pesanError(err) });
      setDaftar([]);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  const unggah = async (e) => {
    e.preventDefault();
    if (files.length === 0) return setPesan({ tipe: "error", teks: "Pilih minimal satu foto." });
    if (!kategori.trim()) return setPesan({ tipe: "error", teks: "Isi kategori." });

    setBusy(true);
    setPesan({ tipe: "info", teks: "" });
    let berhasil = 0;
    try {
      for (let i = 0; i < files.length; i++) {
        setProgres(`Mengunggah foto ${i + 1} dari ${files.length}...`);
        const thumb = await kompresGambar(files[i], { sisiMaks: 640, kualitas: 0.7, batasKarakter: 120_000 });
        const full = await kompresGambar(files[i], { sisiMaks: 1280, kualitas: 0.75, batasKarakter: 700_000 });
        await tambahGaleri({
          kategori: kategori.trim(),
          caption: caption.trim() || files[i].name.replace(/\.[^.]+$/, ""),
          thumb,
          full,
        });
        berhasil++;
      }
      setPesan({ tipe: "sukses", teks: `${berhasil} foto berhasil ditambahkan.` });
      setFiles([]);
      setCaption("");
      e.target.reset();
    } catch (err) {
      setPesan({
        tipe: "error",
        teks: `${berhasil > 0 ? `${berhasil} foto berhasil, tetapi ` : ""}${err.code ? pesanError(err) : err.message}`,
      });
    } finally {
      setBusy(false);
      setProgres("");
      muat();
    }
  };

  const hapus = async (item) => {
    if (!window.confirm(`Hapus foto "${item.caption}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await hapusGaleri(item.docId);
      setPesan({ tipe: "sukses", teks: "Foto dihapus." });
      muat();
    } catch (err) {
      setPesan({ tipe: "error", teks: pesanError(err) });
    }
  };

  return (
    <div className="space-y-6">
      <Kartu judul="Tambah Foto">
        <form onSubmit={unggah} className="space-y-4">
          <Field label="Foto (boleh pilih beberapa)" hint="JPG / PNG / WebP. Foto otomatis dikecilkan sebelum disimpan.">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles([...e.target.files])}
              className={`${inputClass} file:mr-4 file:rounded-lg file:border-0 file:bg-tosca-50 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-tosca-700`}
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Kategori" hint="Pilih yang ada atau ketik kategori baru.">
              <input list="kategori-galeri" value={kategori} onChange={(e) => setKategori(e.target.value)} className={inputClass} maxLength={40} />
              <datalist id="kategori-galeri">
                {[...new Set([...kategoriBawaan, ...(daftar || []).map((d) => d.kategori)])].map((k) => (
                  <option key={k} value={k} />
                ))}
              </datalist>
            </Field>
            <Field label="Keterangan foto" hint="Kosongkan untuk memakai nama file.">
              <input value={caption} onChange={(e) => setCaption(e.target.value)} className={inputClass} maxLength={100} />
            </Field>
          </div>
          <Notice tipe={pesan.tipe}>{pesan.teks}</Notice>
          <Notice>{progres}</Notice>
          <Tombol type="submit" disabled={busy}>{busy ? "Mengunggah..." : "Unggah"}</Tombol>
        </form>
      </Kartu>

      <Kartu judul={`Foto yang Ditambahkan Admin${daftar ? ` (${daftar.length})` : ""}`}>
        {daftar === null && <p className="text-sm text-ink-500">Memuat...</p>}
        {daftar && daftar.length === 0 && (
          <p className="text-sm text-ink-500">Belum ada foto tambahan. Foto bawaan situs tidak tampil di sini.</p>
        )}
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(daftar || []).map((item) => (
            <li key={item.docId} className="rounded-xl overflow-hidden border border-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.caption} className="w-full h-28 object-cover" />
              <div className="p-3">
                <p className="text-xs font-semibold text-ink-800 truncate">{item.caption}</p>
                <p className="text-[11px] text-ink-400 truncate mb-2">{item.kategori}</p>
                <Tombol variant="bahaya" onClick={() => hapus(item)} className="w-full !py-1.5 !text-xs">Hapus</Tombol>
              </div>
            </li>
          ))}
        </ul>
      </Kartu>
    </div>
  );
}
