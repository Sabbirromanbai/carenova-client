"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";

/** Counts up numeric stat values like "৳25,500", "98.4%", "14". */
function AnimatedValue({ value }: { value: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const text = typeof value === "string" || typeof value === "number" ? String(value) : null;
  const match = text?.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  const [display, setDisplay] = useState(text ?? "");

  useEffect(() => {
    if (!match || !inView) return;
    const target = parseFloat(match[2].replace(/,/g, ""));
    const decimals = match[2].includes(".") ? match[2].split(".")[1].length : 0;
    const fmt = (n: number) => `${match[1]}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${match[3]}`;
    if (reduce) { setDisplay(fmt(target)); return; }
    const controls = animate(0, target, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (n) => setDisplay(fmt(n)) });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text]);

  if (!match) return <>{value}</>;
  return <span ref={ref}>{display}</span>;
}

export function StatCard({ icon, label, value, sub, tint, delay = 0 }: {
  icon: React.ReactNode; label: string; value: React.ReactNode; sub?: string; tint: string; delay?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5, scale: 1.015 }} whileTap={{ scale: 0.99 }} className="card-shadow group rounded-[1.75rem] bg-white p-5 ring-1 ring-violet-100">
      <div className="flex items-start justify-between gap-3">
        <span className={`icon-pop rounded-2xl bg-gradient-to-br ${tint} p-3 text-white shadow-lg`}>{icon}</span>
      </div>
      <div className="font-display mt-4 text-[1.7rem] font-extrabold leading-none text-[#171233]"><AnimatedValue value={value} /></div>
      <div className="mt-1.5 text-sm font-extrabold text-[#3b2d6b]">{label}</div>
      {sub && <div className="mt-0.5 text-xs font-semibold text-[#6b5f96]">{sub}</div>}
    </motion.div>
  );
}

export function Panel({ title, sub, action, children }: { title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="card-shadow overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-violet-100">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pb-2 pt-6">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#171233]">{title}</h2>
          {sub && <p className="mt-0.5 text-sm font-medium text-[#6b5f96]">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="px-6 pb-6 pt-3">{children}</div>
    </motion.section>
  );
}

export const thCls = "px-4 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]";
export const tdCls = "px-4 py-3.5 text-sm font-semibold text-[#3b2d6b]";

export function TableWrap({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="-mx-6 overflow-x-auto px-6">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr className="border-b border-violet-100">{head.map((h) => <th key={h} className={thCls}>{h}</th>)}</tr>
        </thead>
        <tbody className="stagger-rows">{children}</tbody>
      </table>
    </div>
  );
}

/** Defensive array extraction for API list responses. */
export function listFrom<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj[key])) return obj[key] as T[];
    for (const v of Object.values(obj)) if (Array.isArray(v)) return v as T[];
  }
  return [];
}
