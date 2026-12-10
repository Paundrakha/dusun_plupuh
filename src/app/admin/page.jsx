import AdminApp from "@/components/admin/AdminApp";

export const metadata = {
  title: "Panel Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <>
      <header className="bg-mountain-gradient pt-32 pb-14">
        <div className="container-app text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white">Panel Admin</h1>
          <p className="text-tosca-100/90 mt-3">Kelola galeri, berita, dan statistik Padukuhan Plupuh.</p>
        </div>
      </header>
      <div className="bg-section-gradient min-h-[60vh]">
        <div className="container-app py-10 md:py-14">
          <AdminApp />
        </div>
      </div>
    </>
  );
}
