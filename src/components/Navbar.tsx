"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Sparkles } from "lucide-react";
import { toast } from "sonner";

const links = [
  { label: "Home", href: "#home" },
  { label: "Find Specialists", href: "#specialists" },
  { label: "Clinics & Departments", href: "#departments" },
  { label: "How It Works", href: "#how" },
  { label: "AI Health Assistant", href: "#ai" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "glass shadow-[0_10px_40px_-18px_rgba(46,16,101,.45)]" : "bg-transparent"}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href="#home" className="flex shrink-0 items-center" aria-label="CareNova home">
          <Image src="/logo.png" alt="CareNova — Smart Care. Better Health." width={190} height={62} priority className="h-12 w-auto sm:h-14" />
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className="rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-[#2b2150] transition hover:bg-white hover:text-violet-700 hover:shadow-sm">
              {l.label === "AI Health Assistant" ? <span className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-pink-500" />{l.label}</span> : l.label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-2.5 sm:flex">
          <button onClick={() => toast.info("Login page is coming in the next phase.")} className="rounded-full bg-white/80 px-5 py-2.5 text-sm font-bold text-violet-800 ring-1 ring-violet-200 transition hover:bg-white hover:ring-violet-400">Login</button>
          <button onClick={() => toast.success("Create your CareNova account — registration opens in the next phase.")} className="grad-btn rounded-full px-5 py-2.5 text-sm font-bold text-white">Register</button>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-full bg-white p-2.5 text-violet-800 shadow-sm lg:hidden" aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="glass overflow-hidden lg:hidden">
            <div className="space-y-1 px-5 pb-5 pt-2">
              {links.map((l) => <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl bg-white/70 px-4 py-3 font-semibold text-[#2b2150]">{l.label}</Link>)}
              <div className="flex gap-2 pt-2">
                <button className="flex-1 rounded-full bg-white py-3 font-bold text-violet-800 ring-1 ring-violet-200">Login</button>
                <button className="grad-btn flex-1 rounded-full py-3 font-bold text-white">Register</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
