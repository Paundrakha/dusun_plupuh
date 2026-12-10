"use client";

import { useEffect, useState } from "react";
import { firebaseTerkonfigurasi } from "@/lib/firebase";
import { pantauLogin, masuk, keluar, apakahAdmin, pesanError } from "@/lib/content";
import { Field, Tombol, Notice, Kartu, inputClass } from "@/components/admin/ui";
import GaleriManager from "@/components/admin/GaleriManager";
import BeritaManager from "@/components/admin/BeritaManager";
import StatistikEditor from "@/components/admin/StatistikEditor";

const TAB = [
  { id: "galeri", label: "Galeri" },
  { id: "berita", label: "Berita" },
  { id: "statistik", label: "Statistik" },
];

function FormLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const kirim = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await masuk(email.trim(), password);
    } catch (err) {
      setError(pesanError(err));
      setBusy(false);
    }
  };

  return (
    <Kartu judul="Masuk Admin" className="max-w-md mx-auto">
      <form onSubmit={kirim} className="space-y-4">
        <Field label="Email">
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Kata sandi">
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </Field>
        <Notice tipe="error">{error}</Notice>
        <Tombol type="submit" disabled={busy} className="w-full">
          {busy ? "Memeriksa..." : "Masuk"}
        </Tombol>
        <p className="text-xs text-ink-400 text-center">
          Hanya untuk perangkat padukuhan. Lupa kata sandi? Hubungi pengelola situs.
        </p>
      </form>
    </Kartu>
  );
}

export default function AdminApp() {
  const [status, setStatus] = useState("memuat"); // memuat | belumLogin | bukanAdmin | admin | error
  const [user, setUser] = useState(null);
  const [pesan, setPesan] = useState("");
  const [tab, setTab] = useState("galeri");

  useEffect(() => {
    if (!firebaseTerkonfigurasi) return;
    let berhenti = () => {};
    let batal = false;
    pantauLogin(async (u) => {
      if (batal) return;
      setUser(u);
      if (!u) return setStatus("belumLogin");
      setStatus("memuat");
      try {
        const admin = await apakahAdmin(u.uid);
        if (!batal) setStatus(admin ? "admin" : "bukanAdmin");
      } catch (err) {
        if (!batal) {
          setPesan(pesanError(err));
          setStatus("error");
        }
      }
    })
      .then((unsub) => {
        berhenti = unsub;
      })
      .catch((err) => {
        setPesan(pesanError(err));
        setStatus("error");
      });
    return () => {
      batal = true;
      berhenti();
    };
  }, []);

  if (!firebaseTerkonfigurasi) {
    return (
      <Kartu judul="Firebase belum dikonfigurasi" className="max-w-xl mx-auto">
        <p className="text-sm text-ink-600 leading-relaxed">
          Isi variabel <code className="bg-ink-50 px-1.5 py-0.5 rounded">NEXT_PUBLIC_FIREBASE_*</code> (lihat{" "}
          <code className="bg-ink-50 px-1.5 py-0.5 rounded">.env.example</code> dan <code className="bg-ink-50 px-1.5 py-0.5 rounded">docs/FIREBASE.md</code>),
          lalu jalankan ulang / deploy ulang situs.
        </p>
      </Kartu>
    );
  }

  if (status === "memuat") return <p className="text-center text-ink-500">Memuat...</p>;
  if (status === "belumLogin") return <FormLogin />;
  if (status === "error")
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <Notice tipe="error">{pesan}</Notice>
        <Tombol variant="ghost" onClick={keluar}>Keluar</Tombol>
      </div>
    );

  if (status === "bukanAdmin")
    return (
      <Kartu judul="Akun belum terdaftar sebagai admin" className="max-w-xl mx-auto">
        <p className="text-sm text-ink-600 leading-relaxed mb-4">
          Anda masuk sebagai <strong>{user?.email}</strong>, tetapi akun ini belum diberi izin mengubah konten.
          Berikan kode UID di bawah kepada pengelola situs untuk didaftarkan.
        </p>
        <code className="block break-all rounded-xl bg-ink-50 border border-ink-100 px-4 py-3 text-sm select-all">{user?.uid}</code>
        <Tombol variant="ghost" onClick={keluar} className="mt-5">Keluar</Tombol>
      </Kartu>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="flex gap-2 bg-white rounded-2xl border border-ink-100 p-1.5 shadow-card">
          {TAB.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === t.id ? "bg-tosca-600 text-white" : "text-ink-600 hover:bg-tosca-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm text-ink-500">
          <span className="hidden sm:inline">{user?.email}</span>
          <Tombol variant="ghost" onClick={keluar}>Keluar</Tombol>
        </div>
      </div>

      {tab === "galeri" && <GaleriManager />}
      {tab === "berita" && <BeritaManager />}
      {tab === "statistik" && <StatistikEditor />}
    </div>
  );
}
