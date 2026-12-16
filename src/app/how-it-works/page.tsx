"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CalendarCheck2, ChevronDown, CreditCard, FileText,
  SearchCheck, ShieldCheck, Sparkles, Video,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Eyebrow, PageHero } from "@/components/ui";
import { faqs } from "@/lib/data";

const steps = [
  { icon: SearchCheck, title: "Find Your Doctor", tint: "from-blue-600 to-cyan-500",
    desc: "Search by department, symptom, city or consultation fee — or describe your symptoms to Nova AI and get guided to the right specialist.",
    points: ["BMDC-verified profiles with real reviews", "Transparent fees, no hidden charges", "Filter by city, department and price"] },
  { icon: CalendarCheck2, title: "Pick a Real-Time Slot", tint: "from-violet-600 to-purple-500",
    desc: "See live availability for online and in-person consultations. Your chosen slot locks instantly — double booking is impossible.",
    points: ["Online video or in-person clinic visits", "Instant slot reservation", "Symptoms shared with the doctor in advance"] },
  { icon: CreditCard, title: "Pay Securely", tint: "from-fuchsia-500 to-pink-500",
    desc: "Pay with bKash, Nagad, Rocket or card through SSLCommerz, Bangladesh's trusted gateway. Get a booking reference and PDF receipt instantly.",
    points: ["bKash, Nagad, Rocket & all cards", "Instant digital receipt (PDF)", "Payment history in your dashboard"] },
  { icon: Video, title: "Get Consultation", tint: "from-emerald-500 to-teal-500",
    desc: "Join your video consultation from the dashboard, or visit the clinic at your slot time. Your digital prescription is saved to your account.",
    points: ["One-tap Join for online visits", "Digital prescription & notes", "Rate your doctor after the visit"] },
];

export default function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="How It Works"
        title={<>From symptom to specialist in <span className="grad-text">4 simple steps</span></>}
        sub="No hospital queues, no phone tag, no uncertainty. CareNova brings verified specialist care to your phone — anywhere in Bangladesh."
      />

      <section className="relative mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={(i % 2) * 0.1} className="h-full">
              <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="card-shadow group relative h-full overflow-hidden rounded-[2rem] bg-white p-7 sm:p-8">
                <span className="font-display absolute right-7 top-5 text-6xl font-extrabold text-violet-100">0{i + 1}</span>
                <span className={`icon-pop relative inline-flex rounded-3xl bg-gradient-to-br ${s.tint} p-4 text-white shadow-lg`}><s.icon className="h-7 w-7" /></span>
                <h3 className="font-display relative mt-6 text-2xl font-extrabold text-[#171233]">{s.title}</h3>
                <p className="relative mt-2.5 leading-relaxed text-[#554a7d]">{s.desc}</p>
                <ul className="relative mt-5 space-y-2.5">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm font-bold text-[#3b2d6b]">
                      <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-emerald-500" /> {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="relative mt-6 overflow-hidden rounded-[2.5rem] bg-[#1e1040] px-7 py-10 text-white sm:px-12">
            <div className="blob absolute -left-16 -top-16 h-64 w-64 rounded-full bg-violet-600/60" />
            <div className="blob absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-pink-600/50" style={{ animationDelay: "-6s" }} />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_.8fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.16em] text-pink-200 ring-1 ring-white/20">
                  <Sparkles className="h-3.5 w-3.5" /> Not sure where to start?
                </span>
                <h3 className="font-display mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">Ask Nova AI about your symptoms first.</h3>
                <p className="mt-3 max-w-lg leading-relaxed text-violet-200">
                  Describe how you feel in Bangla or English. Nova AI triages your condition, recommends the right department, and shows verified specialists with open slots.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link href="/ai-assistant" className="grad-btn flex items-center gap-2 rounded-full px-7 py-4 text-sm font-extrabold text-white">
                  <Sparkles className="h-5 w-5" /> Chat with Nova AI
                </Link>
                <Link href="/find-specialists" className="flex items-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-violet-800 shadow-xl transition hover:-translate-y-0.5">
                  Browse specialists <ArrowRight className="h-4.5 w-4.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: "Verified & safe", desc: "Every doctor's BMDC registration is checked by our admin team before listing." },
            { icon: FileText, title: "Digital records", desc: "Prescriptions, receipts and payment history live safely in your dashboard." },
            { icon: CreditCard, title: "Honest pricing", desc: "The fee you see is the fee you pay — shown upfront on every profile." },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08} className="h-full">
              <div className="card-shadow card-lift group h-full rounded-[2rem] bg-white p-7">
                <span className="icon-pop inline-flex rounded-3xl bg-gradient-to-br from-violet-600 to-pink-500 p-3.5 text-white shadow-lg"><c.icon className="h-6 w-6" /></span>
                <h3 className="font-display mt-5 text-xl font-extrabold text-[#171233]">{c.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#554a7d]">{c.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="text-center">
          <Eyebrow>Frequently Asked Questions</Eyebrow>
          <h2 className="font-display mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Questions? <span className="grad-text">Answered.</span></h2>
        </Reveal>
        <div className="mt-12 space-y-3.5">
          {faqs.map((f, i) => {
            const open = openFaq === i;
            return (
              <Reveal key={f.q} delay={i * 0.04}>
                <div className={`overflow-hidden rounded-3xl ring-1 transition ${open ? "bg-white shadow-[0_24px_50px_-24px_rgba(109,40,217,.45)] ring-violet-300" : "bg-white/80 ring-violet-100"}`}>
                  <button onClick={() => setOpenFaq(open ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                    <span className="font-display font-extrabold text-[#171233]">{f.q}</span>
                    <span className={`shrink-0 rounded-full p-2 transition ${open ? "rotate-180 bg-gradient-to-br from-violet-600 to-pink-500 text-white" : "bg-violet-50 text-violet-700"}`}>
                      <ChevronDown className="h-4.5 w-4.5" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                        <p className="px-6 pb-6 leading-relaxed text-[#554a7d]">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
      <Footer />
    </main>
  );
}
