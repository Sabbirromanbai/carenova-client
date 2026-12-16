"use client";
import { motion } from "framer-motion";
export default function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
export function Counter({ to, suffix = "", decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  return (
    <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
      <motion.span
        initial={{ "--n": 0 } as never}
        whileInView={{ "--n": to } as never}
        viewport={{ once: true }}
        transition={{ duration: 1.8, ease: "easeOut" }}
        onUpdate={(latest: Record<string, number>) => {
          const el = document.getElementById(`counter-${to}-${suffix}`);
          if (el && latest["--n"] !== undefined) el.textContent = Number(latest["--n"]).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
        }}
      />
      <span id={`counter-${to}-${suffix}`}>0{suffix}</span>
    </motion.span>
  );
}
