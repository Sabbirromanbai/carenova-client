"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { toast } from "sonner";

export default function ThemeToggle({ dark = false }: { dark?: boolean }) {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => { setIsDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("carenova_theme", next ? "dark" : "light");
    toast.success(next ? "Dark theme on — easy on the eyes." : "Light theme on.");
  };
  return (
    <button onClick={toggle} aria-label="Toggle dark / light theme" title="Dark / light theme"
      className={`rounded-full p-2.5 shadow-sm ring-1 transition hover:-translate-y-0.5 ${dark ? "bg-white/10 text-white ring-white/20 hover:bg-white/20" : "bg-white/85 text-violet-800 ring-violet-200 hover:bg-white"}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={isDark ? "sun" : "moon"} initial={{ rotate: -70, scale: 0.5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 70, scale: 0.5, opacity: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} className="block">
          {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
