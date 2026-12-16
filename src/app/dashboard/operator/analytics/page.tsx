"use client";
import { useEffect, useState } from "react";
import { BarChart3, CalendarCheck2, CalendarClock, Star, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Panel, StatCard } from "@/components/Dash";
import { BarChart, EmptyState, Spinner, StatusPill } from "@/components/ui";
import { api, errMsg, taka } from "@/lib/api";

interface Analytics {
  totalRevenue?: number;
  totalAppointments?: number;
  completedAppointments?: number;
  averageRating?: number;
  monthlyVolume?: { month: string; count: number; revenue: number }[];
  statusBreakdown?: Record<string, number> | { status: string; count: number }[];
}

export default function OperatorAnalytics() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Analytics>("/api/analytics/operator")
      .then(setData)
      .catch((e) => toast.error(errMsg(e, "Could not load your analytics.")))
      .finally(() => setLoading(false));
  }, []);

  const monthly = data?.monthlyVolume || [];
  const breakdown: { status: string; count: number }[] = Array.isArray(data?.statusBreakdown)
    ? data.statusBreakdown
    : Object.entries(data?.statusBreakdown || {}).map(([status, count]) => ({ status, count: Number(count) }));
  const maxBreak = Math.max(...breakdown.map((b) => b.count), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Analytics <span className="grad-text">&amp; Earnings</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">MongoDB aggregation insights — revenue, monthly volume and patient feedback.</p>
      </div>

      {loading ? <Spinner label="Crunching your practice numbers…" /> : !data ? (
        <EmptyState icon={<BarChart3 className="h-7 w-7" />} title="Analytics unavailable"
          sub="The analytics service could not be reached. Please refresh in a moment — your bookings and earnings are safe." />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<Wallet className="h-6 w-6" />} label="Total revenue" value={taka(data.totalRevenue || 0)} sub="From paid consultations" tint="from-emerald-500 to-teal-500" />
            <StatCard icon={<CalendarClock className="h-6 w-6" />} label="Total appointments" value={data.totalAppointments ?? 0} sub="All bookings received" tint="from-blue-600 to-cyan-500" delay={0.06} />
            <StatCard icon={<CalendarCheck2 className="h-6 w-6" />} label="Completed" value={data.completedAppointments ?? 0} sub="Consultations finished" tint="from-violet-600 to-purple-500" delay={0.12} />
            <StatCard icon={<Star className="h-6 w-6" />} label="Average rating" value={data.averageRating ? `${Number(data.averageRating).toFixed(1)} / 5` : "—"} sub="Patient feedback score" tint="from-amber-500 to-orange-500" delay={0.18} />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Monthly appointment volume" sub="Bookings per month">
              {monthly.length === 0 ? (
                <p className="py-10 text-center font-bold text-[#6b5f96]">No monthly data yet — publish slots to start receiving bookings.</p>
              ) : (
                <BarChart data={monthly as unknown as Record<string, unknown>[]} valueKey="count" labelKey="month" />
              )}
            </Panel>
            <Panel title="Monthly revenue" sub="Earnings per month (৳)">
              {monthly.length === 0 ? (
                <p className="py-10 text-center font-bold text-[#6b5f96]">Revenue chart will appear after your first paid consultation.</p>
              ) : (
                <BarChart data={monthly as unknown as Record<string, unknown>[]} valueKey="revenue" labelKey="month" format={(n) => taka(n)} />
              )}
            </Panel>
          </div>

          <Panel title="Appointment status breakdown" sub="Where your bookings stand right now">
            {breakdown.length === 0 ? (
              <p className="py-6 text-center font-bold text-[#6b5f96]">No appointments recorded yet.</p>
            ) : (
              <ul className="list-stagger space-y-4">
                {breakdown.map((b) => (
                  <li key={b.status} className="flex items-center gap-4">
                    <span className="w-32 shrink-0"><StatusPill status={b.status} /></span>
                    <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-violet-50 ring-1 ring-violet-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 transition-all duration-700" style={{ width: `${(b.count / maxBreak) * 100}%` }} />
                    </div>
                    <span className="font-display w-10 shrink-0 text-right text-lg font-extrabold text-[#171233]">{b.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
