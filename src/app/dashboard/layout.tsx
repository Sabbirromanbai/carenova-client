"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight, BadgeCheck, BarChart3, CalendarClock, CreditCard, Heart,
  LayoutDashboard, LogOut, Menu, ReceiptText, Settings, Stethoscope, Users, X,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, Spinner } from "@/components/ui";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath, roleLabel, type Role } from "@/lib/types";

const menus: Record<Role, { label: string; href: string; icon: React.ElementType }[]> = {
  patient: [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "My Appointments", href: "/dashboard/patient/my-appointments", icon: CalendarClock },
    { label: "Payment History", href: "/dashboard/patient/payment-history", icon: ReceiptText },
    { label: "Saved Specialists", href: "/dashboard/patient/saved-specialists", icon: Heart },
    { label: "Profile Settings", href: "/profile", icon: Settings },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Schedule & Slots", href: "/dashboard/operator/schedule", icon: CalendarClock },
    { label: "My Patients Queue", href: "/dashboard/operator/queue", icon: Stethoscope },
    { label: "Analytics & Earnings", href: "/dashboard/operator/analytics", icon: BarChart3 },
    { label: "Profile Settings", href: "/profile", icon: Settings },
  ],
  admin: [
    { label: "Overview Analytics", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Doctor Verification", href: "/dashboard/admin/verification", icon: BadgeCheck },
    { label: "All Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Departments", href: "/dashboard/admin/departments", icon: Stethoscope },
    { label: "All Bookings", href: "/dashboard/admin/bookings", icon: CalendarClock },
    { label: "Transaction Audit", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Profile Settings", href: "/profile", icon: Settings },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const warned = useRef("");

  const segment = pathname.split("/")[2] as Role | undefined;
  const allowed = !!user && !!segment && user.role === segment;

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (warned.current !== "login") {
        warned.current = "login";
        toast.info("Please login to access your dashboard.");
      }
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (segment && user.role !== segment) {
      if (warned.current !== segment) {
        warned.current = segment;
        toast.warning(`That area is for ${roleLabel[segment]} accounts. Taking you to your dashboard.`);
      }
      router.replace(dashboardPath[user.role]);
    }
  }, [loading, user, segment, pathname, router]);

  if (loading || !allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner label="Opening your CareNova dashboard…" />
      </main>
    );
  }

  const menu = menus[user.role];
  const isActive = (href: string) => pathname === href;

  const renderSidebar = (idSuffix: string) => (
    <div className="flex h-full flex-col">
      <Link href="/" aria-label="CareNova home" className="flex items-center px-5 pb-2 pt-6">
        <BrandLogo onDark size="sm" />
      </Link>

      <div className="mx-4 mt-5 flex items-center gap-3 rounded-3xl bg-white/10 px-4 py-3.5 ring-1 ring-white/15">
        <Avatar name={user.name} image={user.image} size="h-11 w-11 text-sm" />
        <div className="min-w-0">
          <div className="truncate text-sm font-extrabold text-white">{user.name}</div>
          <div className="truncate text-xs font-semibold text-violet-300">{user.email}</div>
          <span className="mt-1 inline-block rounded-full bg-gradient-to-r from-violet-500 to-pink-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
            {roleLabel[user.role]}
          </span>
        </div>
      </div>

      <p className="px-6 pb-2 pt-7 text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-400">
        {roleLabel[user.role]} Menu
      </p>
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 pb-4">
        {menu.map((m, i) => (
          <motion.div key={m.href} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.06 + i * 0.055, ease: [0.22, 1, 0.36, 1] }}>
            <Link href={m.href} onClick={() => setMobileOpen(false)}
              className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${isActive(m.href)
                ? "text-white"
                : "text-violet-200 hover:translate-x-1 hover:bg-white/10 hover:text-white"}`}>
              {isActive(m.href) && (
                <motion.span layoutId={`dash-active-pill-${idSuffix}`} transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 shadow-[0_14px_30px_-12px_rgba(236,72,153,.8)]" />
              )}
              <m.icon className="icon-pop relative z-10 h-5 w-5 shrink-0" />
              <span className="relative z-10">{m.label}</span>
            </Link>
          </motion.div>
        ))}
      </nav>

      <div className="space-y-1.5 px-4 pb-6">
        <Link href="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-violet-200 transition hover:bg-white/10 hover:text-white">
          <ArrowUpRight className="h-5 w-5" /> View Public Site
        </Link>
        <button
          onClick={() => { logout(); toast.success("Logged out successfully. Stay healthy!"); router.push("/"); }}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-0 hidden h-screen overflow-hidden bg-gradient-to-b from-[#150a33] via-[#1e1040] to-[#2a1065] lg:block">
        <div className="blob absolute -left-20 top-40 h-56 w-56 rounded-full bg-violet-600/40" />
        <div className="blob absolute -right-16 bottom-10 h-48 w-48 rounded-full bg-pink-600/30" style={{ animationDelay: "-6s" }} />
        <div className="relative h-full">{renderSidebar("desktop")}</div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-[#150a33]/60 backdrop-blur-sm lg:hidden" />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] bg-gradient-to-b from-[#150a33] via-[#1e1040] to-[#2a1065] lg:hidden">
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute right-4 top-5 rounded-full bg-white/10 p-2 text-white"><X className="h-5 w-5" /></button>
              {renderSidebar("mobile")}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="min-w-0">
        <header className="glass sticky top-0 z-30 bg-white/95 dark:bg-[#1e1040]/95 flex items-center gap-3 px-4 py-3.5 shadow-[0_10px_40px_-22px_rgba(46,16,101,.5)] sm:px-7">
          <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="rounded-full bg-white p-2.5 text-violet-800 shadow-sm ring-1 ring-violet-200 lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <motion.p key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="truncate text-sm font-extrabold text-[#171233]">
              {menu.find((m) => isActive(m.href))?.label || `${roleLabel[user.role]} Dashboard`}
            </motion.p>
            <p className="truncate text-xs font-semibold text-[#6b5f96]">Welcome back, {user.name}</p>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <ThemeToggle />
            <Link href="/" className="hidden items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-extrabold text-violet-800 shadow-sm ring-1 ring-violet-200 transition hover:ring-violet-500 sm:flex">
              Public Site <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Avatar name={user.name} image={user.image} size="h-10 w-10 text-xs" />
          </div>
        </header>
        <main className="relative mx-auto max-w-6xl overflow-x-clip px-4 pt-8 pb-32 sm:px-7 lg:py-10">
          <div className="blob pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-pink-300/30" />
          <div className="relative">{children}</div>
        </main>
      </div>
    </div>
  );
}
