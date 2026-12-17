"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, BadgeCheck, Send, ShieldCheck, Sparkles, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PageHero, Spinner } from "@/components/ui";
import { api, taka } from "@/lib/api";
import { demoDoctors, doctorPhoto } from "@/lib/data";
import type { Doctor } from "@/lib/types";

interface Msg {
  from: "user" | "ai";
  text: string;
  department?: string;
  departmentLabel?: string;
  urgency?: string;
  doctors?: Doctor[];
  lang?: "en" | "bn";
}

const chips = ["বুকে ব্যথা হচ্ছে", "Migraine since morning", "Fever for 3 days", "Skin rash and itching", "বাচ্চার জ্বর", "Back pain for a week"];
const DISCLAIMER = "Nova AI provides triage guidance only and does not replace professional medical advice, diagnosis or treatment. In an emergency, call 999 immediately.";

/** Bangla script or Banglish => answer in Bangla; otherwise English. */
function detectLang(raw: string): "en" | "bn" {
  if (/[\u0980-\u09FF]/.test(raw)) return "bn";
  const words = new Set(raw.toLowerCase().split(/[^a-z]+/).filter(Boolean));
  const banglish = ["amar", "amr", "betha", "byatha", "jor", "matha", "buke", "shash", "baccha", "kashi", "sordi", "pete", "hatu", "komor", "chulkani", "hocche", "hoche", "ache", "bomi", "durbol", "chokh", "gola", "paye"];
  return banglish.some((w) => words.has(w)) ? "bn" : "en";
}

const DEPT_BN: Record<string, string> = {
  Cardiology: "কার্ডিওলজি (হৃদরোগ)", Neurology: "নিউরোলজি (স্নায়ু ও মস্তিষ্ক)",
  Pediatrics: "পেডিয়াট্রিক্স (শিশু বিভাগ)", Dermatology: "ডার্মাটোলজি (ত্বক বিভাগ)",
  Orthopedics: "অর্থোপেডিক্স (হাড় ও জয়েন্ট)", "General Medicine": "জেনারেল মেডিসিন (সাধারণ চিকিৎসা)",
};
const DISCLAIMER_BN = "Nova AI শুধু প্রাথমিক ধারণা দেয় — এটি পেশাদার চিকিৎসকের পরামর্শ, রোগ নির্ণয় বা চিকিৎসার বিকল্প নয়। জরুরি অবস্থায় এখনই ৯৯৯ নম্বরে কল করুন।";

const triageRules: { keys: string[]; department: string; urgency: string; en: string; bn: string }[] = [
  { keys: ["chest", "buke betha", "বুকে", "heart", "হার্ট", "breath", "শ্বাস"], department: "Cardiology", urgency: "High",
    en: "Chest discomfort can be serious, especially with breathlessness or pain spreading to the arm or jaw. Please see a Cardiology specialist today — and if the pain is severe right now, call 999 immediately.",
    bn: "বুকে অস্বস্তি গুরুতর হতে পারে, বিশেষ করে শ্বাসকষ্ট হলে বা ব্যথা হাত ও চোয়ালে ছড়িয়ে গেলে। অনুগ্রহ করে আজই কার্ডিওলজি বিশেষজ্ঞ দেখান — আর ব্যথা এখন তীব্র হলে এখনই ৯৯৯ নম্বরে কল করুন।" },
  { keys: ["migraine", "headache", "matha betha", "মাথা", "dizzy", "মাথা ঘোরা"], department: "Neurology", urgency: "Medium",
    en: "Headache with nausea or dizziness often needs a neurology review to rule out migraine patterns or nerve issues. A Neurology specialist can examine you and plan treatment.",
    bn: "বমি ভাব বা মাথা ঘোরাসহ মাথা ব্যথায় প্রায়ই নিউরোলজি পরীক্ষা দরকার, মাইগ্রেন বা স্নায়ুর সমস্যা আছে কিনা বুঝতে। নিউরোলজি বিশেষজ্ঞ আপনাকে পরীক্ষা করে চিকিৎসার পরিকল্পনা করে দিতে পারবেন।" },
  { keys: ["baby", "child", "baccha", "বাচ্চা", "শিশু", "বাবু"], department: "Pediatrics", urgency: "Medium",
    en: "For your child's symptoms, a Pediatrics specialist is the safest choice — they check growth, fever patterns and vaccination status together.",
    bn: "আপনার শিশুর লক্ষণের জন্য পেডিয়াট্রিক্স বিশেষজ্ঞই সবচেয়ে নিরাপদ — তিনি শিশুর বৃদ্ধি, জ্বরের ধরন ও টিকার অবস্থা একসাথে দেখেন।" },
  { keys: ["skin", "rash", "chulkani", "চুলকানি", "ত্বক", "allergy", "এলার্জি", "acne"], department: "Dermatology", urgency: "Low",
    en: "Skin rash and itching are best assessed by a Dermatology specialist, who can identify allergy, infection or eczema and prescribe the right treatment.",
    bn: "ত্বকের র্যাশ ও চুলকানি ডার্মাটোলজি বিশেষজ্ঞের কাছে দেখানোই ভালো — তিনি অ্যালার্জি, সংক্রমণ বা একজিমা শনাক্ত করে সঠিক চিকিৎসা দিতে পারবেন।" },
  { keys: ["back", "bone", "joint", "knee", "hatu", "komor", "হাঁটু", "কোমর", "fracture"], department: "Orthopedics", urgency: "Medium",
    en: "Persistent bone, joint or back pain should be examined by an Orthopedics specialist to check for injury, arthritis or posture-related causes.",
    bn: "হাড়, জয়েন্ট বা কোমরের দীর্ঘদিনের ব্যথা অর্থোপেডিক্স বিশেষজ্ঞকে দেখানো উচিত — আঘাত, বাত বা বসার ভঙ্গিজনিত কারণ আছে কিনা তিনি পরীক্ষা করে বলতে পারবেন।" },
  { keys: ["fever", "jor", "জ্বর", "cold", "cough", "kashi", "কাশি", "diabetes", "ডায়াবেটিস", "thyroid"], department: "General Medicine", urgency: "Medium",
    en: "Fever and general symptoms are best started with General Medicine — the doctor will examine you, order tests if needed, and refer you onward if required.",
    bn: "জ্বর ও সাধারণ লক্ষণে জেনারেল মেডিসিন দিয়েই শুরু করা ভালো — চিকিৎসক পরীক্ষা করবেন, প্রয়োজনে টেস্ট দেবেন এবং দরকার হলে বিশেষজ্ঞের কাছে পাঠাবেন।" },
];

function localTriage(message: string): Msg {
  const lang = detectLang(message);
  const lower = message.toLowerCase();
  const rule = triageRules.find((r) => r.keys.some((k) => lower.includes(k)));
  const department = rule?.department || "General Medicine";
  const text = rule
    ? (lang === "bn" ? rule.bn : rule.en)
    : lang === "bn"
      ? "ধন্যবাদ আপনার লক্ষণগুলো জানানোর জন্য। আপনার বর্ণনা অনুযায়ী জেনারেল মেডিসিনে দেখানোই সবচেয়ে নিরাপদ প্রথম ধাপ — চিকিৎসক পরীক্ষা করে প্রয়োজনে বিশেষজ্ঞের কাছে পাঠাবেন।"
      : "Thank you for describing your symptoms. Based on what you shared, starting with a General Medicine consultation is the safest first step — the doctor can examine you and refer you to a specialist if needed.";
  return {
    from: "ai", text, department, departmentLabel: lang === "bn" ? DEPT_BN[department] : department,
    urgency: rule?.urgency || "Low", lang,
    doctors: demoDoctors.filter((d) => d.department === department).slice(0, 2),
  };
}

function AiAssistant() {
  const params = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "ai", text: "আসসালামু আলাইকুম! I am Nova AI, your health triage assistant. Describe your symptoms in Bangla or English — যেমন “বুকে ব্যথা” or “fever for 3 days” — and I will recommend the right department and verified specialists." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const send = async (raw: string) => {
    const message = raw.trim();
    if (!message || typing) return;
    setMsgs((m) => [...m, { from: "user", text: message }]);
    setInput("");
    setTyping(true);
    try {
      const data = await api<{ reply: string; department?: string; departmentLabel?: string; urgency?: string; doctors?: Doctor[]; lang?: "en" | "bn" }>("/api/ai/triage", {
        method: "POST", auth: false, body: { message },
      });
      setMsgs((m) => [...m, { from: "ai", text: data.reply, department: data.department, departmentLabel: data.departmentLabel, urgency: data.urgency, doctors: data.doctors, lang: data.lang || detectLang(message) }]);
    } catch {
      await new Promise((r) => setTimeout(r, 900));
      setMsgs((m) => [...m, localTriage(message)]);
    } finally {
      setTyping(false);
    }
  };

  useEffect(() => {
    const q = params.get("q");
    if (q && !sentInitial.current) {
      sentInitial.current = true;
      send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="AI Health Assistant"
        title={<>Not sure which doctor? <span className="grad-text">Ask Nova AI.</span></>}
        sub="Symptom triage in Bangla and English — department recommendation, urgency guidance and verified specialists with open slots."
      />
      <section className="relative mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="card-shadow overflow-hidden rounded-[2.25rem] bg-white ring-1 ring-violet-100">
          <div className="grad-anim flex items-center gap-3.5 px-6 py-5 text-white">
            <span className="float-slow rounded-2xl bg-white/20 p-3 ring-1 ring-white/30"><Sparkles className="h-6 w-6" /></span>
            <div>
              <div className="font-display text-lg font-extrabold">Nova AI Assistant</div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-100">
                <span className="heartbeat-dot h-2 w-2 rounded-full bg-emerald-300" /> Online · Bangla &amp; English · replies instantly
              </div>
            </div>
            <span className="ml-auto hidden rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-extrabold ring-1 ring-white/25 sm:block">AI Triage</span>
          </div>

          <div ref={scrollRef} className="max-h-[540px] space-y-4 overflow-y-auto bg-violet-50/60 px-5 py-6 sm:px-7">
            <AnimatePresence initial={false}>
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 18, x: m.from === "user" ? 26 : -26, scale: 0.97 }} animate={{ opacity: 1, y: 0, x: 0, scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
                  className={`max-w-[88%] sm:max-w-[80%] ${m.from === "user" ? "ml-auto" : ""}`}>
                  <div className={`rounded-3xl px-5 py-4 text-[15px] leading-relaxed ${m.from === "user"
                    ? "rounded-br-lg bg-gradient-to-br from-violet-600 to-pink-500 font-semibold text-white shadow-lg"
                    : "rounded-bl-lg bg-white font-medium text-[#3b2d6b] shadow-sm ring-1 ring-violet-100"}`}>
                    {m.text}
                    {(m.department || m.urgency) && (
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        {m.department && (
                          <span className="rounded-full bg-violet-100 px-3.5 py-1.5 text-xs font-extrabold text-violet-800">
                            {m.lang === "bn" ? "সুপারিশকৃত বিভাগ" : "Recommended Department"}: {m.departmentLabel || m.department}
                          </span>
                        )}
                        {m.urgency && (
                          <span className={`flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${["high", "emergency", "urgent"].includes(m.urgency.toLowerCase()) ? "bg-rose-100 text-rose-700" : m.urgency.toLowerCase() === "medium" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                            <AlertTriangle className="h-3.5 w-3.5" /> {m.lang === "bn" ? "জরুরিতা" : "Urgency"}: {m.urgency.charAt(0).toUpperCase() + m.urgency.slice(1).toLowerCase()}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {m.doctors && m.doctors.length > 0 && (
                    <div className="list-stagger mt-3 grid gap-3 sm:grid-cols-2">
                      {m.doctors.map((d) => (
                        <div key={d._id} className="card-lift flex items-center gap-3.5 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-violet-100">
                          {doctorPhoto(d.name, d.image) ? (
                            <Image src={doctorPhoto(d.name, d.image)!} alt={d.name} width={56} height={56} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} className="h-14 w-14 shrink-0 rounded-2xl object-cover object-top" />
                          ) : (
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 font-extrabold text-white">
                              {d.name.replace(/^Dr\.\s*/i, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 truncate text-sm font-extrabold text-[#171233]">
                              {d.name} {d.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-cyan-600" />}
                            </div>
                            <div className="truncate text-xs font-bold text-[#6b5f96]">{d.department} · {d.city}</div>
                            <div className="mt-0.5 flex items-center gap-2 text-xs font-extrabold">
                              <span className="flex items-center gap-0.5 text-[#171233]"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{Number(d.rating || 0).toFixed(1)}</span>
                              <span className="text-violet-700">{taka(d.fee)}</span>
                            </div>
                          </div>
                          <Link href={`/doctors/${d._id}`} className="grad-btn flex shrink-0 items-center gap-1 rounded-full px-4 py-2.5 text-xs font-extrabold text-white">
                            Book <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex max-w-[70%] items-center gap-2 rounded-3xl rounded-bl-lg bg-white px-5 py-4 shadow-sm ring-1 ring-violet-100">
                <span className="text-sm font-bold text-[#6b5f96]">Nova AI is thinking</span>
                {[0, 1, 2].map((n) => (
                  <motion.span key={n} animate={{ y: [0, -5, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: n * 0.15 }} className="h-2 w-2 rounded-full bg-gradient-to-br from-violet-600 to-pink-500" />
                ))}
              </motion.div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 px-5 pt-4 sm:px-7">
            {chips.map((c, ci) => (
              <button key={c} onClick={() => send(c)} disabled={typing} style={{ animationDelay: `${ci * 70}ms` }}
                className="chip-anim fade-up rounded-full bg-violet-50 px-3.5 py-1.5 text-[13px] font-bold text-violet-800 ring-1 ring-violet-200 hover:bg-violet-600 hover:text-white disabled:opacity-50">
                {c}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2.5 p-5 sm:px-7">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your symptoms… / আপনার সমস্যা লিখুন…"
              className="field flex-1 rounded-full bg-violet-50 px-5 py-4 text-sm font-semibold outline-none ring-1 ring-violet-200 placeholder:text-[#9a8cc4] focus:bg-white focus:ring-2 focus:ring-violet-500" />
            <button disabled={typing} aria-label="Send message" className="grad-btn group shrink-0 rounded-full p-4 text-white disabled:opacity-60">
              <Send className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </form>
        </motion.div>

        <p className="mx-auto mt-6 flex max-w-2xl items-start gap-2.5 rounded-3xl bg-white px-5 py-4 text-[13px] font-semibold leading-relaxed text-[#554a7d] ring-1 ring-violet-100">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
          <span>{DISCLAIMER}<span className="mt-1 block">{DISCLAIMER_BN}</span></span>
        </p>
      </section>
      <Footer />
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="pt-36"><Spinner label="Waking Nova AI…" /></div>}>
      <AiAssistant />
    </Suspense>
  );
}
