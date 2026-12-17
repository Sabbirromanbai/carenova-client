"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, ChevronDown, LayoutDashboard, LogOut, Menu, Settings, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath, roleLabel } from "@/lib/types";
import { Avatar } from "./ui";
import ThemeToggle from "./ThemeToggle";
import BrandLogo from "./BrandLogo";
import { INTRO_OFFSET, introWillPlay } from "@/lib/intro";

const links = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/find-specialists" },
  { label: "Clinics & Departments", href: "/clinics-departments" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const on = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, []);

  const doLogout = () => {
    logout();
    setMenu(false); setOpen(false);
    toast.success("Logged out successfully. Stay healthy!");
    router.push("/");
  };

  const secondary = user?.role === "operator"
    ? { label: "Schedule Queue", href: "/dashboard/operator/queue" }
    : user?.role === "admin"
      ? { label: "All Bookings", href: "/dashboard/admin/bookings" }
      : { label: "My Appointments", href: "/dashboard/patient/my-appointments" };

  return (
    <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, delay: introWillPlay() ? INTRO_OFFSET : 0, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "glass shadow-[0_10px_40px_-18px_rgba(46,16,101,.45)]" : "bg-transparent"}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="CareNova home">
          <BrandLogo priority />
        </Link>
        <div className="hidden items-center gap-0.5 xl:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link key={l.label} href={l.href}
                className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition hover:-translate-y-px ${active ? "text-white" : "text-[#2b2150] hover:bg-white hover:text-violet-700 hover:shadow-sm"}`}>
                {active && (
                  <motion.span layoutId="nav-active-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 shadow-lg" />
                )}
                <span className="relative z-10">
                  {l.label === "AI Health Assistant" ? <span className="inline-flex items-center gap-1.5"><Sparkles className={`h-4 w-4 ${active ? "text-white" : "text-pink-500"}`} />{l.label}</span> : l.label}
                </span>
              </Link>
            );
          })}
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {loading && !user ? (
            <span className="hidden h-10 w-28 animate-pulse rounded-full bg-white/70 ring-1 ring-violet-100 sm:block" aria-hidden />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2.5 rounded-full bg-white/90 py-1.5 pl-1.5 pr-3 shadow-sm ring-1 ring-violet-200 transition hover:ring-violet-400">
                <Avatar name={user.name} image={user.image} size="h-9 w-9 text-xs" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[110px] truncate text-[13px] font-extrabold leading-tight text-[#171233]">{user.name}</span>
                  <span className="block text-[11px] font-extrabold uppercase tracking-wide text-pink-600">{roleLabel[user.role]}</span>
                </span>
                <ChevronDown className={`h-4 w-4 text-violet-700 transition ${menu ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }} transition={{ duration: 0.22 }}
                    className="card-shadow absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-3xl bg-white p-2 ring-1 ring-violet-100">
                    <div className="flex items-center gap-3 rounded-2xl bg-violet-50 px-3.5 py-3">
                      <Avatar name={user.name} image={user.image} size="h-11 w-11 text-sm" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-[#171233]">{user.name}</div>
                        <div className="truncate text-xs font-semibold text-[#6b5f96]">{user.email}</div>
                        <span className="mt-1 inline-block rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">{roleLabel[user.role]}</span>
                      </div>
                    </div>
                    {[
                      { icon: LayoutDashboard, label: `${roleLabel[user.role]} Dashboard`, href: dashboardPath[user.role] },
                      { icon: CalendarClock, label: secondary.label, href: secondary.href },
                      { icon: Settings, label: "Profile Settings", href: "/profile" },
                    ].map((i) => (
                      <Link key={i.label} href={i.href} onClick={() => setMenu(false)} className="mt-1 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-[#3b2d6b] transition hover:bg-violet-50 hover:text-violet-800">
                        <i.icon className="h-4.5 w-4.5 text-violet-600" /> {i.label}
                      </Link>
                    ))}
                    <button onClick={doLogout} className="mt-1 flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-bold text-rose-600 transition hover:bg-rose-50">
                      <LogOut className="h-4.5 w-4.5" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link href="/login" className="rounded-full bg-white/80 px-5 py-2.5 text-sm font-bold text-violet-800 ring-1 ring-violet-200 transition hover:bg-white hover:ring-violet-400">Login</Link>
              <Link href="/register" className="grad-btn rounded-full px-5 py-2.5 text-sm font-bold text-white">Register</Link>
            </div>
          )}
          <button onClick={() => setOpen(!open)} className="rounded-full bg-white p-2.5 text-violet-800 shadow-sm xl:hidden" aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="glass overflow-hidden xl:hidden">
            <div className="space-y-1 px-5 pb-5 pt-2">
              {links.map((l, i) => <Link key={l.label} href={l.href} onClick={() => setOpen(false)} style={{ animationDelay: `${i * 55}ms` }} className="fade-up block rounded-2xl bg-white/70 px-4 py-3 font-semibold text-[#2b2150] transition hover:bg-white hover:text-violet-700">{l.label}</Link>)}
              {user ? (
                <>
                  <Link href={dashboardPath[user.role]} onClick={() => setOpen(false)} className="block rounded-2xl bg-white/70 px-4 py-3 font-semibold text-[#2b2150]">{roleLabel[user.role]} Dashboard</Link>
                  <Link href="/profile" onClick={() => setOpen(false)} className="block rounded-2xl bg-white/70 px-4 py-3 font-semibold text-[#2b2150]">Profile Settings</Link>
                  <button onClick={doLogout} className="w-full rounded-2xl bg-rose-50 px-4 py-3 text-left font-semibold text-rose-600">Logout</button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-white py-3 text-center font-bold text-violet-800 ring-1 ring-violet-200">Login</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="grad-btn flex-1 rounded-full py-3 text-center font-bold text-white">Register</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
