"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FaMapMarkerAlt, FaDirections, FaSearchPlus, FaSearchMinus, FaTimes, FaExpand } from "react-icons/fa";
import SectionTitle from "@/components/SectionTitle";
import { siteInfo } from "@/data/siteData";

// Letakkan file gambar denah di public/images/denah-dusun.jpg (atau ubah src di bawah).
const DENAH = {
  src: "/images/PetaPlupuh.jpeg",
  width: 4535,
  height: 3855,
  alt: "Denah Dusun Plupuh",
};

const ZOOM = [1, 1.5, 2, 3];

function DenahLightbox({ onClose }) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [onClose]);

  const zoom = ZOOM[level];

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col" role="dialog" aria-modal="true" aria-label={DENAH.alt}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
        <p className="text-sm font-semibold truncate">{DENAH.alt}</p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLevel((l) => Math.max(0, l - 1))}
            disabled={level === 0}
            aria-label="Perkecil"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 flex items-center justify-center"
          >
            <FaSearchMinus />
          </button>
          <button
            type="button"
            onClick={() => setLevel((l) => Math.min(ZOOM.length - 1, l + 1))}
            disabled={level === ZOOM.length - 1}
            aria-label="Perbesar"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 flex items-center justify-center"
          >
            <FaSearchPlus />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <FaTimes />
          </button>
        </div>
      </div>

      {/* Area geser: perbesar lalu geser dengan jari/kursor */}
      <div className="flex-1 overflow-auto overscroll-contain" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={DENAH.src}
          alt={DENAH.alt}
          width={DENAH.width}
          height={DENAH.height}
          style={{ width: `${zoom * 100}%`, maxWidth: "none", height: "auto" }}
          className="block mx-auto"
          draggable={false}
        />
      </div>
      <p className="text-center text-xs text-white/60 py-2">Perbesar lalu geser untuk melihat detail</p>
    </div>
  );
}

function DenahDusun() {
  const [buka, setBuka] = useState(false);
  const [gagal, setGagal] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mt-10 bg-white rounded-3xl shadow-card overflow-hidden"
    >
      <div className="p-6 md:p-8 pb-4">
        <h3 className="font-bold text-ink-900 text-xl md:text-2xl">Denah Padukuhan</h3>
        <p className="text-ink-500 mt-2 leading-relaxed">
          Gambaran tata letak wilayah Padukuhan Plupuh. Ketuk gambar untuk memperbesar.
        </p>
      </div>

      <div className="px-4 md:px-8 pb-6 md:pb-8">
        {gagal ? (
          <div className="rounded-2xl border-2 border-dashed border-tosca-200 bg-tosca-50 py-16 text-center text-ink-400 text-sm">
            Denah dusun segera hadir.
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setBuka(true)}
            aria-label="Perbesar denah padukuhan"
            className="group relative block w-full rounded-2xl overflow-hidden border border-tosca-100 bg-tosca-50 cursor-zoom-in"
          >
            <Image
              src={DENAH.src}
              alt={DENAH.alt}
              width={DENAH.width}
              height={DENAH.height}
              sizes="(min-width: 1280px) 1200px, 100vw"
              quality={80}
              className="w-full h-auto"
              onError={() => setGagal(true)}
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-black/60 backdrop-blur px-4 py-2 text-white text-xs font-semibold group-hover:bg-black/75 transition-colors">
              <FaExpand /> Perbesar
            </span>
          </button>
        )}
      </div>

      {buka && !gagal && <DenahLightbox onClose={() => setBuka(false)} />}
    </motion.div>
  );
}

export default function Lokasi() {
  return (
    <section id="lokasi" className="py-24 md:py-32 bg-section-gradient transition-colors duration-300">
      <div className="container-app">
        <SectionTitle
          eyebrow="Kunjungi Kami"
          title="Lokasi Padukuhan"
          subtitle="Temukan lokasi Padukuhan Plupuh dan dapatkan petunjuk arah menuju kawasan kami."
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 bg-white rounded-3xl shadow-card overflow-hidden"
        >
          <div className="lg:col-span-2 h-80 lg:h-auto">
            <iframe
              title="Lokasi Padukuhan Plupuh"
              src={siteInfo.mapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "320px" }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="p-8 flex flex-col justify-center">
            <FaMapMarkerAlt className="text-tosca-600 text-3xl mb-4" />
            <h3 className="font-bold text-ink-900 text-xl mb-3">Alamat Lengkap</h3>
            <p className="text-ink-500 leading-relaxed mb-2">{siteInfo.address}</p>
            <p className="text-ink-400 text-xs mb-6">Plus code: {siteInfo.plusCode}</p>
            <a
              href={siteInfo.mapsDirectionUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 justify-center bg-tosca-600 text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-tosca-700 transition-colors"
            >
              <FaDirections /> Petunjuk Arah
            </a>
          </div>
        </motion.div>

        <DenahDusun />
      </div>
    </section>
  );
}
