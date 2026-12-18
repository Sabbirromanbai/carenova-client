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

/** Nova = Muse-style fluffy creature (Sabbir's image, transparent cutout), alive: breathing squash, sway, blink lids over real eyes, pointer-follow tilt, playful tricks, ground shadow. */
function NovaAvatar({ size = 92, ring = true, talking = false, follow = false, trick = "", small = false }: { size?: number; ring?: boolean; talking?: boolean; follow?: boolean; trick?: string; small?: boolean }) {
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
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      ref.current?.style.setProperty("--fx", `${(cx * 5).toFixed(2)}px`);
      ref.current?.style.setProperty("--fy", `${(cy * 3).toFixed(2)}px`);
      ref.current?.style.setProperty("--fr", `${(cx * 4).toFixed(2)}deg`);
      raf = Math.abs(tx - cx) > 0.005 || Math.abs(ty - cy) > 0.005 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const saccade = setInterval(() => { if (Date.now() - lastMove > 3000) { tx = (Math.random()*2-1)*0.7; ty = (Math.random()*2-1)*0.45; if (!raf) raf = requestAnimationFrame(tick); } }, 2400);
    return () => { window.removeEventListener("pointermove", move); clearInterval(saccade); cancelAnimationFrame(raf); };
  }, [follow]);
  if (small) {
    return (
      <span className="relative inline-flex shrink-0 overflow-hidden rounded-full shadow ring-2 ring-white" style={{ width: size, height: size, background: "radial-gradient(circle at 50% 30%,#fff7ed,#fed7aa)" }} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/nova-doctor.webp" alt="" draggable={false} className="nova-breathe h-full w-full object-cover object-[50%_10%]" />
      </span>
    );
  }
  const w = Math.round(size * 1.02);
  return (
    <span ref={ref} className="relative inline-block shrink-0" style={{ width: w, height: size }} aria-hidden="true">
      {ring && <span className="nova-ground" />}
      <span className={`nova-follow ${trick ? `nova-trick-${trick}` : ""} ${talking ? "nova-talking-bob" : ""}`}>
        <span className="nova-sway">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/nova-doctor.webp" alt="Nova AI doctor assistant" draggable={false} className="nova-breathe pointer-events-none h-full w-full select-none" style={{ filter: "drop-shadow(0 8px 12px rgba(76,29,149,.35))" }} />
          {/* layered life: head tilts, coat arms sway, mouth talks — same image, clip regions */}
          <img src="/nova-doctor.webp" alt="" aria-hidden="true" draggable={false} className="nova-layer nova-head pointer-events-none select-none" />
          <img src="/nova-doctor.webp" alt="" aria-hidden="true" draggable={false} className="nova-layer nova-arm-l pointer-events-none select-none" />
          <img src="/nova-doctor.webp" alt="" aria-hidden="true" draggable={false} className="nova-layer nova-arm-r pointer-events-none select-none" />
          <span className="nova-lid" style={{ left: "40%" }} />
          <span className="nova-lid" style={{ left: "60.5%" }} />
          {talking && <span className="nova-mouth" aria-hidden="true" />}
        </span>
      </span>
      {(trick === "hearts" || trick === "wink") && <span className="nova-hearts" aria-hidden="true">💗</span>}
      {(trick === "dance" || trick === "spin") && <span className="nova-sparkles" aria-hidden="true">✨</span>}
      {trick === "yawn" && <span className="nova-zzz" aria-hidden="true">Zzz</span>}
      <span className="absolute bottom-1 right-0 h-4 w-4 rounded-full bg-emerald-400 ring-2 ring-white"><span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping" /></span>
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
              <NovaAvatar size={48} ring={false} small talking={typing} />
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
                  {m.from === "ai" && <NovaAvatar size={30} ring={false} small />}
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
                  <NovaAvatar size={30} ring={false} small />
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
        className={`group flex flex-col items-center touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        <span className={`block transition-transform duration-200 ${dragging ? "scale-105" : ""}`}>
          <span className="block sm:hidden"><NovaAvatar size={92} follow talking={(showBubble && !open) || (open && typing)} trick={open || dragging ? "" : trick} /></span>
          <span className="hidden sm:block"><NovaAvatar size={104} follow talking={(showBubble && !open) || (open && typing)} trick={open || dragging ? "" : trick} /></span>
        </span>
        <span className="-mt-2 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold shadow-[0_10px_24px_-8px_rgba(76,29,149,.55)] ring-1 ring-violet-200" style={{ backgroundColor: "#ffffff", color: "#171233" }}>
          Nova AI <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: "#059669" }}><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Online</span>
        </span>
      </button>

      <style>{`
        .nova-ground{position:absolute;left:12%;right:12%;bottom:-4px;height:14px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(76,29,149,.45),transparent 70%);filter:blur(3px);animation:nova-ground 3.2s ease-in-out infinite}
        .nova-follow{display:block;height:100%;transform:translate(var(--fx,0px),var(--fy,0px)) rotate(var(--fr,0deg));transform-origin:50% 92%;will-change:transform}
        .nova-sway{display:block;position:relative;height:100%;animation:nova-sway 5.2s ease-in-out infinite;transform-origin:50% 94%}
        .nova-breathe{animation:nova-breathe 3.2s ease-in-out infinite;transform-origin:50% 100%}
        .nova-layer{position:absolute;inset:0;height:100%;width:100%}
        .nova-head{clip-path:inset(0 17% 55% 17%);transform-origin:50% 42%;animation:nova-head 4.8s ease-in-out infinite}
        .nova-arm-l{clip-path:inset(39% 79% 16% 0);transform-origin:88% 42%;animation:nova-arm 3.6s ease-in-out infinite}
        .nova-arm-r{clip-path:inset(39% 0 16% 79%);transform-origin:12% 42%;animation:nova-arm 3.6s ease-in-out -1.8s infinite reverse}
        .nova-mouth{position:absolute;left:50.2%;top:30.6%;width:7%;height:3.4%;transform:translate(-50%,-50%);border-radius:50%;background:#7c3f3a;box-shadow:inset 0 -2px 2px rgba(255,150,150,.8);animation:nova-mouth .28s ease-in-out infinite alternate;pointer-events:none}
        @keyframes nova-head{0%,100%{transform:rotate(-1.8deg) translateY(0)}30%{transform:rotate(1.4deg) translateY(-1.5px)}65%{transform:rotate(.6deg) translateY(.5px)}}
        @keyframes nova-arm{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.6deg) translateY(-1px)}}
        @keyframes nova-mouth{from{transform:translate(-50%,-50%) scale(.75,.35)}to{transform:translate(-50%,-46%) scale(1,1)}}
        .nova-lid{position:absolute;top:27%;width:5.6%;height:4.4%;transform:translate(-50%,-50%) scaleY(0);border-radius:50%;background:#efdcba;animation:nova-blink 4.6s infinite;pointer-events:none}
        .nova-talking-bob{animation:nova-talk-bob .42s ease-in-out infinite alternate}
        .nova-hearts,.nova-sparkles{position:absolute;top:2%;right:-6%;font-size:22px;animation:nova-pop 1s ease-in-out infinite alternate}
        .nova-zzz{position:absolute;top:0;right:-4%;font-size:15px;font-weight:800;color:#7c3aed;animation:nova-pop 1.2s ease-in-out infinite alternate}
        @keyframes nova-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.022,.978)}}
        @keyframes nova-sway{0%,100%{transform:rotate(-1.6deg) translateY(0)}50%{transform:rotate(1.6deg) translateY(-4px)}}
        @keyframes nova-ground{0%,100%{transform:scaleX(1);opacity:.85}50%{transform:scaleX(.86);opacity:.6}}
        @keyframes nova-blink{0%,91%,96%,100%{transform:translate(-50%,-50%) scaleY(0)}93%,94.5%{transform:translate(-50%,-50%) scaleY(1.15)}}
        @keyframes nova-talk-bob{from{margin-top:0}to{margin-top:-5px}}
        @keyframes nova-pop{from{transform:scale(.8) rotate(-8deg);opacity:.7}to{transform:scale(1.18) rotate(8deg);opacity:1}}
        .nova-trick-spin{animation:nova-spin 1.15s cubic-bezier(.34,1.3,.4,1) 1}
        .nova-trick-dance{animation:nova-dance .42s ease-in-out 5}
        .nova-trick-peek{animation:nova-peek 2.2s ease-in-out 1}
        .nova-trick-chase{animation:nova-chase .5s ease-in-out 4}
        .nova-trick-yawn{animation:nova-yawn 2.2s ease-in-out 1}
        .nova-trick-wink{animation:nova-wink-tilt .55s ease-in-out 3}
        .nova-trick-hearts{animation:nova-hop .5s ease-in-out 4}
        .nova-trick-bothpaws{animation:nova-hop .45s ease-in-out 5}
        @keyframes nova-spin{0%{transform:rotateY(0) translateY(0)}45%{transform:rotateY(200deg) translateY(-14px)}100%{transform:rotateY(360deg) translateY(0)}}
        @keyframes nova-dance{0%,100%{transform:rotate(-7deg) translateY(0)}50%{transform:rotate(7deg) translateY(-9px)}}
        @keyframes nova-peek{0%,100%{transform:rotate(0) scale(1)}28%{transform:rotate(-8deg) scale(.94)}58%{transform:rotate(6deg) scale(1.05) translateY(-6px)}78%{transform:rotate(-3deg) scale(.97)}}
        @keyframes nova-chase{0%,100%{transform:rotate(0)}25%{transform:rotate(-12deg) translateY(-5px)}75%{transform:rotate(12deg) translateY(-5px)}}
        @keyframes nova-yawn{0%,100%{transform:scale(1)}35%{transform:scale(1.04,.94) rotate(-3deg)}65%{transform:scale(.98,1.03) rotate(2deg)}}
        @keyframes nova-wink-tilt{0%,100%{transform:rotate(0)}50%{transform:rotate(6deg) translateY(-4px)}}
        @keyframes nova-hop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-16px) scale(1.03)}70%{transform:translateY(0) scale(.97,1.02)}}
        @media (prefers-reduced-motion: reduce){.nova-layer,.nova-mouth,.nova-ground,.nova-sway,.nova-breathe,.nova-lid,.nova-talking-bob,.nova-hearts,.nova-sparkles,.nova-zzz,[class*="nova-trick-"]{animation:none !important}}
      `}</style>
    </div>
  );
}
