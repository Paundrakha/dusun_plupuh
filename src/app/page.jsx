import Hero from "@/sections/Hero";
import Profil from "@/sections/Profil";
import Statistik from "@/sections/Statistik";
import Potensi from "@/sections/Potensi";
import Wisata from "@/sections/Wisata";
import Berita from "@/sections/Berita";
import Galeri from "@/sections/Galeri";
import Lokasi from "@/sections/Lokasi";
import Kontak from "@/sections/Kontak";
import { og } from "@/lib/site";

// Judul & deskripsi beranda diambil dari src/app/layout.jsx
export const metadata = {
  alternates: { canonical: "/" },
  openGraph: og("/"),
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Profil />
      <Statistik />
      <Potensi />
      <Wisata />
      <Berita />
      <Galeri />
      <Lokasi />
      <Kontak />
    </>
  );
}
