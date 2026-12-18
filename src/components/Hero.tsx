"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { BadgeCheck, CalendarClock, MapPin, MonitorSmartphone, Search, ShieldCheck, Sparkles, Star, Stethoscope } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Counter } from "./Reveal";
import { INTRO_OFFSET, introWillPlay } from "@/lib/intro";
import { cities } from "@/lib/data";
import { useStats } from "@/lib/stats";

const chips = ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "Dhaka", "Chattogram"];
let introOffset = 0;
const fade = (d: number) => ({ initial: { opacity: 0, y: 34 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: d + introOffset, ease: [0.22, 1, 0.36, 1] as const } });

export default function Hero() {
  const router = useRouter();
  // On a first visit the intro curtain lifts at ~1.1s; stagger hero in after it.
  introOffset = introWillPlay() ? INTRO_OFFSET : 0;
  const [specialty, setSpecialty] = useState("");
  const [city, setCity] = useState("");
  const [mode, setMode] = useState("");
  const stats = useStats();
  const search = (q: string, c: string, m = mode) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("search", q.trim());
    if (c.trim()) params.set("city", c.trim());
    if (m) params.set("mode", m);
    router.push(`/find-specialists${params.toString() ? `?${params}` : ""}`);
  };
  return (
    <section id="home" className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
      <div className="blob absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-violet-400/45" />
      <div className="blob absolute right-[-8rem] top-40 h-[26rem] w-[26rem] rounded-full bg-pink-400/40" style={{ animationDelay: "-5s" }} />
      <div className="blob absolute bottom-[-10rem] left-1/3 h-[24rem] w-[24rem] rounded-full bg-cyan-300/40" style={{ animationDelay: "-9s" }} />
      <div className="ghost-word font-display pointer-events-none absolute -right-6 top-24 hidden select-none text-[11rem] font-extrabold leading-none xl:block">Nova</div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
        <div>
          <motion.div {...fade(0.05)} className="inline-flex items-center gap-2 rounded-full bg-white/85 py-1.5 pl-1.5 pr-4 text-[13px] font-bold text-violet-800 shadow-sm ring-1 ring-violet-200">
            <span className="pulse-ring rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">Live</span>
            Verified specialists · Real-time slots across Bangladesh
          </motion.div>

          <motion.h1 {...fade(0.15)} className="font-display mt-6 text-[2.75rem] font-extrabold leading-[1.04] tracking-tight text-[#171233] sm:text-6xl lg:text-[4.4rem]">
            Smart Care.
            <br />
            <span className="grad-text grad-text-anim">Better Health.</span>
            <br />
            <span className="text-[0.62em] font-bold text-[#3b2d6b]">Book a specialist in minutes.</span>
          </motion.h1>

          <motion.p {...fade(0.25)} className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#554a7d]">
            Find BMDC-verified doctors by department, city and fee. Pick a real-time slot, pay securely online, and meet in-person or online — guided by our AI health assistant.
          </motion.p>

          <motion.form {...fade(0.35)} onSubmit={(e) => { e.preventDefault(); search(specialty, city); }}
            className="card-shadow mt-8 grid gap-2 rounded-[1.75rem] bg-white p-2.5 sm:grid-cols-[1.1fr_.6fr_1.25fr_auto] sm:items-center sm:rounded-full">
            <label className="flex items-center gap-2.5 rounded-full bg-violet-50 px-4 py-3 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-violet-400">
              <Stethoscope className="h-5 w-5 shrink-0 text-violet-600" />
              <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Specialty" className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-[#8a7fb5]" />
            </label>
            <label className="flex items-center gap-2.5 rounded-full px-4 py-3 ring-1 ring-transparent transition focus-within:bg-violet-50 focus-within:ring-violet-400">
              <MapPin className="h-5 w-5 shrink-0 text-pink-500" />
              <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City" className="w-full min-w-0 appearance-none bg-transparent text-sm font-semibold outline-none">
                <option value="">City</option>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2.5 rounded-full px-4 py-3 ring-1 ring-transparent transition focus-within:bg-violet-50 focus-within:ring-violet-400">
              <MonitorSmartphone className="h-5 w-5 shrink-0 text-cyan-600" />
              <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Consultation mode" className="w-full min-w-0 bg-transparent appearance-none pr-4 text-[13px] font-semibold outline-none">
                <option value="">Online+Visit</option><option value="Online">Online only</option><option value="In-Person">In-person only</option>
              </select>
            </label>
            <button className="grad-btn flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white">
              <Search className="h-4.5 w-4.5" /> Search
            </button>
          </motion.form>

          <motion.div {...fade(0.45)} className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#554a7d]">Popular:</span>
            {chips.map((c) => (
              <button key={c} onClick={() => (["Dhaka", "Chattogram"].includes(c) ? search("", c) : search(c, ""))} className="chip-anim rounded-full bg-white/85 px-3.5 py-1.5 text-[13px] font-bold text-violet-800 ring-1 ring-violet-200 hover:bg-violet-600 hover:text-white">{c}</button>
            ))}
          </motion.div>

          <motion.div {...fade(0.55)} className="mt-10 grid max-w-lg grid-cols-3 gap-4">
            {[
              { v: stats ? <Counter to={stats.verifiedDoctors} /> : "—", l: "Verified doctors" },
              { v: stats ? <Counter to={stats.departments} /> : "—", l: "Departments" },
              { v: stats?.averageRating != null ? <Counter to={stats.averageRating} suffix="/5" decimals={1} /> : "—", l: "Patient rating" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-2xl font-extrabold text-[#171233] sm:text-3xl">{s.v}</div>
                <div className="mt-0.5 text-[13px] font-semibold text-[#6b5f96]">{s.l}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.3 + introOffset, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-[560px]">
          <div className="relative h-[430px] overflow-hidden rounded-[2.75rem] bg-gradient-to-br from-[#2a1065] via-[#4c1d95] to-[#9d174d] shadow-[0_45px_90px_-35px_rgba(76,29,149,.75)] sm:h-[520px]">
            {/* Hero care moment — Pexels free stock video by Pavel Danilyuk (https://www.pexels.com/video/a-female-doctor-using-a-stethoscope-on-a-patient-7579594/), trimmed to a 10s seamless loop */}
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src="/hero-care.mp4"
              poster="/hero-care-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Doctor gently checking a young patient with a stethoscope"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a1065]/55 via-transparent to-violet-600/20" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(34,211,238,.28),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(236,72,153,.35),transparent_45%)]" />
            <svg className="absolute bottom-16 left-0 w-full opacity-70" viewBox="0 0 560 60" fill="none" aria-hidden="true">
              <motion.path
                d="M0 30 H150 L175 8 L205 52 L230 30 H360 L385 12 L412 48 L435 30 H560"
                stroke="url(#pulseGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              <defs>
                <linearGradient id="pulseGrad" x1="0" x2="560" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#22d3ee" /><stop offset="0.55" stopColor="#a78bfa" /><stop offset="1" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute left-5 top-5 rounded-full bg-white/15 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-white backdrop-blur">Live Care Moments</div>
          </div>

          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="glass card-shadow absolute -left-3 top-16 flex items-center gap-3 rounded-3xl p-3 pr-5 sm:-left-10">
            <Image src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=80" alt="Dr. Farhana Rahman" width={52} height={52} className="h-13 w-13 rounded-2xl object-cover" />
            <div>
              <div className="flex items-center gap-1 text-sm font-extrabold">Dr. Farhana Rahman <BadgeCheck className="h-4 w-4 text-cyan-600" /></div>
              <div className="flex items-center gap-1 text-xs font-bold text-[#6b5f96]"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> 4.9 · Cardiology · Dhaka</div>
            </div>
          </motion.div>

          <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="glass card-shadow absolute -right-2 bottom-24 rounded-3xl p-4 sm:-right-8">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-violet-700"><CalendarClock className="h-4 w-4 text-pink-500" /> Next slot</div>
            <div className="font-display mt-1 text-lg font-extrabold">Today, 6:30 PM</div>
            <div className="text-xs font-bold text-emerald-600">● 3 slots left online</div>
          </motion.div>

          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
            className="card-shadow absolute -bottom-6 left-5 flex max-w-[290px] items-start gap-3 rounded-3xl bg-[#1e1040] p-4 text-white sm:left-2">
            <span className="float-slow rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 p-2.5"><Sparkles className="h-5 w-5" /></span>
            <div>
              <div className="text-sm font-extrabold">AI Triage</div>
              <p className="mt-0.5 text-[13px] leading-snug text-violet-200">“Migraine since morning” → <b className="text-white">Neurology</b> recommended</p>
            </div>
          </motion.div>

          <div className="float-slow absolute -top-4 right-6 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-extrabold text-violet-800 shadow-lg">
            <ShieldCheck className="h-4 w-4 text-emerald-500" /> SSLCommerz Secure
          </div>
        </motion.div>
      </div>
    </section>
  );
}
