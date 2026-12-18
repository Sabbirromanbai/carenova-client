"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

/** Truly live Nova avatar — animated SVG mini cute rabbit doctor: long ears wiggle, blinks, pupils follow pointer, waves paw, talks, nose wiggle, hops. */
function NovaAvatar({ size = 56, ring = true, talking = false, follow = false, trick = "" }: { size?: number; ring?: boolean; talking?: boolean; follow?: boolean; trick?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!follow || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, lastMove = 0;
    const move = (e: PointerEvent) => { lastMove = Date.now();
      const r = ref.current?.getBoundingClientRect(); if (!r) return;
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      ref.current?.style.setProperty("--px", `${(cx * 3.2).toFixed(2)}px`);
      ref.current?.style.setProperty("--py", `${(cy * 2.4).toFixed(2)}px`);
      raf = Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const saccade = setInterval(() => { if (Date.now() - lastMove > 2600) { tx = (Math.random()*2-1)*0.75; ty = (Math.random()*2-1)*0.55; if (!raf) raf = requestAnimationFrame(tick); } }, 1900);
    return () => { window.removeEventListener("pointermove", move); clearInterval(saccade); cancelAnimationFrame(raf); };
  }, [follow]);
  return (
    <span ref={ref} className="relative inline-flex shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      {ring && <span className="absolute inset-0 rounded-full bg-violet-400/50 motion-safe:animate-ping" />}
      <span className={`nova-live ${trick ? `nova-trick-${trick}` : ""} relative block h-full w-full overflow-visible rounded-full shadow-[0_14px_30px_-10px_rgba(109,40,217,.75)] ring-[3px] ring-white`} style={{ background: "radial-gradient(circle at 35% 22%,#fdf2f8,#fbcfe8 55%,#c4b5fd 105%)" }}>
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Nova AI rabbit assistant">
          <defs>
            <radialGradient id="novaFur" cx="38%" cy="30%" r="80%"><stop offset="0%" stopColor="#ffffff"/><stop offset="62%" stopColor="#fff5fa"/><stop offset="100%" stopColor="#f3d9ec"/></radialGradient>
            <linearGradient id="novaEar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fbcfe8"/><stop offset="100%" stopColor="#f472b6"/></linearGradient>
          </defs>
          <ellipse className="nova-shadow" cx="50" cy="95" rx="26" ry="4.5" fill="#6d28d9" opacity=".28" />
          <circle className="nova-tail" cx="84" cy="84" r="10" fill="#ffffff" opacity=".95" />
          <g className="nova-head">
            <g className="nova-ear-l">
              <ellipse cx="34" cy="24" rx="10.5" ry="24" fill="#ffffff" transform="rotate(-13 34 24)" />
              <ellipse cx="34" cy="26" rx="5.5" ry="17" fill="url(#novaEar)" transform="rotate(-13 34 26)" opacity=".9" />
            </g>
            <g className="nova-ear-r">
              <ellipse cx="66" cy="24" rx="10.5" ry="24" fill="#ffffff" transform="rotate(15 66 24)" />
              <ellipse cx="66" cy="26" rx="5.5" ry="17" fill="url(#novaEar)" transform="rotate(15 66 26)" opacity=".9" />
            </g>
            {/* cute bow on right ear */}
            <g transform="translate(72 42) rotate(18)"><path d="M0 0 L-9 -6 Q-12 0 -9 6 Z" fill="#ec4899" /><path d="M0 0 L9 -6 Q12 0 9 6 Z" fill="#db2777" /><circle r="3.2" fill="#f472b6" stroke="#fff" strokeWidth="1.2" /></g>
            <ellipse cx="50" cy="64" rx="35" ry="30" fill="url(#novaFur)" />
            <ellipse cx="50" cy="76" rx="19" ry="13" fill="#fff7fb" />
            <g className="nova-eyes">
              <ellipse cx="37" cy="61" rx="6.8" ry="8.6" fill="#2e1065" /><ellipse className="nova-eye-r" cx="63" cy="61" rx="6.8" ry="8.6" fill="#2e1065" />
              <g className="nova-pupils"><circle cx="37" cy="62" r="3.4" fill="#7c3aed" /><circle cx="63" cy="62" r="3.4" fill="#7c3aed" /><circle cx="39.2" cy="58.2" r="2" fill="#fff" /><circle cx="65.2" cy="58.2" r="2" fill="#fff" /><circle cx="34.8" cy="64.5" r="1.1" fill="#fbcfe8" /><circle cx="60.8" cy="64.5" r="1.1" fill="#fbcfe8" /></g>
              <path d="M30.5 54.5 q-3.5 -2.5 -6 -1.5 M69.5 54.5 q3.5 -2.5 6 -1.5" stroke="#2e1065" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
            <ellipse cx="28" cy="72" rx="6.5" ry="4.2" fill="#f9a8d4" opacity=".8" /><ellipse cx="72" cy="72" rx="6.5" ry="4.2" fill="#f9a8d4" opacity=".8" />
            <path d="M20 68 h-8 M21 73 l-8 3 M80 68 h8 M79 73 l8 3" stroke="#d8b4fe" strokeWidth="1.6" strokeLinecap="round" />
            <g className="nova-nose"><path d="M46.5 70.5 Q50 67.8 53.5 70.5 Q52.2 74.2 50 74.6 Q47.8 74.2 46.5 70.5 Z" fill="#ec4899" /></g>
            <ellipse className={talking ? "nova-mouth nova-talking" : "nova-mouth"} cx="50" cy="79" rx="4.6" ry="2.1" fill="#9f1239" />
            <g><rect x="46.6" y="80.5" width="6.8" height="6" rx="1.6" fill="#ffffff" stroke="#fbcfe8" strokeWidth="1" /><path d="M50 80.5 v6" stroke="#fbcfe8" strokeWidth="1" /></g>
          </g>
          <path d="M31 90 q19 9 38 0" stroke="#7c3aed" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="69" cy="91" r="5" fill="#ec4899" stroke="#fff" strokeWidth="2" />
          <g className="nova-paw"><ellipse cx="87" cy="48" rx="7.5" ry="11" fill="#ffffff" transform="rotate(22 87 48)" /><ellipse cx="87" cy="50" rx="3.4" ry="4.4" fill="#f9a8d4" /><circle cx="82.5" cy="41" r="2.2" fill="#f9a8d4" /><circle cx="87.5" cy="39.5" r="2.2" fill="#f9a8d4" /><circle cx="92" cy="42" r="2.2" fill="#f9a8d4" /></g>
          <g className="nova-paw-l"><ellipse cx="13" cy="52" rx="7" ry="10.5" fill="#ffffff" transform="rotate(-22 13 52)" /><ellipse cx="13" cy="54" rx="3.2" ry="4.2" fill="#f9a8d4" /><circle cx="8.5" cy="45.5" r="2.1" fill="#f9a8d4" /><circle cx="13" cy="44" r="2.1" fill="#f9a8d4" /><circle cx="17.5" cy="46.5" r="2.1" fill="#f9a8d4" /></g>
          {(trick === "hearts" || trick === "wink") && (<g className="nova-hearts" fill="#ec4899"><path d="M18 34 c-3-4-10-1-8 4 c1 4 5 6 8 9 c3-3 7-5 8-9 c2-5-5-8-8-4Z" /><path d="M84 26 c-2.4-3.2-8-.8-6.4 3.2 c.8 3.2 4 4.8 6.4 7.2 c2.4-2.4 5.6-4 6.4-7.2 C92 25.2 86.4 22.8 84 26Z" fill="#f472b6" /></g>)}
          {(trick === "dance" || trick === "spin") && (<g className="nova-sparkles" fill="#f59e0b"><path d="M14 22 l1.8 4.2 L20 28 l-4.2 1.8 L14 34 l-1.8-4.2 L8 28 l4.2-1.8Z" /><path d="M88 62 l1.5 3.5 L93 67 l-3.5 1.5 L88 72 l-1.5-3.5 L83 67 l3.5-1.5Z" fill="#a855f7" /></g>)}
          {trick === "yawn" && (<g className="nova-zzz" fill="#7c3aed" fontFamily="inherit" fontWeight="800"><text x="76" y="30" fontSize="13">z</text><text x="85" y="20" fontSize="16">Z</text></g>)}
        </svg>
      </span>
      <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-white"><span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping" /></span>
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
  // Nova dustami: playful idle tricks, one every few seconds.
  const [trick, setTrick] = useState("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tricks = ["spin", "dance", "peek", "wink", "hearts", "chase", "yawn", "bothpaws"];
    let i = Math.floor(Math.random() * tricks.length);
    let clear: ReturnType<typeof setTimeout>;
    const cycle = setInterval(() => {
      if (document.hidden) return;
      setTrick(tricks[i++ % tricks.length]);
      clear = setTimeout(() => setTrick(""), 2400);
    }, 7000);
    const first = setTimeout(() => { setTrick("dance"); clear = setTimeout(() => setTrick(""), 2400); }, 2500);
    return () => { clearInterval(cycle); clearTimeout(first); clearTimeout(clear); };
  }, []);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Draggable Nova: pos = container top-left in px, null = default bottom-right.
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelPos, setPanelPos] = useState<{ left: number; top: number }>({ left: 12, top: 12 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const clampPos = (x: number, y: number) => {
    const el = wrapRef.current;
    const w = el?.offsetWidth ?? 72, h = el?.offsetHeight ?? 72;
    return {
      x: Math.max(14, Math.min(x, window.innerWidth - w - 14)),
      y: Math.max(14, Math.min(y, window.innerHeight - h - 14)),
    };
  };

  // Restore saved position (stored as viewport ratios so it survives resize/rotate).
  useEffect(() => {
    try {
      const raw = localStorage.getItem("carenova_nova_pos");
      if (raw) {
        const { xr, yr } = JSON.parse(raw) as { xr: number; yr: number };
        setPos(clampPos(xr * window.innerWidth, yr * window.innerHeight));
      }
    } catch { /* ignore */ }
    const onResize = () => setPos((cur) => (cur ? clampPos(cur.x, cur.y) : cur));
    window.addEventListener("resize", onResize); window.addEventListener("orientationchange", onResize); window.visualViewport?.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); window.removeEventListener("orientationchange", onResize); window.visualViewport?.removeEventListener("resize", onResize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: rect.left, origY: rect.top, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 7) return; // still a click/tap
    d.moved = true;
    setDragging(true);
    setPos(clampPos(d.origX + dx, d.origY + dy));
  };
  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (d?.moved) {
      suppressClick.current = true; // drag must not toggle chat
      setPos((cur) => {
        if (cur) {
          try { localStorage.setItem("carenova_nova_pos", JSON.stringify({ xr: cur.x / window.innerWidth, yr: cur.y / window.innerHeight })); } catch { /* ignore */ }
        }
        return cur;
      });
    }
  };
  const resetPos = () => {
    setPos(null);
    try { localStorage.removeItem("carenova_nova_pos"); } catch { /* ignore */ }
  };

  // Rotating greeting bubble (all screens) — pauses while chat open or dragging.
  useEffect(() => {
    if (open || dragging) { setShowBubble(false); return; }
    setShowBubble(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const first = setTimeout(() => setShowBubble(false), 3200);
    const cycle = setInterval(() => {
      setBubble((b) => (b + 1) % MESSAGES.length);
      setShowBubble(true);
      setTimeout(() => setShowBubble(false), 3200);
    }, 6500);
    return () => { clearInterval(cycle); clearTimeout(first); };
  }, [open, dragging]);

  // Chat panel is fixed + clamped fully inside the viewport, wherever Nova was dragged.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const panel = panelRef.current, wrap = wrapRef.current;
      if (!panel || !wrap) return;
      const pw = panel.offsetWidth, ph = panel.offsetHeight;
      const r = wrap.getBoundingClientRect();
      const left = Math.max(12, Math.min(r.right - pw, window.innerWidth - pw - 12));
      const above = r.top - ph - 10;
      const top = above >= 12 ? above : Math.max(12, Math.min(r.bottom + 10, window.innerHeight - ph - 12));
      setPanelPos({ left, top });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, pos]);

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
    <div ref={wrapRef} style={pos ? { position: "fixed", left: pos.x, top: pos.y } : { position: "fixed" }}
      className={`${pos ? "" : "bottom-4 right-4 sm:bottom-6 sm:right-6"} z-40`}>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="dialog" aria-label="Nova AI chat"
            className="fixed z-40 flex max-h-[min(620px,calc(100dvh-24px))] w-[calc(100vw-24px)] max-w-[400px] flex-col overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-20px_rgba(76,29,149,.55)] ring-1 ring-violet-200" style={{ backgroundColor: "#ffffff", color: "#171233", left: panelPos.left, top: panelPos.top }}
          >
            {/* Header */}
            <div className="grad-anim flex items-center gap-3 px-4 py-3.5 text-white">
              <NovaAvatar size={48} ring={false} talking={typing} />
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
        <div aria-hidden="true" className={`absolute bottom-full right-0 mb-2 max-w-[70vw] whitespace-nowrap rounded-2xl rounded-br-sm px-2.5 py-1.5 text-xs font-extrabold shadow-[0_12px_30px_-10px_rgba(76,29,149,.45)] ring-1 ring-violet-200 transition-all duration-500 motion-reduce:transition-none sm:px-3.5 sm:py-2 sm:text-sm ${showBubble && !dragging ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`} style={{ backgroundColor: "#ffffff", color: "#6d28d9" }}>
          {MESSAGES[bubble]}
        </div>
      )}

      <button
        onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } setOpen((o) => !o); }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={resetPos}
        title="Drag to move · Double-tap to reset"
        aria-label={open ? "Close Nova AI chat" : "Chat with Nova AI"}
        aria-expanded={open}
        className={`group flex items-center gap-2.5 rounded-full p-1.5 sm:py-1.5 sm:pl-1.5 sm:pr-5 shadow-[0_18px_38px_-12px_rgba(109,40,217,.65)] ring-1 ring-violet-200 transition hover:-translate-y-1 touch-none select-none ${dragging ? "cursor-grabbing scale-105" : "cursor-grab motion-safe:animate-[nova-bounce_2.6s_ease-in-out_infinite]"}`} style={{ backgroundColor: "#ffffff", color: "#171233" }}
      >
        <span className="block origin-center scale-[0.85] sm:scale-100"><NovaAvatar size={52} follow talking={showBubble && !open} trick={open || dragging ? "" : trick} /></span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-extrabold" style={{ color: "#171233" }}>Nova AI</span>
          <span className="flex items-center gap-1 text-[11px] font-bold" style={{ color: "#059669" }}><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online — ask me</span>
        </span>
      </button>

      <style>{`
        @keyframes nova-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes nova-tilt { 0%,100%{transform:rotate(0deg) scale(1)} 25%{transform:rotate(-3deg) scale(1.03)} 55%{transform:rotate(2.5deg)} 75%{transform:rotate(-1.5deg) scale(1.02)} }
        .nova-live { animation: nova-jump 9s ease-in-out infinite; transform-origin: 50% 90%; will-change: transform; }
        .nova-head { animation: nova-breathe 2.8s ease-in-out infinite; transform-origin: 50px 92px; }
        .nova-eyes { animation: nova-blink 4.2s infinite; transform-origin: 50px 61px; }
        .nova-pupils { transform: translate(var(--px,0px), var(--py,0px)); }
        .nova-paw { animation: nova-wave 1.6s ease-in-out infinite; transform-origin: 81px 58px; }
        .nova-ear-l { animation: nova-ear-sway-l 2.8s ease-in-out infinite, nova-ear 5.3s ease-in-out infinite; transform-origin: 38px 46px; }
        .nova-ear-r { animation: nova-ear-sway-r 2.8s ease-in-out infinite, nova-ear 6.1s ease-in-out infinite reverse; transform-origin: 62px 46px; }
        .nova-tail { animation: nova-tail 1.8s ease-in-out infinite; transform-origin: 78px 84px; }
        .nova-nose { animation: nova-nose 1.4s ease-in-out infinite; transform-origin: 50px 71px; }
        .nova-mouth { transform-origin: 50px 79px; }
        .nova-talking { animation: nova-talk .28s ease-in-out infinite alternate; }
        @keyframes nova-blink { 0%,7%,9%,46%,48%,71%,73%,100%{transform:scaleY(1)} 8%,47%,72%{transform:scaleY(.06)} }
        @keyframes nova-breathe { 0%,100%{transform:scale(1,1) rotate(-1.2deg) translateY(0)} 50%{transform:scale(1.018,1.032) rotate(1.2deg) translateY(-1.1px)} }
        .nova-shadow { animation: nova-shadow 2.8s ease-in-out infinite; transform-origin: 50px 95px; }
        @keyframes nova-shadow { 0%,100%{transform:scaleX(1);opacity:.28} 50%{transform:scaleX(.88);opacity:.2} }
        @keyframes nova-wave { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-26deg)} }
        @keyframes nova-ear { 0%,72%,100%{transform:rotate(0)} 78%{transform:rotate(-8deg)} 84%{transform:rotate(6deg)} 90%{transform:rotate(-4deg)} }
        @keyframes nova-nose { 0%,100%{transform:scale(1)} 50%{transform:scale(1.14,.88)} }
        @keyframes nova-tail { 0%,100%{transform:rotate(-4deg)} 50%{transform:rotate(9deg)} }
        @keyframes nova-talk { from{transform:scaleY(.45)} to{transform:scaleY(1.9)} }
        @keyframes nova-jump { 0%,86%,100%{transform:translateY(0) scale(1)} 89%{transform:translateY(2px) scale(.97)} 92%{transform:translateY(-9px) scale(1.04)} 95%{transform:translateY(0) scale(.98)} }
        .nova-paw-l { opacity: 0; transform-origin: 19px 62px; }
        .nova-trick-spin { animation: nova-spin 1.1s cubic-bezier(.34,1.4,.4,1) 1; }
        .nova-trick-dance { animation: nova-dance .45s ease-in-out 5; }
        .nova-trick-peek { animation: nova-peek 2.2s ease-in-out 1; }
        .nova-trick-chase { animation: nova-chase .5s ease-in-out 4; }
        .nova-trick-yawn { animation: nova-yawn 2.2s ease-in-out 1; }
        .nova-trick-wink .nova-eye-r { animation: nova-wink .5s ease-in-out 3; transform-box: fill-box; transform-origin: center; }
        .nova-trick-bothpaws .nova-paw-l, .nova-trick-dance .nova-paw-l, .nova-trick-hearts .nova-paw-l { opacity: 1; animation: nova-wave-l .5s ease-in-out infinite; }
        .nova-trick-bothpaws .nova-paw { animation-duration: .5s; }
        .nova-trick-yawn .nova-mouth { animation: nova-yawn-mouth 2.2s ease-in-out 1; }
        .nova-trick-yawn .nova-eyes { animation: nova-sleepy 2.2s ease-in-out 1; }
        .nova-trick-peek .nova-ear-l { animation: nova-ear-flop 2.2s ease-in-out 1; }
        .nova-trick-peek .nova-ear-r { animation: nova-ear-flop-r 2.2s ease-in-out 1; }
        .nova-hearts, .nova-sparkles, .nova-zzz { animation: nova-pop 1.2s ease-in-out infinite alternate; transform-origin: 50px 40px; }
        @keyframes nova-spin { 0%{transform:rotate(0) scale(1)} 35%{transform:rotate(180deg) scale(1.07)} 70%{transform:rotate(330deg) scale(1.03)} 100%{transform:rotate(360deg) scale(1)} }
        @keyframes nova-dance { 0%,100%{transform:rotate(-7deg) scale(1)} 50%{transform:rotate(7deg) scale(1.05)} }
        @keyframes nova-peek { 0%,100%{transform:rotate(0) scale(1)} 25%{transform:rotate(-6deg) scale(.93)} 55%{transform:rotate(5deg) scale(1.05)} 75%{transform:rotate(-3deg) scale(.96)} }
        @keyframes nova-chase { 0%,100%{transform:rotate(0) scale(1)} 25%{transform:rotate(-11deg) scale(.97)} 75%{transform:rotate(11deg) scale(1.03)} }
        @keyframes nova-yawn { 0%,100%{transform:scale(1)} 30%{transform:scale(1.03,.96) rotate(-3deg)} 60%{transform:scale(.98,1.02) rotate(2deg)} }
        @keyframes nova-yawn-mouth { 0%,100%{transform:scale(1)} 35%,65%{transform:scale(1.7,2.6)} }
        @keyframes nova-sleepy { 0%,100%{transform:scaleY(1)} 35%,70%{transform:scaleY(.25)} }
        @keyframes nova-wink { 0%,100%{transform:scaleY(1)} 50%{transform:scaleY(.08)} }
        @keyframes nova-wave-l { 0%,100%{transform:rotate(0)} 50%{transform:rotate(26deg)} }
        @keyframes nova-ear-flop { 0%,100%{transform:rotate(0)} 40%{transform:rotate(-38deg)} }
        @keyframes nova-ear-flop-r { 0%,100%{transform:rotate(0)} 40%{transform:rotate(38deg)} }
        @keyframes nova-ear-sway-l { 0%,100%{transform:rotate(0)} 50%{transform:rotate(-4deg)} }
        @keyframes nova-ear-sway-r { 0%,100%{transform:rotate(0)} 50%{transform:rotate(4.5deg)} }
        @keyframes nova-pop { from{transform:scale(.85);opacity:.75} to{transform:scale(1.12);opacity:1} }
        @media (prefers-reduced-motion: reduce) { .nova-live,.nova-head,.nova-eyes,.nova-paw,.nova-paw-l,.nova-ear-l,.nova-ear-r,.nova-tail,.nova-nose,.nova-talking,.nova-hearts,.nova-sparkles,.nova-zzz { animation: none !important; } }
      `}</style>
    </div>
  );
}
