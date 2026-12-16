"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, Stethoscope, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Panel, StatCard } from "@/components/Dash";
import { BarChart, Spinner } from "@/components/ui";
import { api, errMsg, taka } from "@/lib/api";

interface AdminAnalytics {
  totalRevenue?: number;
  totalUsers?: number;
  totalDoctors?: number;
  totalAppointments?: number;
  activeAppointments?: number;
  topSpecialties?: { department?: string; name?: string; count?: number; bookings?: number }[] | Record<string, number>;
  monthlyRevenue?: { month: string; revenue: number; count?: number }[];
}

export default function AdminOverview() {
  const [data, setData] = useState<AdminAnalytics>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<AdminAnalytics>("/api/admin/analytics")
      .then(setData)
      .catch((e) => toast.error(errMsg(e, "Could not load platform analytics.")))
      .finally(() => setLoading(false));
  }, []);

  const specialties: { name: string; count: number }[] = Array.isArray(data.topSpecialties)
    ? data.topSpecialties.map((s) => ({ name: s.department || s.name || "—", count: Number(s.count ?? s.bookings ?? 0) }))
    : Object.entries(data.topSpecialties || {}).map(([name, count]) => ({ name, count: Number(count) }));
  const maxSpec = Math.max(...specialties.map((s) => s.count), 1);
  const monthly = data.monthlyRevenue || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Platform <span className="grad-text">Overview</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Global CareNova analytics — revenue, users, doctors and bookings.</p>
      </div>

      {loading ? <Spinner label="Loading platform analytics…" /> : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<Wallet className="h-6 w-6" />} label="Total revenue" value={taka(data.totalRevenue || 0)} sub="SSLCommerz collections" tint="from-emerald-500 to-teal-500" />
            <StatCard icon={<Users className="h-6 w-6" />} label="Total users" value={data.totalUsers ?? 0} sub="Patients, doctors & admins" tint="from-blue-600 to-cyan-500" delay={0.06} />
            <StatCard icon={<Stethoscope className="h-6 w-6" />} label="Total doctors" value={data.totalDoctors ?? 0} sub="Registered specialists" tint="from-violet-600 to-purple-500" delay={0.12} />
            <StatCard icon={<CalendarClock className="h-6 w-6" />} label="Appointments" value={data.totalAppointments ?? 0} sub={`${data.activeAppointments ?? 0} currently active`} tint="from-fuchsia-500 to-pink-500" delay={0.18} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <Panel title="Monthly revenue" sub="Platform earnings per month (৳)">
              {monthly.length === 0 ? (
                <p className="py-10 text-center font-bold text-[#6b5f96]">No revenue data yet — chart appears after the first paid booking.</p>
              ) : (
                <BarChart data={monthly as unknown as Record<string, unknown>[]} valueKey="revenue" labelKey="month" format={(n) => taka(n)} />
              )}
            </Panel>
            <Panel title="Top specialties" sub="Most booked departments">
              {specialties.length === 0 ? (
                <p className="py-10 text-center font-bold text-[#6b5f96]">Specialty rankings will appear as bookings grow.</p>
              ) : (
                <ul className="list-stagger space-y-4">
                  {specialties.slice(0, 6).map((s) => (
                    <li key={s.name}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-extrabold text-[#171233]">{s.name}</span>
                        <span className="font-bold text-[#6b5f96]">{s.count} bookings</span>
                      </div>
                      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-violet-50 ring-1 ring-violet-100">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 transition-all duration-700" style={{ width: `${(s.count / maxSpec) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { href: "/dashboard/admin/verification", icon: BadgeCheck, title: "Doctor Verification", desc: "Approve pending specialists and manage verified badges." },
              { href: "/dashboard/admin/users", icon: Users, title: "User Management", desc: "Change roles and suspend accounts when needed." },
              { href: "/dashboard/admin/transactions", icon: Wallet, title: "Transaction Audit", desc: "Audit every SSLCommerz payment, Paid and Unpaid." },
            ].map((c) => (
              <Link key={c.href} href={c.href} className="card-shadow group rounded-[1.75rem] bg-white p-6 ring-1 ring-violet-100 transition hover:-translate-y-1">
                <span className="inline-flex rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-3 text-white shadow-lg"><c.icon className="h-6 w-6" /></span>
                <h3 className="font-display mt-4 flex items-center gap-2 text-lg font-extrabold text-[#171233]">
                  {c.title} <ArrowRight className="h-4.5 w-4.5 text-violet-600 transition group-hover:translate-x-1" />
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#554a7d]">{c.desc}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
