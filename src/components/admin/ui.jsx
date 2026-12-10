"use client";

export const inputClass =
  "w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-tosca-400 focus:border-tosca-400 disabled:bg-ink-50";

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-ink-700 mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-ink-400 mt-1">{hint}</span>}
    </label>
  );
}

export function Tombol({ children, variant = "primary", className = "", ...props }) {
  const v = {
    primary: "bg-tosca-600 text-white hover:bg-tosca-700 disabled:bg-tosca-300",
    ghost: "bg-white text-ink-700 border border-ink-200 hover:bg-ink-50 disabled:opacity-50",
    bahaya: "bg-white text-red-600 border border-red-200 hover:bg-red-50 disabled:opacity-50",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:cursor-not-allowed ${v} ${className}`}
    >
      {children}
    </button>
  );
}

export function Notice({ tipe = "info", children }) {
  if (!children) return null;
  const c = {
    info: "bg-tosca-50 border-tosca-200 text-tosca-800",
    sukses: "bg-forest-50 border-forest-200 text-forest-800",
    error: "bg-red-50 border-red-200 text-red-700",
    peringatan: "bg-harvest-50 border-harvest-200 text-harvest-800",
  }[tipe];
  return (
    <div role={tipe === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${c}`}>
      {children}
    </div>
  );
}

export function Kartu({ judul, children, className = "" }) {
  return (
    <section className={`bg-white rounded-2xl border border-ink-100 shadow-card p-5 md:p-7 ${className}`}>
      {judul && <h2 className="text-lg font-bold text-ink-900 mb-5">{judul}</h2>}
      {children}
    </section>
  );
}
