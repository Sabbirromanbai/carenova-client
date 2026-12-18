"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Minus, Send, Star, X } from "lucide-react";
import { api, taka } from "@/lib/api";
import { doctorPhoto } from "@/lib/data";
import type { Doctor } from "@/lib/types";

const MESSAGES = ["Hi 👋", "আমাকে জিজ্ঞেস করুন", "কী সমস্যা?", "Need a doctor?"];
const CHIPS = ["বুকে ব্যথা হচ্ছে", "Fever for 3 days", "Migraine since morning", "বাচ্চার জ্বর"];

interface Msg {
  from: "user" | "ai";
  text: string;
  department?: string;
  departmentLabel?: string;
  urgency?: string;
  doctors?: Doctor[];
}

/** Live Nova avatar — cute cat doctor, gentle head-tilt/breathing, pulse ring, online dot. */
function NovaAvatar({ size = 56, ring = true }: { size?: number; ring?: boolean }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {ring && <span className="absolute inset-0 rounded-full bg-violet-400/50 motion-safe:animate-ping" />}
      <span className="nova-tilt relative block h-full w-full overflow-hidden rounded-full ring-[3px] ring-white shadow-[0_14px_30px_-10px_rgba(109,40,217,.75)]">
        <Image src="/nova-avatar.jpg" alt="Nova AI assistant" width={size} height={size} className="h-full w-full object-cover" />
      </span>
      <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-white">
        <span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping" />
      </span>
    </span>
  );
}

/**
 * Animated floating Nova AI — cute animal live avatar on every page.
 * Click opens an inline chat panel on the same page (no navigation).
 */
export default function NovaAiButton() {
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(0);
  const [showBubble, setShowBubble] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "ai", text: "আসসালামু আলাইকুম! I am Nova, your health assistant 👋 কী সমস্যা? Describe your symptoms in Bangla or English — I will suggest the right department and verified doctors." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cycle = setInterval(() => {
      setShowBubble(true);
      setTimeout(() => setShowBubble(false), 3200);
      setBubble((b) => (b + 1) % MESSAGES.length);
    }, 9000);
    const first = setTimeout(() => setShowBubble(false), 3200);
    return () => { clearInterval(cycle); clearTimeout(first); };
  }, []);

  useEffect(() => {
    if (open) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const send = async (raw: string) => {
    const message = raw.trim();
    if (!message || typing) return;
    setMsgs((m) => [...m, { from: "user", text: message }]);
    setInput("");
    setTyping(true);
    try {
      const data = await api<{ reply: string; department?: string; departmentLabel?: string; urgency?: string; doctors?: Doctor[] }>("/api/ai/triage", {
        method: "POST", auth: false, body: { message },
      });
      setMsgs((m) => [...m, { from: "ai", text: data.reply, department: data.department, departmentLabel: data.departmentLabel, urgency: data.urgency, doctors: data.doctors }]);
    } catch {
      await new Promise((r) => setTimeout(r, 800));
      setMsgs((m) => [...m, { from: "ai", text: "Sorry, I could not reach the server just now. Please try again in a moment — in an emergency call 999." }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div style={{ position: "fixed" }} className="bottom-5 right-5 z-[80] flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="dialog" aria-label="Nova AI chat"
            className="flex max-h-[min(620px,calc(100dvh-120px))] w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-20px_rgba(76,29,149,.55)] ring-1 ring-violet-200" style={{ backgroundColor: "#ffffff", color: "#171233" }}
          >
            {/* Header */}
            <div className="grad-anim flex items-center gap-3 px-4 py-3.5 text-white">
              <NovaAvatar size={48} ring={false} />
              <div className="min-w-0 flex-1">
                <div className="font-display text-base font-extrabold leading-tight" style={{ color: "#ffffff" }}>Nova AI</div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-100">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" /> Online · Bangla &amp; English
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Minimize Nova AI chat" className="rounded-full bg-white/15 p-2 ring-1 ring-white/25 transition hover:bg-white/30"><Minus className="h-4 w-4" /></button>
              <button onClick={() => setOpen(false)} aria-label="Close Nova AI chat" className="rounded-full bg-white/15 p-2 ring-1 ring-white/25 transition hover:bg-white/30"><X className="h-4 w-4" /></button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" style={{ backgroundColor: "#f5f3ff" }}>
              {msgs.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.from === "user" ? "flex-row-reverse" : ""}`}>
                  {m.from === "ai" && <NovaAvatar size={30} ring={false} />}
                  <div className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${m.from === "user"
                    ? "rounded-br-lg bg-gradient-to-br from-violet-600 to-pink-500 font-semibold text-white shadow"
                    : "rounded-bl-lg font-medium shadow-sm ring-1 ring-violet-100"} style={m.from === "ai" ? { backgroundColor: "#ffffff", color: "#3b2d6b" } : undefined}`}>
                    {m.text}
                    {(m.department || m.urgency) && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.department && <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-extrabold text-violet-800">{m.departmentLabel || m.department}</span>}
                        {m.urgency && <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${["high", "emergency", "urgent"].includes(m.urgency.toLowerCase()) ? "bg-rose-100 text-rose-700" : m.urgency.toLowerCase() === "medium" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>Urgency: {m.urgency}</span>}
                      </div>
                    )}
                    {m.doctors && m.doctors.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {m.doctors.slice(0, 2).map((d) => (
                          <div key={d._id} className="flex items-center gap-2.5 rounded-2xl bg-violet-50 p-2.5 ring-1 ring-violet-100">
                            {doctorPhoto(d.name, d.image) ? (
                              <Image src={doctorPhoto(d.name, d.image)!} alt={d.name} width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl object-cover object-top" />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-pink-500 text-xs font-extrabold text-white">{d.name.replace(/^Dr\.\s*/i, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1 truncate text-[13px] font-extrabold text-[#171233]">{d.name} {d.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-cyan-600" />}</div>
                              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6b5f96]">
                                <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{Number(d.rating || 0).toFixed(1)}</span>
                                <span className="text-violet-700">{taka(d.fee)}</span>
                              </div>
                            </div>
                            <Link href={`/doctors/${d._id}`} onClick={() => setOpen(false)} className="grad-btn flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-[11px] font-extrabold text-white">Book <ArrowRight className="h-3 w-3" /></Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex items-center gap-2">
                  <NovaAvatar size={30} ring={false} />
                  <div className="flex items-center gap-1.5 rounded-3xl rounded-bl-lg bg-white px-4 py-3 shadow-sm ring-1 ring-violet-100">
                    {[0, 1, 2].map((n) => (
                      <motion.span key={n} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: n * 0.15 }} className="h-2 w-2 rounded-full bg-gradient-to-br from-violet-600 to-pink-500" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Chips + input */}
            <div className="flex flex-wrap gap-1.5 px-4 pt-3">
              {CHIPS.map((c) => (
                <button key={c} onClick={() => send(c)} disabled={typing} className="rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-violet-200 transition hover:opacity-80 disabled:opacity-50" style={{ backgroundColor: "#ede9fe", color: "#5b21b6" }}>{c}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 p-4">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="আপনার সমস্যা লিখুন… / Describe symptoms…"
                className="min-w-0 flex-1 rounded-full px-4 py-3 text-sm font-semibold outline-none ring-1 ring-violet-200 focus:ring-2 focus:ring-violet-500" style={{ backgroundColor: "#f5f3ff", color: "#171233" }} />
              <button disabled={typing} aria-label="Send message" className="grad-btn shrink-0 rounded-full p-3.5 text-white disabled:opacity-60"><Send className="h-4.5 w-4.5 h-[18px] w-[18px]" /></button>
            </form>
            <p className="px-4 pb-3 text-center text-[10px] font-semibold" style={{ color: "#7c6bb0" }}>Guidance only, not medical advice. Emergency: call 999.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {!open && (
        <div aria-hidden="true" className={`rounded-2xl rounded-br-sm px-3.5 py-2 text-sm font-extrabold shadow-[0_12px_30px_-10px_rgba(76,29,149,.45)] ring-1 ring-violet-200 transition-all duration-500 motion-reduce:transition-none ${showBubble ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`} style={{ backgroundColor: "#ffffff", color: "#6d28d9" }}>
          {MESSAGES[bubble]}
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Nova AI chat" : "Chat with Nova AI"}
        aria-expanded={open}
        className="group flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-5 shadow-[0_18px_38px_-12px_rgba(109,40,217,.65)] ring-1 ring-violet-200 transition hover:-translate-y-1 motion-safe:animate-[nova-bounce_2.6s_ease-in-out_infinite]" style={{ backgroundColor: "#ffffff", color: "#171233" }}
      >
        <NovaAvatar size={52} />
        <span className="text-left leading-tight">
          <span className="block text-sm font-extrabold" style={{ color: "#171233" }}>Nova AI</span>
          <span className="flex items-center gap-1 text-[11px] font-bold" style={{ color: "#059669" }}><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online — ask me</span>
        </span>
      </button>

      <style>{`
        @keyframes nova-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes nova-tilt { 0%,100%{transform:rotate(0deg) scale(1)} 25%{transform:rotate(-3deg) scale(1.03)} 55%{transform:rotate(2.5deg)} 75%{transform:rotate(-1.5deg) scale(1.02)} }
        .nova-tilt { animation: nova-tilt 4.5s ease-in-out infinite; transform-origin: 50% 85%; }
        @media (prefers-reduced-motion: reduce) { .nova-tilt { animation: none !important; } }
      `}</style>
    </div>
  );
}
