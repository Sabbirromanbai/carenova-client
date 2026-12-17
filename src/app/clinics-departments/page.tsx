"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Baby, Bone, Brain, Building2, HeartPulse, MapPin, Sparkles, Star, Stethoscope, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Eyebrow, PageHero } from "@/components/ui";
import { api } from "@/lib/api";
import { clinics, demoDepartments } from "@/lib/data";
import type { Department } from "@/lib/types";

const icons: Record<string, React.ElementType> = { HeartPulse, Brain, Baby, Sparkles, Bone, Stethoscope };
const tints = ["from-rose-500 to-pink-500", "from-violet-600 to-purple-500", "from-amber-500 to-orange-500", "from-fuchsia-500 to-pink-500", "from-blue-600 to-cyan-500", "from-emerald-500 to-teal-500"];

export default function ClinicsDepartments() {
  const [departments, setDepartments] = useState<Department[]>(demoDepartments);
  const [imgErr, setImgErr] = useState<Record<string, boolean>>({});
  const [isDemo, setIsDemo] = useState(true);

  useEffect(() => {
    api<{ departments: Department[] }>("/api/departments", { auth: false })
      .then((d) => { if (d.departments?.length) { setDepartments(d.departments); setIsDemo(false); } })
      .catch(() => {});
  }, []);

  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="Clinics & Departments"
        title={<>Specialist care, <span className="grad-text">organised for you</span></>}
        sub="Six core departments led by BMDC-verified specialists, practising at trusted hospitals and clinics across Bangladesh."
      />

      <section className="relative mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        {isDemo && (
          <p className="mb-5 inline-flex rounded-full bg-amber-50 px-4 py-2 text-[13px] font-bold text-amber-700 ring-1 ring-amber-200">
            Showing sample departments while the server wakes up — live counts load automatically.
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((d, i) => {
            const Icon = icons[d.icon || ""] || Stethoscope;
            const dark = i === 1;
            return (
              <Reveal key={d._id || d.name} delay={(i % 3) * 0.07} className="h-full">
                <Link href={`/find-specialists?department=${encodeURIComponent(d.name)}`}>
                  <motion.div whileHover={{ y: -10 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className={`card-shadow group relative h-full overflow-hidden rounded-[2rem] p-7 ${dark ? "bg-gradient-to-br from-[#2a1065] via-violet-800 to-pink-700 text-white" : "bg-white"}`}>
                    <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${tints[i % tints.length]} opacity-15 blur-2xl transition group-hover:opacity-35`} />
                    <div className="relative flex items-start justify-between">
                      <span className={`icon-pop rounded-3xl bg-gradient-to-br ${tints[i % tints.length]} p-4 text-white shadow-lg`}><Icon className="h-7 w-7" /></span>
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${dark ? "bg-white/20 text-white" : "bg-violet-50 text-violet-700"}`}>
                        {d.doctorCount ?? 0} Doctors
                      </span>
                    </div>
                    <h3 className="font-display relative mt-6 text-2xl font-extrabold">{d.name}</h3>
                    <p className={`relative mt-2 min-h-[3rem] text-[15px] leading-relaxed ${dark ? "text-violet-100" : "text-[#554a7d]"}`}>{d.description}</p>
                    <span className={`relative mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold ${dark ? "text-pink-200" : "text-violet-700"}`}>
                      Find specialists <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </motion.div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="text-center">
          <Eyebrow>Partner Hospitals &amp; Clinics</Eyebrow>
          <h2 className="font-display mx-auto mt-4 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Trusted clinics in <span className="grad-text">your city</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[#554a7d]">CareNova specialists practise at leading hospitals — book online, then visit in-person or consult by video.</p>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {clinics.map((c, i) => (
            <Reveal key={c.name} delay={(i % 3) * 0.07} className="h-full">
              <motion.article whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className="card-shadow group flex h-full flex-col overflow-hidden rounded-[2rem] bg-white ring-1 ring-violet-100">
                <div className="relative h-48 shrink-0 overflow-hidden bg-gradient-to-br from-violet-700 to-pink-600">
                  {!imgErr[c.name] ? (
                    <Image src={c.image} alt={c.name} fill sizes="(max-width:768px) 100vw, 33vw" onError={() => setImgErr((s) => ({ ...s, [c.name]: true }))} className="object-cover transition duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white"><Building2 className="h-16 w-16 opacity-80" /></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e1040]/80 via-transparent to-transparent" />
                  <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#171233]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{c.rating.toFixed(1)}
                  </span>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="font-display text-xl font-extrabold leading-tight">{c.name}</h3>
                    <p className="mt-0.5 flex items-center gap-1 text-[13px] font-semibold text-violet-100"><MapPin className="h-3.5 w-3.5" /> {c.area}, {c.city}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {c.specialties.map((s) => (
                      <span key={s} className="rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700 ring-1 ring-violet-100">{s}</span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-[#6b5f96]"><Users className="h-4.5 w-4.5 text-violet-600" /> {c.doctors} specialists</span>
                    <Link href={`/find-specialists?city=${encodeURIComponent(c.city)}`} className="flex items-center gap-1.5 text-sm font-extrabold text-violet-700 transition hover:text-pink-600">
                      Book here <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
