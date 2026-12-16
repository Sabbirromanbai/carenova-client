"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { INTRO_KEY } from "@/lib/intro";

const LETTERS = "CareNova".split("");

/**
 * Premium first-visit intro: full-screen deep-violet splash with the
 * CareNova logo reveal (ring draw + heartbeat icon, letter-stagger
 * wordmark, gradient sweep, tagline), then a curtain lift into the hero.
 *
 * - Homepage only, once per session (sessionStorage)
 * - Click / keypress skips; prefers-reduced-motion never shows it
 *   (an inline head script hides it pre-paint in those cases — see layout)
 * - Hard timeout guarantees content is never blocked
 * - Overlay only: page content stays in the DOM (no SEO / layout shift)
 */
export default function IntroSplash() {
  const pathname = usePathname();
  // Rendered in the homepage HTML so there is no flash of hero first;
  // the head script adds .intro-skip (display:none) for repeat visits.
  const [show, setShow] = useState(pathname === "/");
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setShow(false);
  }, []);

  useEffect(() => {
    if (pathname !== "/") { setShow(false); return; }
    let seen = false;
    try {
      seen = !!window.sessionStorage.getItem(INTRO_KEY);
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch { /* storage unavailable: still play once, timeout protects */ }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done.current = true;
      setShow(false);
      return;
    }
    setShow(true);
    document.body.style.overflow = "hidden";
    const exitTimer = window.setTimeout(finish, 1180);
    const hardTimer = window.setTimeout(finish, 2400); // never block content
    const skip = () => finish();
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(exitTimer);
      window.clearTimeout(hardTimer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [pathname, finish]);

  useEffect(() => {
    if (!show) document.body.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
          className="intro-splash fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(150deg, #f4f1ff 0%, #c4b5fd 26%, #6d28d9 62%, #2a1065 100%)" }}
        >
          <div className="blob absolute -left-24 top-10 h-80 w-80 rounded-full bg-pink-400/50" />
          <div className="blob absolute -right-16 bottom-16 h-72 w-72 rounded-full bg-cyan-300/40" style={{ animationDelay: "-6s" }} />
          <div className="ghost-word font-display pointer-events-none absolute inset-x-0 bottom-6 text-center text-[16vw] font-extrabold leading-none opacity-60">
            Nova
          </div>

          <motion.div
            exit={{ opacity: 0, scale: 0.92, y: -26 }}
            transition={{ duration: 0.4, ease: "easeIn" }}
            className="relative flex flex-col items-center px-6 text-center"
          >
            {/* icon with drawn ring + heartbeat pulse */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 210, damping: 17 }}
              className="relative flex h-32 w-32 items-center justify-center rounded-full bg-white/15 shadow-[0_30px_70px_-20px_rgba(42,16,101,.8)] ring-1 ring-white/40 backdrop-blur-md sm:h-36 sm:w-36"
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" fill="none" aria-hidden>
                <motion.circle
                  cx="50" cy="50" r="47" stroke="url(#introRing)" strokeWidth="3" strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                  transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}
                />
                <defs>
                  <linearGradient id="introRing" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#22d3ee" /><stop offset="0.55" stopColor="#a78bfa" /><stop offset="1" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </svg>
              <motion.span
                animate={{ scale: [1, 1.13, 1, 1.08, 1] }}
                transition={{ duration: 1.15, times: [0, 0.22, 0.45, 0.65, 1], ease: "easeInOut" }}
                className="block"
              >
                <Image src="/logo-icon.png" alt="" width={96} height={84} priority className="h-20 w-auto drop-shadow-[0_14px_28px_rgba(42,16,101,.55)] sm:h-24" />
              </motion.span>
              <span aria-hidden className="heartbeat-dot absolute right-4 top-4 h-3 w-3 rounded-full bg-gradient-to-br from-pink-400 to-rose-500" />
            </motion.div>

            {/* wordmark letter stagger + gradient sweep */}
            <div className="relative mt-7 px-2 pb-2">
              <h1 className="font-display flex text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_10px_30px_rgba(42,16,101,.5)] sm:text-6xl">
                {LETTERS.map((ch, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 34, rotateX: -70 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ duration: 0.55, delay: 0.28 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className={i >= 4 ? "grad-text-anim bg-clip-text text-transparent" : undefined}
                    style={i >= 4 ? { backgroundImage: "linear-gradient(92deg,#67e8f9,#c4b5fd 45%,#f9a8d4)" } : undefined}
                  >
                    {ch}
                  </motion.span>
                ))}
                <motion.span
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 15, delay: 0.78 }}
                  className="heartbeat-dot ml-1.5 mt-auto h-3 w-3 rounded-full bg-gradient-to-br from-pink-400 to-rose-500"
                />
              </h1>
              <motion.span
                aria-hidden
                initial={{ x: "-160%", skewX: -18 }}
                animate={{ x: "260%", skewX: -18 }}
                transition={{ duration: 0.85, delay: 0.72, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
              />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14, letterSpacing: "0.34em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.22em" }}
              transition={{ duration: 0.7, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-[13px] font-extrabold uppercase text-violet-100 sm:text-sm"
            >
              Smart Care. Better Health.
            </motion.p>

            {/* loading shimmer bar */}
            <div className="mt-8 h-1.5 w-44 overflow-hidden rounded-full bg-white/25">
              <motion.div
                initial={{ width: "0%" }} animate={{ width: "100%" }}
                transition={{ duration: 1.08, ease: [0.65, 0, 0.35, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-violet-300 to-pink-400"
              />
            </div>
          </motion.div>

          {/* curved curtain edge */}
          <div aria-hidden className="absolute -bottom-10 left-1/2 h-20 w-[130%] -translate-x-1/2 rounded-[50%] bg-[#2a1065]/35 blur-md" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
