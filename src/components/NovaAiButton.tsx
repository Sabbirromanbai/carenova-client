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

/**
 * Nova live avatar — physics engine (requestAnimationFrame + spring-damper),
 * Muse-avatar style: continuous smooth idle, never a looping keyframe.
 * Layered cutouts of the same doctor image (body / head / arms) move on
 * independent springs driven by layered sine "noise", so motion is organic
 * and non-repeating. Pointer-follow, blink, talking mouth, ground shadow
 * and playful tricks are all impulses/targets fed into the same springs.
 */
function NovaAvatar({ size = 92, ring = true, talking = false, follow = false, trick = "", small = false }: { size?: number; ring?: boolean; talking?: boolean; follow?: boolean; trick?: string; small?: boolean }) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef({ talking, trick });
  stateRef.current = { talking, trick };
  const trickSeen = useRef("");

  useEffect(() => {
    if (small || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;
    const el = (n: string) => root.querySelector<HTMLElement>(`[data-nova="${n}"]`);
    const whole = el("whole"), body = el("body"), head = el("head"), armL = el("armL"), armR = el("armR"),
      mouth = el("mouth"), lidL = el("lidL"), lidR = el("lidR"), shadow = el("shadow");
    if (!whole || !body || !head) return;

    // Spring channels: value, velocity. Targets set every frame.
    const ch = () => ({ x: 0, v: 0 });
    const S = { bob: ch(), sway: ch(), tilt: ch(), squash: ch(), headTilt: ch(), headY: ch(), armL: ch(), armR: ch(), lean: ch(), hop: ch(), spin: ch() };
    const spring = (c: { x: number; v: number }, target: number, stiff: number, damp: number, dt: number) => {
      c.v += ((target - c.x) * stiff - c.v * damp) * dt;
      c.x += c.v * dt;
    };

    let px = 0, py = 0, lastMove = 0, hasPointer = false;
    const move = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      if (!r.width) return;
      hasPointer = true; lastMove = performance.now();
      px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
    };
    if (follow) window.addEventListener("pointermove", move, { passive: true });

    // Organic noise: sum of sines at irrational ratios — never visibly loops.
    const noise = (t: number, a: number, b: number, c: number) =>
      Math.sin(t * a) * 0.55 + Math.sin(t * b + 1.7) * 0.3 + Math.sin(t * c + 4.1) * 0.15;

    let raf = 0, prev = performance.now(), blinkAt = prev + 1800 + Math.random() * 2600, blinkT = -1;
    let gazeX = 0, gazeY = 0, gazeAt = prev + 1200;
    const t0 = prev;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - prev) / 1000);
      prev = now;
      if (document.hidden || !root.getBoundingClientRect().width) return;
      const t = (now - t0) / 1000;
      const { talking: isTalking, trick: curTrick } = stateRef.current;

      // Trick = one impulse into the springs, then physics settles it.
      if (curTrick && curTrick !== trickSeen.current) {
        trickSeen.current = curTrick;
        if (curTrick === "spin") S.spin.v += 720;
        else if (curTrick === "dance") { S.hop.v -= 85; S.tilt.v += 42; }
        else if (curTrick === "hearts" || curTrick === "bothpaws") S.hop.v -= 115;
        else if (curTrick === "peek") { S.tilt.v -= 38; S.squash.v -= 1.6; }
        else if (curTrick === "chase") S.tilt.v += 62;
        else if (curTrick === "yawn") { S.squash.v += 1.8; S.headTilt.v -= 24; }
        else if (curTrick === "wink") { S.headTilt.v += 32; blinkT = 0; }
      }
      if (!curTrick) trickSeen.current = "";

      // Gaze: follow pointer when fresh, else wander (saccades) like a live face.
      if (now > gazeAt) {
        gazeAt = now + 1100 + Math.random() * 2200;
        gazeX = (Math.random() * 2 - 1) * 0.75;
        gazeY = (Math.random() * 2 - 1) * 0.45;
      }
      const followFresh = follow && hasPointer && now - lastMove < 3500;
      const gx = followFresh ? px : gazeX;
      const gy = followFresh ? py : gazeY;

      // Idle targets — subtle, Muse-like: slow bob, breathing, micro sway.
      const breathe = Math.sin(t * 1.9) ;                       // ~0.3 Hz breath
      const talkBob = isTalking ? Math.abs(Math.sin(t * 7.5)) * 2.2 : 0;
      spring(S.bob, Math.sin(t * 1.55) * 2.4 - talkBob + noise(t, 0.9, 2.3, 5.1) * 0.7, 42, 9, dt);
      spring(S.sway, noise(t, 0.62, 1.47, 3.9) * 2.6 + gx * 3.2, 30, 8, dt);
      spring(S.tilt, noise(t, 0.53, 1.31, 3.3) * 2.1 + gx * 3.6, 34, 8.5, dt);
      spring(S.squash, breathe * 0.016, 55, 10, dt);
      spring(S.headTilt, noise(t, 0.71, 1.83, 4.7) * 3.4 + gx * 5.5, 48, 9, dt);
      spring(S.headY, Math.sin(t * 1.9 + 0.6) * 1.1 + gy * 2.4 - (isTalking ? Math.abs(Math.sin(t * 7.5)) * 1.4 : 0), 60, 10, dt);
      spring(S.armL, Math.sin(t * 1.9 + 2.4) * 3.2 + noise(t, 1.1, 2.9, 6.3) * 1.6, 40, 7.5, dt);
      spring(S.armR, Math.sin(t * 1.9 + 0.9) * 3.2 + noise(t, 1.27, 3.1, 5.7) * 1.6, 40, 7.5, dt);
      spring(S.lean, gx * 4.5, 26, 8, dt);
      // Hop/spin decay back to rest through gravity-ish springs.
      spring(S.hop, 0, 90, 7, dt);
      spring(S.spin, 0, 14, 4.2, dt);

      const hopY = Math.min(0, S.hop.x);
      whole.style.transform =
        `translate3d(${(S.sway.x + S.lean.x).toFixed(2)}px, ${(S.bob.x + hopY).toFixed(2)}px, 0) ` +
        `rotate(${S.tilt.x.toFixed(2)}deg) rotateY(${S.spin.x.toFixed(1)}deg)`;
      const sq = S.squash.x;
      body.style.transform = `scale(${(1 + sq).toFixed(4)}, ${(1 - sq).toFixed(4)})`;
      head.style.transform = `translate3d(${(gx * 1.6).toFixed(2)}px, ${S.headY.x.toFixed(2)}px, 0) rotate(${S.headTilt.x.toFixed(2)}deg)`;
      if (armL) armL.style.transform = `rotate(${S.armL.x.toFixed(2)}deg)`;
      if (armR) armR.style.transform = `rotate(${(-S.armR.x).toFixed(2)}deg)`;
      if (shadow) {
        const lift = Math.min(1, -hopY / 26 + Math.max(0, -S.bob.x) / 14);
        shadow.style.transform = `scaleX(${(1 - lift * 0.28).toFixed(3)})`;
        shadow.style.opacity = `${(0.9 - lift * 0.35).toFixed(2)}`;
      }

      // Blink: quick lid close/open, irregular timing, occasional double-blink.
      if (blinkT < 0 && now >= blinkAt) blinkT = 0;
      let lid = 0;
      if (blinkT >= 0) {
        blinkT += dt / 0.24;
        lid = Math.sin(Math.min(1, blinkT) * Math.PI);
        if (blinkT >= 1) {
          blinkT = -1;
          blinkAt = now + (Math.random() < 0.18 ? 320 : 1900 + Math.random() * 3400);
        }
      }
      if (lidL) lidL.style.transform = `translate(-50%,-50%) scaleY(${lid.toFixed(3)})`;
      if (lidR) lidR.style.transform = `translate(-50%,-50%) scaleY(${lid.toFixed(3)})`;

      // Talking mouth: syllable-rate opening with a wandering envelope.
      if (mouth) {
        if (isTalking) {
          const env = 0.45 + 0.55 * Math.abs(noise(t, 2.9, 7.7, 13.1));
          const open = Math.abs(Math.sin(t * 11 + Math.sin(t * 3.7) * 2)) * env;
          mouth.style.opacity = "1";
          mouth.style.transform = `translate(-50%,-50%) scale(${(0.8 + open * 0.35).toFixed(3)}, ${(0.25 + open).toFixed(3)})`;
        } else {
          mouth.style.opacity = "0";
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); if (follow) window.removeEventListener("pointermove", move); };
  }, [follow, small]);

  if (small) {
    return (
      <span className="relative inline-flex shrink-0 overflow-hidden rounded-full shadow ring-2 ring-white" style={{ width: size, height: size, background: "radial-gradient(circle at 50% 30%,#fff7ed,#fed7aa)" }} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/nova-doctor.webp" alt="" draggable={false} className="h-full w-full object-cover object-[50%_10%]" />
      </span>
    );
  }
  const w = Math.round(size * 1.02);
  return (
    <span ref={rootRef} className="relative inline-block shrink-0" style={{ width: w, height: size, perspective: 600 }} aria-hidden="true">
      {ring && <span data-nova="shadow" className="nova-ground" />}
      <span data-nova="whole" className="block h-full will-change-transform" style={{ transformOrigin: "50% 94%" }}>
        <span data-nova="body" className="relative block h-full will-change-transform" style={{ transformOrigin: "50% 100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/nova-doctor.webp" alt="Nova AI doctor assistant" draggable={false} className="pointer-events-none h-full w-full select-none" style={{ filter: "drop-shadow(0 8px 12px rgba(76,29,149,.35))" }} />
          {/* layered life: head / arms are separate spring layers of the same image */}
          <img src="/nova-doctor.webp" alt="" aria-hidden="true" draggable={false} data-nova="head" className="nova-layer pointer-events-none select-none will-change-transform" style={{ clipPath: "inset(0 17% 55% 17%)", transformOrigin: "50% 42%" }} />
          <img src="/nova-doctor.webp" alt="" aria-hidden="true" draggable={false} data-nova="armL" className="nova-layer pointer-events-none select-none will-change-transform" style={{ clipPath: "inset(39% 79% 16% 0)", transformOrigin: "88% 42%" }} />
          <img src="/nova-doctor.webp" alt="" aria-hidden="true" draggable={false} data-nova="armR" className="nova-layer pointer-events-none select-none will-change-transform" style={{ clipPath: "inset(39% 0 16% 79%)", transformOrigin: "12% 42%" }} />
          <span data-nova="lidL" className="nova-lid" style={{ left: "40%" }} />
          <span data-nova="lidR" className="nova-lid" style={{ left: "60.5%" }} />
          <span data-nova="mouth" className="nova-mouth" style={{ opacity: 0 }} aria-hidden="true" />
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
        .nova-ground{position:absolute;left:12%;right:12%;bottom:-4px;height:14px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(76,29,149,.45),transparent 70%);filter:blur(3px)}
        .nova-layer{position:absolute;inset:0;height:100%;width:100%}
        .nova-mouth{position:absolute;left:50.2%;top:30.6%;width:7%;height:3.4%;transform:translate(-50%,-50%);border-radius:50%;background:#7c3f3a;box-shadow:inset 0 -2px 2px rgba(255,150,150,.8);transition:opacity .18s;pointer-events:none}
        .nova-lid{position:absolute;top:27%;width:5.6%;height:4.4%;transform:translate(-50%,-50%) scaleY(0);border-radius:50%;background:#efdcba;pointer-events:none}
        .nova-hearts,.nova-sparkles{position:absolute;top:2%;right:-6%;font-size:22px;animation:nova-pop 1s ease-in-out infinite alternate}
        .nova-zzz{position:absolute;top:0;right:-4%;font-size:15px;font-weight:800;color:#7c3aed;animation:nova-pop 1.2s ease-in-out infinite alternate}
        @keyframes nova-pop{from{transform:scale(.8) rotate(-8deg);opacity:.7}to{transform:scale(1.18) rotate(8deg);opacity:1}}
        @media (prefers-reduced-motion: reduce){.nova-hearts,.nova-sparkles,.nova-zzz{animation:none !important}}
      `}</style>
    </div>
  );
}
