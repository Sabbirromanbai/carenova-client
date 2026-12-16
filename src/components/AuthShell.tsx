"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, CalendarClock, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "./Navbar";
import BrandLogo from "./BrandLogo";

export default function AuthShell({ title, sub, children, wide }: { title: string; sub: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <main>
      <Navbar />
      <section className="relative overflow-hidden pb-24 pt-32 sm:pt-36">
        <div className="blob absolute -left-32 top-16 h-96 w-96 rounded-full bg-violet-400/45" />
        <div className="blob absolute -right-24 top-48 h-80 w-80 rounded-full bg-pink-400/40" style={{ animationDelay: "-6s" }} />
        <div className="ghost-word font-display pointer-events-none absolute right-0 top-24 hidden text-[9rem] font-extrabold leading-none xl:block">Nova</div>
        <div className={`relative mx-auto grid items-center gap-12 px-4 sm:px-6 lg:px-8 ${wide ? "max-w-6xl lg:grid-cols-[.85fr_1.15fr]" : "max-w-5xl lg:grid-cols-2"}`}>
          <motion.div initial={{ opacity: 0, x: -34 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="hidden lg:block">
            <BrandLogo size="lg" />
            <h2 className="font-display mt-7 text-5xl font-extrabold leading-[1.08] tracking-tight text-[#171233]">
              Smart Care.<br /><span className="grad-text grad-text-anim">Better Health.</span>
            </h2>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-[#554a7d]">
              One account for patients and specialists — real-time slots, AI triage, secure payments and digital prescriptions across Bangladesh.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                { icon: BadgeCheck, text: "BMDC-verified specialists only" },
                { icon: CalendarClock, text: "Real-time slots — no double booking" },
                { icon: ShieldCheck, text: "SSLCommerz secure payment & receipts" },
                { icon: Sparkles, text: "Nova AI triage in Bangla & English" },
              ].map((i, idx) => (
                <motion.li key={i.text} initial={{ opacity: 0, x: -22 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55, delay: 0.35 + idx * 0.11, ease: [0.22, 1, 0.36, 1] }} className="group flex items-center gap-3.5 font-bold text-[#3b2d6b]">
                  <span className="icon-pop rounded-2xl bg-white p-2.5 text-violet-700 shadow-sm ring-1 ring-violet-200"><i.icon className="h-5 w-5" /></span>
                  {i.text}
                </motion.li>
              ))}
            </ul>
            <p className="mt-9 text-sm font-semibold text-[#6b5f96]">
              New to CareNova? <Link href="/register" className="font-extrabold text-violet-700 hover:text-pink-600">Create an account</Link>
              {" · "}Already registered? <Link href="/login" className="font-extrabold text-violet-700 hover:text-pink-600">Sign in</Link>
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="card-shadow rounded-[2.25rem] bg-white p-6 ring-1 ring-violet-100 sm:p-9">
            <div className="text-center lg:text-left">
              <Image src="/logo-icon.png" alt="CareNova icon" width={64} height={56} className="logo-float mx-auto h-14 w-auto drop-shadow-[0_10px_20px_rgba(124,58,237,0.4)] lg:mx-0" />
              <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#171233]">{title}</h1>
              <p className="mt-1.5 text-sm font-medium text-[#554a7d]">{sub}</p>
            </div>
            <div className="mt-7">{children}</div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
