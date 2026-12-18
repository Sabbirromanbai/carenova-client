"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

const MESSAGES = ["Hi 👋", "আমাকে জিজ্ঞেস করুন", "কী সমস্যা?", "Need a doctor?"];

/** Animated floating Nova AI button — always visible on every page. */
export default function NovaAiButton() {
  const [bubble, setBubble] = useState(0);
  const [showBubble, setShowBubble] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cycle = setInterval(() => {
      setShowBubble(true);
      setTimeout(() => setShowBubble(false), 3200);
      setBubble((b) => (b + 1) % MESSAGES.length);
    }, 9000);
    const first = setTimeout(() => setShowBubble(false), 3200);
    return () => {
      clearInterval(cycle);
      clearTimeout(first);
    };
  }, []);

  return (
    <div style={{ position: "fixed" }} className="bottom-5 right-5 z-[70] flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <div
        aria-hidden="true"
        className={`rounded-2xl rounded-br-sm bg-white px-3.5 py-2 text-sm font-extrabold text-violet-700 shadow-[0_12px_30px_-10px_rgba(76,29,149,.45)] ring-1 ring-violet-100 transition-all duration-500 motion-reduce:transition-none ${
          showBubble ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        {MESSAGES[bubble]}
      </div>
      <Link
        href="/ai-assistant"
        aria-label="Ask Nova AI"
        className="grad-btn flex items-center gap-2 rounded-full py-3 pl-3.5 pr-5 text-sm font-extrabold text-white shadow-[0_18px_38px_-12px_rgba(109,40,217,.8)] transition hover:-translate-y-1 motion-safe:animate-[nova-bounce_2.6s_ease-in-out_infinite]"
      >
        <span className="relative flex h-6 w-6 items-center justify-center">
          <span className="absolute inline-flex h-full w-full rounded-full bg-white/40 motion-safe:animate-ping" />
          <Sparkles className="relative h-5 w-5 motion-safe:animate-[nova-wave_2.6s_ease-in-out_infinite]" />
        </span>
        Nova AI
      </Link>
      <style>{`
        @keyframes nova-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes nova-wave {
          0%, 60%, 100% { transform: rotate(0deg); }
          10%, 30% { transform: rotate(18deg); }
          20%, 40% { transform: rotate(-12deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[nova-bounce_2\\.6s_ease-in-out_infinite\\] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
