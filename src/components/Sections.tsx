"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, Baby, BadgeCheck, Bone, Brain, CalendarCheck2, ChevronLeft, ChevronRight,
  CreditCard, HeartPulse, MapPin, Quote, SearchCheck, Send, ShieldCheck, Sparkles, Star, Stethoscope, Video,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Reveal from "./Reveal";
import { departments, doctors as demoFeatured, testimonials } from "@/lib/data";
import { api, fmtSlotLabel } from "@/lib/api";

const icons: Record<string, React.ElementType> = { HeartPulse, Brain, Baby, Sparkles, Bone, Stethoscope };

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.16em] text-violet-700 shadow-sm ring-1 ring-violet-200"><Sparkles className="h-3.5 w-3.5 text-pink-500" />{children}</span>;
}

export function Marquee() {
  const items = ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "Orthopedics", "General Medicine", "Online Consultation", "Verified Doctors", "SSLCommerz Payment", "AI Health Triage"];
  const row = [...items, ...items];
  return (
    <div className="grad-anim marquee-mask relative -rotate-1 overflow-hidden py-3.5 shadow-xl">
      <div className="marquee-track flex w-max items-center gap-8 pr-8">
        {row.map((t, i) => <span key={i} className="flex items-center gap-8 whitespace-nowrap text-sm font-extrabold uppercase tracking-widest text-white">{t}<Sparkles className="h-4 w-4 text-pink-200" /></span>)}
      </div>
    </div>
  );
}

export function Departments() {
  const router = useRouter();
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    api<{ departments: { name: string; doctorCount: number }[] }>("/api/departments", { auth: false })
      .then((d) => {
        const map: Record<string, number> = {};
        (d.departments || []).forEach((x) => { map[x.name] = x.doctorCount; });
        setCounts(map);
      })
      .catch(() => {});
  }, []);
  return (
    <section id="departments" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <Eyebrow>Medical Specialties</Eyebrow>
          <h2 className="font-display mt-4 max-w-xl text-4xl font-extrabold tracking-tight sm:text-5xl">Browse by <span className="grad-text">Department</span></h2>
          <p className="mt-3 max-w-lg text-[#554a7d]">Every department is led by BMDC-verified specialists with transparent fees and real patient reviews.</p>
        </Reveal>
        <Reveal delay={0.1}><Link href="/clinics-departments" className="group flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-violet-800 ring-1 ring-violet-200 transition hover:ring-violet-500">All Departments <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></Reveal>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((d, i) => {
          const Icon = icons[d.icon];
          const dark = i === 1;
          return (
            <Reveal key={d.name} delay={i * 0.07}>
              <motion.button whileHover={{ y: -10, rotateX: 4, rotateY: -4 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}
                onClick={() => router.push(`/find-specialists?department=${encodeURIComponent(d.name)}`)}
                className={`card-shadow card-lift group relative w-full overflow-hidden rounded-[2rem] p-7 text-left ${dark ? "bg-gradient-to-br from-[#2a1065] via-violet-800 to-pink-700 text-white" : "bg-white"}`}>
                <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${d.tint} opacity-15 blur-2xl transition group-hover:opacity-35`} />
                <div className="relative flex items-start justify-between">
                  <span className={`icon-pop rounded-3xl bg-gradient-to-br ${d.tint} p-4 text-white shadow-lg`}><Icon className="h-7 w-7" /></span>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${dark ? "bg-white/20 text-white" : d.soft}`}>{counts ? `${counts[d.name] ?? 0} Doctors` : "Loading…"}</span>
                </div>
                <h3 className="font-display relative mt-6 text-2xl font-extrabold">{d.name}</h3>
                <p className={`relative mt-2 min-h-[3rem] text-[15px] leading-relaxed ${dark ? "text-violet-100" : "text-[#554a7d]"}`}>{d.desc}</p>
                <span className={`relative mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold ${dark ? "text-pink-200" : "text-violet-700"}`}>Find specialists <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
              </motion.button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

interface FeaturedDoc { id: string; name: string; dept: string; clinic: string; city: string; fee: number; rating: number; reviews: number; exp: number; slot: string; photo: string; verified?: boolean }
export function Doctors() {
  const [doctors, setDoctors] = useState<FeaturedDoc[]>([]);
  const [isDemo, setIsDemo] = useState(true);
  useEffect(() => {
    api<{ doctors: Record<string, unknown>[] }>("/api/doctors?sort=rating&limit=6", { auth: false })
      .then((data) => {
        if (data.doctors?.length) {
          setDoctors(data.doctors.map((d) => ({
            id: String(d._id), name: String(d.name), dept: String(d.department), clinic: String(d.clinic), city: String(d.city),
            fee: Number(d.fee), rating: Number(d.rating || 0), reviews: Number(d.reviews || 0), exp: Number(d.experience || 0),
            slot: String(d.nextSlot || "Slots available"), photo: String(d.image || demoFeatured[0].photo),
            verified: Boolean(d.verified),
          })));
          setIsDemo(false);
        }
      })
      .catch(() => {});
  }, []);
  return (
    <section id="specialists" className="relative overflow-hidden bg-white/55 py-20 lg:py-28">
      <div className="ghost-word font-display pointer-events-none absolute left-0 top-6 text-[8rem] font-extrabold leading-none">Care</div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <Eyebrow>Top-Rated Verified Doctors</Eyebrow>
            <h2 className="font-display mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Featured Medical <span className="grad-text">Specialists</span></h2>
            <p className="mt-3 max-w-lg text-[#554a7d]">Hand-picked specialists with the highest patient ratings this month — fees and next slots shown upfront, no surprises.</p>
          </Reveal>
          <Reveal delay={0.1}><Link href="/find-specialists" className="group flex items-center gap-2 rounded-full bg-[#1e1040] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-violet-800">View All Specialists <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></Reveal>
        </div>
        {isDemo && (
          <p className="mt-6 inline-flex rounded-full bg-amber-50 px-4 py-2 text-[13px] font-bold text-amber-700 ring-1 ring-amber-200">
            Loading verified specialists from the live server — this can take a moment on first load.
          </p>
        )}

        {doctors.length === 0 && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading specialists">
            {[0,1,2].map((i) => <div key={i} className="h-96 animate-pulse rounded-[2rem] bg-violet-100/70" />)}
          </div>
        )}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc, i) => (
            <Reveal key={doc.name} delay={(i % 3) * 0.08} className="h-full">
              <motion.article whileHover={{ y: -10 }} transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className="card-shadow card-lift group flex h-full flex-col overflow-hidden rounded-[2rem] bg-white ring-1 ring-violet-100">
                <div className="relative h-60 overflow-hidden">
                  <Image src={doc.photo} alt={doc.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover object-top transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e1040]/75 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-violet-800 backdrop-blur">{doc.dept}</span>
                  {doc.verified && <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3 py-1 text-xs font-extrabold text-white"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>}
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <h3 className="font-display text-xl font-extrabold leading-tight">{doc.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-[13px] font-semibold text-violet-100"><MapPin className="h-3.5 w-3.5" /> {doc.clinic}, {doc.city}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#171233]"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{doc.rating.toFixed(1)}</span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[13px] font-bold text-[#6b5f96]">
                    <span>{doc.exp} yrs experience</span><span>{doc.reviews} patient reviews</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 rounded-2xl bg-violet-50 px-3.5 py-2.5 text-[13px] font-extrabold text-violet-800">
                    <span className="heartbeat-dot h-2 w-2 rounded-full bg-emerald-500" /> Next slot: {fmtSlotLabel(doc.slot)}
                  </div>
                  <div className="mt-auto flex items-end justify-between pt-5">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">Consultation fee</div>
                      <div className="font-display text-2xl font-extrabold">৳{doc.fee.toLocaleString()}</div>
                    </div>
                    <Link href={`/doctors/${doc.id}`} className="grad-btn rounded-full px-5 py-3 text-sm font-extrabold text-white">View &amp; Book</Link>
                  </div>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { icon: SearchCheck, title: "Find Your Doctor", desc: "Search by department, symptom, city or fee — or let AI triage guide you.", tint: "from-blue-600 to-cyan-500" },
    { icon: CalendarCheck2, title: "Pick a Real-Time Slot", desc: "See live availability and lock your time instantly. No double booking, ever.", tint: "from-violet-600 to-purple-500" },
    { icon: CreditCard, title: "Pay Securely", desc: "bKash, Nagad, Rocket or card through SSLCommerz with instant digital receipt.", tint: "from-fuchsia-500 to-pink-500" },
    { icon: Video, title: "Get Consultation", desc: "Meet online by video or in-person at the clinic. Prescription saved to your account.", tint: "from-emerald-500 to-teal-500" },
  ];
  return (
    <section id="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <Reveal className="text-center">
        <Eyebrow>How It Works</Eyebrow>
        <h2 className="font-display mx-auto mt-4 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">From symptom to specialist in <span className="grad-text">4 simple steps</span></h2>
      </Reveal>
      <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="absolute left-0 right-0 top-14 hidden border-t-2 border-dashed border-violet-300 lg:block" />
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1}>
            <motion.div whileHover={{ y: -8, rotate: i % 2 ? 1 : -1 }} className="card-shadow group relative h-full rounded-[2rem] bg-white p-7">
              <span className="font-display absolute right-6 top-5 text-5xl font-extrabold text-violet-100">0{i + 1}</span>
              <span className={`icon-pop relative inline-flex rounded-3xl bg-gradient-to-br ${s.tint} p-4 text-white shadow-lg`}><s.icon className="h-7 w-7" /></span>
              <h3 className="font-display relative mt-6 text-xl font-extrabold">{s.title}</h3>
              <p className="relative mt-2 text-[15px] leading-relaxed text-[#554a7d]">{s.desc}</p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function AiAssistant() {
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<{ from: "user" | "ai"; text: string }[]>([
    { from: "user", text: "আমার মাথা ব্যথা আর বমি বমি ভাব হচ্ছে সকাল থেকে" },
    { from: "ai", text: "বুঝতে পারছি — সকাল থেকে মাথা ব্যথা ও বমি ভাবের কয়েকটি কারণ থাকতে পারে। আপনার লক্ষণ অনুযায়ী আজই নিউরোলজি বিশেষজ্ঞ দেখানোর পরামর্শ দিচ্ছি। ডা. তানভীর হাসানের আগামীকাল সকাল ১০টায় স্লট আছে।" },
  ]);
  const router = useRouter();
  const send = () => {
    if (!input.trim()) return;
    router.push(`/ai-assistant?q=${encodeURIComponent(input.trim())}`);
  };
  return (
    <section id="ai" className="relative overflow-hidden bg-[#1e1040] py-20 text-white lg:py-28">
      <div className="blob absolute -left-32 top-0 h-96 w-96 rounded-full bg-violet-600/50" />
      <div className="blob absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-pink-600/40" style={{ animationDelay: "-6s" }} />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.16em] text-pink-200 ring-1 ring-white/20"><Sparkles className="h-3.5 w-3.5" /> AI Health Assistant</span>
          <h2 className="font-display mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Not sure which doctor?<br /><span className="grad-text">Ask Nova AI first.</span></h2>
          <p className="mt-4 max-w-lg leading-relaxed text-violet-200">Describe your symptoms in Bangla or English. Nova AI triages your condition, recommends the right department, and suggests verified specialists with open slots.</p>
          <ul className="mt-7 space-y-3.5">
            {["Symptom triage in Bangla & English", "Department + specialist recommendation", "Red-flag warning for emergencies"].map((t) => (
              <li key={t} className="flex items-center gap-3 font-semibold text-violet-100"><span className="rounded-full bg-gradient-to-br from-violet-500 to-pink-500 p-1.5"><BadgeCheck className="h-4 w-4" /></span>{t}</li>
            ))}
          </ul>
          <p className="mt-7 flex max-w-lg items-start gap-2 rounded-2xl bg-white/5 p-4 text-[13px] leading-relaxed text-violet-300 ring-1 ring-white/10">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            Nova AI provides guidance only and does not replace professional medical advice, diagnosis or treatment. In an emergency, call 999.
          </p>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="card-shadow overflow-hidden rounded-[2rem] bg-white text-[#171233]">
            <div className="grad-anim flex items-center gap-3 px-6 py-4 text-white">
              <span className="float-slow rounded-2xl bg-white/20 p-2.5"><Sparkles className="h-5 w-5" /></span>
              <div>
                <div className="font-display font-extrabold">Nova AI Assistant</div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-violet-100"><span className="heartbeat-dot h-2 w-2 rounded-full bg-emerald-300" /> Online · replies instantly</div>
              </div>
            </div>
            <div className="max-h-[340px] space-y-3.5 overflow-y-auto bg-violet-50/70 px-5 py-5">
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                  className={`max-w-[86%] rounded-3xl px-4.5 py-3.5 text-[14.5px] leading-relaxed ${m.from === "user" ? "ml-auto rounded-br-lg bg-gradient-to-br from-violet-600 to-pink-500 font-semibold text-white" : "rounded-bl-lg bg-white font-medium text-[#3b2d6b] shadow-sm ring-1 ring-violet-100"}`}>
                  {m.text}
                  {i === 1 && <span className="mt-2.5 inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-800">সুপারিশকৃত বিভাগ: নিউরোলজি</span>}
                </motion.div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 px-5 pt-4">
              {["Chest pain", "Fever for 3 days", "Skin rash"].map((c) => (
                <button key={c} onClick={() => setInput(c)} className="chip-anim rounded-full bg-violet-50 px-3.5 py-1.5 text-[13px] font-bold text-violet-800 ring-1 ring-violet-200 hover:bg-violet-600 hover:text-white">{c}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 p-4">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your symptoms…" className="field flex-1 rounded-full bg-violet-50 px-5 py-3.5 text-sm font-semibold outline-none ring-violet-300 placeholder:text-[#8a7fb5] focus:bg-white focus:ring-2" />
              <button className="grad-btn rounded-full p-3.5 text-white" aria-label="Send"><Send className="h-5 w-5" /></button>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Testimonials() {
  const [idx, setIdx] = useState(0);
  useEffect(() => { const t = setInterval(() => setIdx((i) => (i + 1) % testimonials.length), 5200); return () => clearInterval(t); }, []);
  const t = testimonials[idx];
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <Reveal className="text-center">
        <Eyebrow>Patient Stories</Eyebrow>
        <h2 className="font-display mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Trusted by patients <span className="grad-text">across Bangladesh</span></h2>
      </Reveal>
      <Reveal delay={0.1} className="mx-auto mt-12 max-w-3xl">
        <div className="card-shadow relative overflow-hidden rounded-[2.5rem] bg-white p-8 text-center sm:p-12">
          <Quote className="float-slow mx-auto h-10 w-10 fill-violet-100 text-violet-300" />
          <AnimatePresence mode="wait">
            <motion.figure key={idx} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -22 }} transition={{ duration: 0.5 }}>
              <div className="mt-4 flex justify-center gap-1">{Array.from({ length: t.stars }).map((_, i) => <Star key={i} style={{ animationDelay: `${i * 90}ms` }} className="fade-up h-5 w-5 fill-amber-400 text-amber-400" />)}</div>
              <blockquote className="font-display mx-auto mt-5 max-w-2xl text-xl font-semibold leading-relaxed text-[#2b2150] sm:text-2xl">“{t.text}”</blockquote>
              <figcaption className="mt-6">
                <span className="font-extrabold">{t.name}</span>
                <span className="text-[#6b5f96]"> · {t.place}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button onClick={() => setIdx((idx - 1 + testimonials.length) % testimonials.length)} className="rounded-full bg-violet-50 p-2.5 text-violet-800 ring-1 ring-violet-200 transition hover:-translate-x-0.5 hover:bg-violet-600 hover:text-white" aria-label="Previous"><ChevronLeft className="h-5 w-5" /></button>
            <div className="flex gap-2">{testimonials.map((_, i) => <button key={i} onClick={() => setIdx(i)} aria-label={`Story ${i + 1}`} className={`h-2.5 rounded-full transition-all duration-500 hover:scale-125 ${i === idx ? "w-8 bg-gradient-to-r from-violet-600 to-pink-500" : "w-2.5 bg-violet-200"}`} />)}</div>
            <button onClick={() => setIdx((idx + 1) % testimonials.length)} className="rounded-full bg-violet-50 p-2.5 text-violet-800 ring-1 ring-violet-200 transition hover:translate-x-0.5 hover:bg-violet-600 hover:text-white" aria-label="Next"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
