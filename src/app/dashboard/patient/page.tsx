"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, CalendarClock, Heart, ReceiptText, Search, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Panel, StatCard, listFrom } from "@/components/Dash";
import { EmptyState, Spinner, StatusPill } from "@/components/ui";
import { api, errMsg, fmtDate, taka, fmtTime} from "@/lib/api";
import type { Appointment, Doctor, Payment } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

export default function PatientOverview() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [saved, setSaved] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, p, w] = await Promise.all([
          api("/api/appointments/mine").catch(() => null),
          api("/api/payments/mine").catch(() => null),
          api("/api/wishlist").catch(() => null),
        ]);
        if (!a && !p && !w) throw new Error("Server is unreachable right now. Your dashboard data will appear when the server is back.");
        setAppointments(listFrom<Appointment>(a, "appointments"));
        setPayments(listFrom<Payment>(p, "payments"));
        setSaved(listFrom<Doctor>(w, "doctors"));
      } catch (e) {
        toast.error(errMsg(e));
      } finally { setLoading(false); }
    })();
  }, []);

  const upcoming = appointments.filter((a) => ["Pending", "Confirmed", "In-Progress"].includes(a.status));
  const completed = appointments.filter((a) => a.status === "Completed");
  const spent = payments.filter((p) => (p.status || p.paymentStatus) === "Paid").reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">
          Assalamu Alaikum, <span className="grad-text">{user?.name?.split(" ")[0]}</span>
        </h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Your appointments, payments and saved specialists — all in one place.</p>
      </div>

      {loading ? <Spinner label="Loading your health dashboard…" /> : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<CalendarClock className="h-6 w-6" />} label="Upcoming appointments" value={upcoming.length} sub="Pending & confirmed visits" tint="from-blue-600 to-cyan-500" />
            <StatCard icon={<CalendarCheck2 className="h-6 w-6" />} label="Completed consultations" value={completed.length} sub="With digital prescriptions" tint="from-violet-600 to-purple-500" delay={0.06} />
            <StatCard icon={<Wallet className="h-6 w-6" />} label="Total paid" value={taka(spent)} sub="Via Stripe checkout" tint="from-fuchsia-500 to-pink-500" delay={0.12} />
            <StatCard icon={<Heart className="h-6 w-6" />} label="Saved specialists" value={saved.length} sub="Your trusted doctors" tint="from-rose-500 to-pink-500" delay={0.18} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Upcoming appointments" sub="Your next visits with CareNova specialists"
              action={<Link href="/dashboard/patient/my-appointments" className="flex items-center gap-1.5 text-sm font-extrabold text-violet-700 hover:text-pink-600">View all <ArrowRight className="h-4 w-4" /></Link>}>
              {upcoming.length === 0 ? (
                <div className="rounded-3xl bg-violet-50 px-5 py-8 text-center">
                  <p className="font-bold text-[#554a7d]">No upcoming appointments yet.</p>
                  <Link href="/find-specialists" className="grad-btn mt-4 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-white">
                    <Search className="h-4.5 w-4.5" /> Find a specialist
                  </Link>
                </div>
              ) : (
                <ul className="list-stagger space-y-3">
                  {upcoming.slice(0, 4).map((a) => (
                    <li key={a._id} className="rounded-3xl bg-violet-50 px-4 py-4 ring-1 ring-violet-100 sm:px-5">
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-3 text-white"><CalendarClock className="h-5 w-5" /></span>
                        <div className="min-w-0 flex-1">
                          <div className="break-words font-extrabold leading-snug text-[#171233]">{a.doctorName || "Specialist"}</div>
                          <div className="text-sm font-bold text-[#6b5f96]">{a.department}</div>
                          <div className="mt-1 text-sm font-semibold text-[#6b5f96]">{fmtDate(a.date)} · {fmtTime(a.startTime)} · {a.mode}</div>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 pl-[60px]">
                        <StatusPill status={a.status} />
                        <StatusPill status={a.paymentStatus} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <div className="space-y-5">
              <div className="card-shadow relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#2a1065] via-violet-800 to-pink-700 p-6 text-white">
                <div className="blob absolute -right-10 -top-10 h-40 w-40 rounded-full bg-pink-400/50" />
                <div className="relative">
                  <span className="inline-flex rounded-2xl bg-white/15 p-3 ring-1 ring-white/25"><Sparkles className="h-6 w-6" /></span>
                  <h3 className="font-display mt-4 text-xl font-extrabold">Feeling unwell?</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-violet-100">Describe your symptoms to Nova AI and get guided to the right specialist in seconds.</p>
                  <Link href="/ai-assistant" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-violet-800 shadow-xl transition hover:-translate-y-0.5">
                    Ask Nova AI <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              <Panel title="Quick actions">
                <div className="list-stagger grid gap-2.5">
                  {[
                    { href: "/find-specialists", icon: Search, label: "Book a new appointment" },
                    { href: "/dashboard/patient/payment-history", icon: ReceiptText, label: "Download payment receipts" },
                    { href: "/dashboard/patient/saved-specialists", icon: Heart, label: "Saved specialists" },
                  ].map((q) => (
                    <Link key={q.href} href={q.href} className="flex items-center gap-3 rounded-2xl bg-violet-50 px-4 py-3.5 text-sm font-extrabold text-[#3b2d6b] ring-1 ring-violet-100 transition hover:bg-violet-600 hover:text-white">
                      <q.icon className="h-5 w-5" /> {q.label}
                    </Link>
                  ))}
                </div>
              </Panel>
            </div>
          </div>

          {appointments.length === 0 && (
            <EmptyState icon={<CalendarCheck2 className="h-7 w-7" />} title="Your care journey starts here"
              sub="Book your first consultation with a verified specialist — online or in-person, paid securely by card via Stripe."
              action={<Link href="/find-specialists" className="grad-btn inline-block rounded-full px-7 py-3.5 text-sm font-extrabold text-white">Browse specialists</Link>} />
          )}
        </>
      )}
    </div>
  );
}
