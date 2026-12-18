"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useState } from "react";

export const inputCls =
  "field w-full rounded-2xl bg-violet-50/80 px-4 py-3 text-sm font-semibold text-[#171233] outline-none ring-1 ring-violet-200 transition placeholder:font-medium placeholder:text-[#9a8cc4] focus:bg-white focus:ring-2 focus:ring-violet-500";
export const labelCls = "mb-1.5 block text-[13px] font-extrabold text-[#3b2d6b]";

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.16em] text-violet-700 shadow-sm ring-1 ring-violet-200">
      <Sparkles className="float-slow h-3.5 w-3.5 text-pink-500" />
      {children}
    </span>
  );
}

export function PageHero({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub?: string }) {
  return (
    <section className="relative overflow-hidden pb-10 pt-32 sm:pt-36">
      <div className="blob absolute -left-32 top-6 h-80 w-80 rounded-full bg-violet-400/40" />
      <div className="blob absolute -right-24 top-24 h-72 w-72 rounded-full bg-pink-400/35" style={{ animationDelay: "-6s" }} />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="font-display mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-[#171233] sm:text-5xl">{title}</h1>
          {sub && <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#554a7d]">{sub}</p>}
        </motion.div>
      </div>
    </section>
  );
}

const statusStyles: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700 ring-amber-200",
  Confirmed: "bg-violet-100 text-violet-700 ring-violet-200",
  "In-Progress": "bg-cyan-100 text-cyan-700 ring-cyan-200",
  Completed: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  Cancelled: "bg-rose-100 text-rose-700 ring-rose-200",
  Paid: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  Unpaid: "bg-rose-100 text-rose-700 ring-rose-200",
  Available: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  Booked: "bg-rose-100 text-rose-700 ring-rose-200",
  active: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  suspended: "bg-rose-100 text-rose-700 ring-rose-200",
  pending: "bg-amber-100 text-amber-700 ring-amber-200",
  approved: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-100 text-rose-700 ring-rose-200",
  Failed: "bg-rose-100 text-rose-700 ring-rose-200",
  available: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  booked: "bg-rose-100 text-rose-700 ring-rose-200",
};

export function StatusPill({ status }: { status?: string }) {
  const s = status || "Pending";
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold capitalize ring-1 ${statusStyles[s] || "bg-violet-100 text-violet-700 ring-violet-200"}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${["Available","Pending","In-Progress"].includes(s) ? "heartbeat-dot" : ""}`} />
      {s}
    </span>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16" role="status" aria-label={label}>
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* soft pulse halo */}
        <span className="absolute inset-0 animate-ping rounded-full bg-violet-400/25" />
        {/* spinning gradient ring */}
        <span
          className="absolute inset-0 animate-spin rounded-full"
          style={{
            background: "conic-gradient(from 0deg, transparent 0%, #2563eb 25%, #7c3aed 55%, #ec4899 80%, transparent 100%)",
            WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))",
            animationDuration: "1.4s",
          }}
        />
        {/* orbiting dot */}
        <span className="absolute inset-0 animate-spin" style={{ animationDuration: "2.8s", animationDirection: "reverse" }}>
          <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.8)]" />
        </span>
        {/* CareNova logo, gentle heartbeat scale */}
        <motion.img
          src="/logo-icon.png"
          alt="CareNova"
          className="relative h-14 w-14 object-contain drop-shadow-[0_6px_16px_rgba(124,58,237,0.45)]"
          animate={{ scale: [1, 1.12, 1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="flex items-center gap-1.5 text-sm font-extrabold text-violet-800 dark:text-violet-200">
        {label}
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-violet-600 to-pink-500"
              animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
        </span>
      </p>
    </div>
  );
}

export function SkeletonCards({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading" role="status">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
          className="overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-violet-100">
          <div className="skeleton-shine h-44" />
          <div className="space-y-3 p-5">
            <div className="skeleton-shine h-4 w-2/3 rounded-full" />
            <div className="skeleton-shine h-3.5 w-1/2 rounded-full" />
            <div className="skeleton-shine h-10 w-full rounded-full" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, sub, action }: { icon: React.ReactNode; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="card-shadow rounded-[2rem] bg-white px-6 py-14 text-center">
      <span className="float-slow mx-auto inline-flex rounded-3xl bg-gradient-to-br from-violet-600 to-pink-500 p-4 text-white shadow-lg">{icon}</span>
      <h3 className="font-display mt-5 text-xl font-extrabold text-[#171233]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#554a7d]">{sub}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-end justify-center bg-[#150a33]/60 p-3 backdrop-blur-sm sm:items-center" onClick={onClose}>
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[92vh] w-full overflow-y-auto rounded-[2rem] bg-white px-6 pt-6 pb-24 shadow-2xl sm:p-8 ${wide ? "max-w-2xl" : "max-w-lg"}`}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-extrabold text-[#171233]">{title}</h3>
              <button onClick={onClose} aria-label="Close" className="rounded-full bg-violet-50 p-2 text-violet-800 transition hover:bg-violet-600 hover:text-white"><X className="h-4.5 w-4.5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = "Yes, confirm", busy }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; confirmLabel?: string; busy?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-[15px] leading-relaxed text-[#554a7d]">{message}</p>
      <div className="mt-7 flex gap-3">
        <button onClick={onClose} className="flex-1 rounded-full bg-violet-50 py-3 text-sm font-extrabold text-violet-800 ring-1 ring-violet-200 transition hover:bg-violet-100">Keep it</button>
        <button onClick={onConfirm} disabled={busy} className="flex-1 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 py-3 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60">
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Avatar({ name, image, size = "h-11 w-11 text-sm" }: { name?: string; image?: string; size?: string }) {
  const [err, setErr] = useState(false);
  const initials = (name || "CN").replace(/^Dr\.\s*/i, "").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  if (image && !err) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={name || "User"} onError={() => setErr(true)} className={`${size} shrink-0 rounded-full object-cover ring-2 ring-violet-200`} />;
  }
  return (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-violet-600 to-pink-500 font-extrabold text-white ring-2 ring-violet-200`}>
      {initials}
    </span>
  );
}

export function BarChart({ data, valueKey, labelKey, format }: { data: Record<string, unknown>[]; valueKey: string; labelKey: string; format?: (n: number) => string }) {
  const values = data.map((d) => Number(d[valueKey]) || 0);
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-52 items-end gap-2 sm:gap-3">
      {data.map((d, i) => {
        const v = values[i];
        return (
          <div key={i} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="translate-y-1 text-[11px] font-extrabold text-violet-700 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">{format ? format(v) : v}</span>
            <motion.div
              initial={{ height: 0 }} whileInView={{ height: `${Math.max((v / max) * 82, 3)}%` }} viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-12 rounded-t-2xl bg-gradient-to-t from-blue-600 via-violet-600 to-pink-500 shadow-[0_10px_24px_-10px_rgba(109,40,217,.7)] transition-[filter] duration-300 group-hover:brightness-125"
              style={{ minHeight: 6 }}
            />
            <span className="max-w-full truncate text-[11px] font-bold text-[#6b5f96]">{String(d[labelKey])}</span>
          </div>
        );
      })}
    </div>
  );
}
