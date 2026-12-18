"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, HeartPulse, ShieldCheck, Sparkles, Stethoscope, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal, { Counter } from "@/components/Reveal";
import { Eyebrow, PageHero } from "@/components/ui";
import { testimonials } from "@/lib/data";
import { useStats } from "@/lib/stats";

const values = [
  { icon: BadgeCheck, tint: "from-blue-600 to-cyan-500", title: "Trust first", desc: "Every specialist is BMDC-verified by a human admin before listing. Fees and reviews are public — always." },
  { icon: HeartPulse, tint: "from-rose-500 to-pink-500", title: "Patient-first care", desc: "From Bangla symptom triage to digital prescriptions, every feature starts with the patient's experience." },
  { icon: Sparkles, tint: "from-violet-600 to-purple-500", title: "Smart technology", desc: "AI triage, real-time slot locking and secure payments remove the friction between you and your doctor." },
  { icon: ShieldCheck, tint: "from-emerald-500 to-teal-500", title: "Safety & privacy", desc: "Payments are processed securely online; your health information stays in your account, visible only to your doctor." },
];

export default function AboutPage() {
  const stats = useStats();
  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="About CareNova"
        title={<>Specialist care for <span className="grad-text">every Bangladeshi</span></>}
        sub="CareNova was born in Chattogram with a simple frustration: finding the right specialist meant queues, phone calls and guesswork. We built the platform we wished existed."
      />

      <section className="relative mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="grid items-center gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="card-shadow relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#2a1065] via-violet-800 to-pink-700 p-8 text-white sm:p-11">
              <div className="blob absolute -right-16 -top-16 h-64 w-64 rounded-full bg-pink-400/50" />
              <div className="blob absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-cyan-400/40" style={{ animationDelay: "-6s" }} />
              <div className="relative">
                <Eyebrow>Our Mission</Eyebrow>
                <h2 className="font-display mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
                  “Smart Care. Better Health.” — for Dhaka to Teknaf.
                </h2>
                <p className="mt-4 leading-relaxed text-violet-100">
                  Whether you are a new mother in Sylhet looking for a pediatrician at midnight, or a son in Chattogram booking a cardiologist for his father — CareNova shows you verified specialists, real slots and honest fees in minutes.
                </p>
                <div className="mt-9 grid grid-cols-3 gap-4">
                  {[
                    { v: stats ? <Counter to={stats.verifiedDoctors} /> : "—", l: "Verified doctors" },
                    { v: stats ? <Counter to={stats.departments} /> : "—", l: "Departments" },
                    { v: stats?.averageRating != null ? <Counter to={stats.averageRating} suffix="/5" decimals={1} /> : "—", l: "Patient rating" },
                  ].map((s) => (
                    <div key={s.l} className="rounded-3xl bg-white/10 px-4 py-4 ring-1 ring-white/20 backdrop-blur">
                      <div className="font-display text-2xl font-extrabold sm:text-3xl">{s.v}</div>
                      <div className="mt-0.5 text-xs font-bold text-violet-200">{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.07} className="h-full">
                <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 280, damping: 22 }} className="card-shadow group h-full rounded-[2rem] bg-white p-6">
                  <span className={`icon-pop inline-flex rounded-3xl bg-gradient-to-br ${v.tint} p-3.5 text-white shadow-lg`}><v.icon className="h-6 w-6" /></span>
                  <h3 className="font-display mt-4 text-lg font-extrabold text-[#171233]">{v.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#554a7d]">{v.desc}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={0.08}>
          <div className="card-shadow mt-6 grid items-center gap-8 rounded-[2.5rem] bg-white p-8 sm:p-11 lg:grid-cols-[1.15fr_.85fr]">
            <div>
              <Eyebrow>For Doctors &amp; Clinics</Eyebrow>
              <h3 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#171233]">Grow your practice with CareNova</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-[#554a7d]">
                Publish your slots, manage your patient queue, write digital prescriptions and track earnings with built-in analytics. Verification takes one admin review of your BMDC registration.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {["Slot & queue management", "Digital prescriptions", "Earnings analytics", "Online + in-person visits"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5 text-sm font-bold text-[#3b2d6b]">
                    <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-emerald-500" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/register" className="grad-btn flex items-center justify-center gap-2 rounded-full py-4 text-sm font-extrabold text-white">
                <Stethoscope className="h-5 w-5" /> Join as a Doctor
              </Link>
              <Link href="/find-specialists" className="flex items-center justify-center gap-2 rounded-full bg-[#1e1040] py-4 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-violet-800">
                <Users className="h-5 w-5" /> Meet our specialists <ArrowRight className="h-4.5 w-4.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { title: "Medical Advisory Team", desc: "Senior specialists from Cardiology, Neurology and General Medicine review our triage guidance, verification standards and prescription safety rules." },
            { title: "Partner Centers", desc: "CareNova specialists practice at partner hospitals and diagnostic centers across Dhaka, Chattogram, Sylhet, Khulna and Rajshahi — each clinic shown on the doctor profile." },
            { title: "Clinical Standards", desc: "BMDC verification before listing, transparent fees, digital prescription records, and an emergency-first rule: red-flag symptoms are directed to 999 immediately." },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.07} className="h-full">
              <div className="card-shadow h-full rounded-[2rem] bg-white p-6">
                <h3 className="font-display text-lg font-extrabold text-[#171233]">{c.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#554a7d]">{c.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="text-center">
          <Eyebrow>Patient Stories</Eyebrow>
          <h2 className="font-display mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Loved across <span className="grad-text">Bangladesh</span></h2>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.07} className="h-full">
              <motion.figure whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 280, damping: 22 }} className="card-shadow group flex h-full flex-col rounded-[2rem] bg-white p-6">
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, s) => (
                    <span key={s} className="text-lg leading-none text-amber-400">★</span>
                  ))}
                </div>
                <blockquote className="mt-3.5 flex-1 text-[15px] leading-relaxed text-[#3b2d6b]">“{t.text}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-sm font-extrabold text-white">
                    {t.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <span>
                    <span className="block text-sm font-extrabold text-[#171233]">{t.name}</span>
                    <span className="block text-xs font-bold text-[#6b5f96]">{t.place}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </Reveal>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
