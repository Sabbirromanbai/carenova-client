"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CalendarCheck2, CalendarClock, Star, Stethoscope, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Panel, StatCard, listFrom } from "@/components/Dash";
import { EmptyState, Spinner, StatusPill } from "@/components/ui";
import { api, errMsg, fmtDate, taka, fmtTime} from "@/lib/api";
import type { Appointment } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

interface Analytics {
  totalRevenue?: number; totalAppointments?: number; completedAppointments?: number; averageRating?: number; profilePending?: boolean;
}

export default function OperatorOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Analytics>({});
  const [queue, setQueue] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, q] = await Promise.all([
          api<Analytics>("/api/analytics/operator").catch(() => null),
          api("/api/appointments/queue").catch(() => null),
        ]);
        if (!a && !q) throw new Error("Server is unreachable right now. Your dashboard data will appear when the server is back.");
        if (a) setStats(a);
        setQueue(listFrom<Appointment>(q, "appointments"));
      } catch (e) {
        toast.error(errMsg(e));
      } finally { setLoading(false); }
    })();
  }, []);

  const waiting = queue.filter((a) => ["Pending", "Confirmed", "In-Progress"].includes(a.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">
          Welcome, <span className="grad-text">{user?.name}</span>
        </h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Your practice at a glance — patients waiting, earnings and ratings.</p>
      </div>

      {!loading && stats.profilePending && (
        <div className="rounded-3xl bg-amber-50 px-5 py-4 font-bold text-amber-800 ring-1 ring-amber-200">⏳ Your doctor profile is pending admin verification. Dashboard will fill up once approved — no action needed.</div>
      )}
      {loading ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="h-32 animate-pulse rounded-3xl bg-violet-100/70" />)}</div> : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<Wallet className="h-6 w-6" />} label="Total earnings" value={taka(stats.totalRevenue || 0)} sub="Paid consultations" tint="from-emerald-500 to-teal-500" />
            <StatCard icon={<CalendarClock className="h-6 w-6" />} label="Total appointments" value={stats.totalAppointments ?? queue.length} sub="All time bookings" tint="from-blue-600 to-cyan-500" delay={0.06} />
            <StatCard icon={<CalendarCheck2 className="h-6 w-6" />} label="Completed" value={stats.completedAppointments ?? queue.filter((a) => a.status === "Completed").length} sub="Consultations finished" tint="from-violet-600 to-purple-500" delay={0.12} />
            <StatCard icon={<Star className="h-6 w-6" />} label="Average rating" value={stats.averageRating ? Number(stats.averageRating).toFixed(1) : "—"} sub="From patient reviews" tint="from-amber-500 to-orange-500" delay={0.18} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Patients waiting" sub="Pending, confirmed and in-progress consultations"
              action={<Link href="/dashboard/operator/queue" className="flex items-center gap-1.5 text-sm font-extrabold text-violet-700 hover:text-pink-600">Open queue <ArrowRight className="h-4 w-4" /></Link>}>
              {waiting.length === 0 ? (
                <div className="rounded-3xl bg-violet-50 px-5 py-8 text-center">
                  <p className="font-bold text-[#554a7d]">Your queue is clear. Publish new slots to receive bookings.</p>
                  <Link href="/dashboard/operator/schedule" className="grad-btn mt-4 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-white">
                    <CalendarClock className="h-4.5 w-4.5" /> Manage schedule
                  </Link>
                </div>
              ) : (
                <ul className="list-stagger space-y-3">
                  {waiting.slice(0, 5).map((a) => (
                    <li key={a._id} className="flex flex-wrap items-center gap-3 rounded-3xl bg-violet-50 px-4.5 py-4 ring-1 ring-violet-100">
                      <span className="rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-3 text-white"><Stethoscope className="h-5 w-5" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-extrabold text-[#171233]">{a.patientName || "Patient"}</div>
                        <div className="truncate text-sm font-semibold text-[#6b5f96]">{fmtDate(a.date)} · {fmtTime(a.startTime)} · {a.mode}{a.symptoms ? ` · ${a.symptoms}` : ""}</div>
                      </div>
                      <StatusPill status={a.status} />
                      <StatusPill status={a.paymentStatus} />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Practice tools">
              <div className="list-stagger grid gap-2.5">
                {[
                  { href: "/dashboard/operator/schedule", icon: CalendarClock, label: "Create & manage slots" },
                  { href: "/dashboard/operator/queue", icon: Stethoscope, label: "Consult patients & write Rx" },
                  { href: "/dashboard/operator/analytics", icon: BarChart3, label: "Analytics & earnings" },
                ].map((q) => (
                  <Link key={q.href} href={q.href} className="flex items-center gap-3 rounded-2xl bg-violet-50 px-4 py-3.5 text-sm font-extrabold text-[#3b2d6b] ring-1 ring-violet-100 transition hover:bg-violet-600 hover:text-white">
                    <q.icon className="h-5 w-5" /> {q.label}
                  </Link>
                ))}
              </div>
              <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs font-bold leading-relaxed text-amber-700 ring-1 ring-amber-200">
                Tip: slots published 3–7 days ahead with both Online and In-Person options get the most bookings on CareNova.
              </p>
            </Panel>
          </div>

          {queue.length === 0 && (
            <EmptyState icon={<Stethoscope className="h-7 w-7" />} title="No patient bookings yet"
              sub="Once your profile is verified and slots are published, patients can book you from Find Specialists and Nova AI recommendations."
              action={<Link href="/dashboard/operator/schedule" className="grad-btn inline-block rounded-full px-7 py-3.5 text-sm font-extrabold text-white">Publish your first slot</Link>} />
          )}
        </>
      )}
    </div>
  );
}
