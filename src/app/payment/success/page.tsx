"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CalendarClock, Download, LayoutDashboard, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Spinner, StatusPill } from "@/components/ui";
import { api, fmtDate, fmtTime, taka } from "@/lib/api";
import { downloadReceipt } from "@/lib/receipt";
import type { Payment } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/types";

const CONFETTI = Array.from({ length: 38 }, (_, i) => ({
  left: (i * 53) % 100,
  delay: ((i * 37) % 90) / 100,
  dur: 2.3 + ((i * 29) % 10) / 6,
  drift: ((i * 61) % 160) - 80,
  spin: 360 + ((i * 47) % 540),
  size: 6 + (i % 4) * 2.5,
  round: i % 3 === 0,
  color: ["#6d28d9", "#ec4899", "#2563eb", "#06b6d4", "#f59e0b", "#10b981"][i % 6],
}));

function Success() {
  const params = useSearchParams();
  const { user } = useAuth();
  const transactionId = params.get("transactionId") || params.get("tran_id") || "";
  const [payment, setPayment] = useState<Payment | null>(null);
  const [state, setState] = useState<"loading" | "paid" | "unverified">("loading");

  useEffect(() => {
    if (!transactionId) { setState("unverified"); return; }
    const sessionId = params.get("session_id");
    const verify = sessionId
      ? api(`/api/payments/stripe/verify?session_id=${encodeURIComponent(sessionId)}&transactionId=${encodeURIComponent(transactionId)}`).catch(() => null)
      : Promise.resolve(null);
    verify.then(() =>
    // API returns { transaction, appointment } — merge into one Payment.
    api<{ transaction?: Payment; payment?: Payment; appointment?: Payment["appointment"] }>(
      `/api/payments/${transactionId}`
    )
      .then((d) => {
        const merged = { ...(d.transaction || d.payment || (d as Payment)), appointment: d.appointment } as Payment;
        setPayment(merged);
        setState(merged.status === "Paid" ? "paid" : "unverified");
      })
      .catch(() => setState("unverified")));
  }, [transactionId]);

  const a = payment?.appointment;
  if (state === "loading") {
    return (
      <main>
        <Navbar />
        <div className="pt-36"><Spinner label="Verifying your payment…" /></div>
        <Footer />
      </main>
    );
  }
  if (state !== "paid") {
    return (
      <main>
        <Navbar />
        <section className="relative overflow-hidden pb-24 pt-36">
          <div className="relative mx-auto max-w-2xl px-4 sm:px-6">
            <div className="card-shadow rounded-[2.5rem] bg-white p-10 text-center ring-1 ring-violet-100">
              <h1 className="font-display text-3xl font-extrabold text-[#171233]">Payment not verified yet</h1>
              <p className="mx-auto mt-3 max-w-md font-medium text-[#554a7d]">
                We could not confirm a completed payment for this transaction
                {payment?.status ? ` (current status: ${payment.status})` : ""}. If you just paid,
                give it a moment and check Payment History — your appointment is only
                confirmed once the payment shows as Paid there.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/dashboard/patient/payment-history" className="grad-btn rounded-full px-6 py-3.5 text-sm font-extrabold text-white">Check Payment History</Link>
                <Link href="/find-specialists" className="rounded-full bg-violet-50 px-6 py-3.5 text-sm font-extrabold text-violet-800 ring-1 ring-violet-200">Find Specialists</Link>
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }
  const receipt = () => {
    downloadReceipt({ appointment: a, payment, transactionId, patientName: user?.name });
    toast.success("Your PDF receipt is downloading.");
  };

  return (
    <main>
      <Navbar />
      <section className="relative overflow-hidden pb-24 pt-36">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-full overflow-hidden">
          {CONFETTI.map((c, i) => (
            <span key={i} className="confetti-piece"
              style={{
                left: `${c.left}%`, width: c.size, height: c.round ? c.size : c.size * 0.45,
                background: c.color, borderRadius: c.round ? "50%" : 2,
                ["--delay" as string]: `${c.delay}s`, ["--dur" as string]: `${c.dur}s`,
                ["--drift" as string]: `${c.drift}px`, ["--spin" as string]: `${c.spin}deg`,
              }} />
          ))}
        </div>
        <div className="blob absolute -left-32 top-16 h-96 w-96 rounded-full bg-emerald-300/40" />
        <div className="blob absolute -right-24 top-48 h-80 w-80 rounded-full bg-violet-400/40" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto max-w-2xl px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="card-shadow overflow-hidden rounded-[2.5rem] bg-white text-center ring-1 ring-violet-100">
            <div className="grad-anim-emerald px-7 py-12 text-white">
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.2 }}
                className="mx-auto inline-flex rounded-full bg-white/20 p-4 ring-1 ring-white/40">
                <svg viewBox="0 0 100 100" className="h-16 w-16" fill="none" aria-hidden>
                  <circle cx="50" cy="50" r="48" stroke="rgba(255,255,255,.45)" strokeWidth="4" />
                  <circle className="check-circle" cx="50" cy="50" r="48" stroke="#fff" strokeWidth="5" strokeLinecap="round" transform="rotate(-90 50 50)" />
                  <path className="check-mark" d="M32 51 L45 64 L70 38" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.span>
              <h1 className="font-display mt-5 text-4xl font-extrabold">Appointment Confirmed!</h1>
              <p className="mx-auto mt-2 max-w-md font-medium text-emerald-50">
                Your payment was successful and your slot is locked in. A confirmation has been saved to your dashboard.
              </p>
            </div>
            <div className="px-7 py-8 sm:px-10">
              <div className="list-stagger space-y-3 text-left">
                {[
                  { label: "Transaction ID", value: transactionId || payment?.transactionId || "—" },
                  ...(a?.bookingRef ? [{ label: "Booking reference", value: a.bookingRef }] : []),
                  ...(a?.doctorName ? [{ label: "Doctor", value: `${a.doctorName}${a.department ? ` · ${a.department}` : ""}` }] : []),
                  ...(a?.date ? [{ label: "Appointment", value: `${fmtDate(a.date)} · ${fmtTime(a.startTime)} (${a.mode})` }] : []),
                  ...(payment?.amount ? [{ label: "Amount paid", value: taka(payment.amount) }] : []),
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between gap-4 rounded-2xl bg-violet-50 px-4.5 py-3.5">
                    <span className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">{r.label}</span>
                    <span className="truncate text-right font-extrabold text-[#171233]">{r.value}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-violet-50 px-4.5 py-3.5">
                  <span className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">Payment status</span>
                  <StatusPill status={payment?.status || "Paid"} />
                </div>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <button onClick={receipt} className="flex items-center justify-center gap-2 rounded-full bg-[#1e1040] py-4 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-violet-800">
                  <Download className="h-5 w-5" /> Download PDF Receipt
                </button>
                <Link href={user ? dashboardPath[user.role] : "/dashboard/patient"} className="grad-btn flex items-center justify-center gap-2 rounded-full py-4 text-sm font-extrabold text-white">
                  <LayoutDashboard className="h-5 w-5" /> Go to Dashboard
                </Link>
              </div>
              <p className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#554a7d]">
                <CalendarClock className="h-4.5 w-4.5 text-violet-600" />
                Please join online consultations from your dashboard at the scheduled time.
              </p>
              <p className="mt-2 flex items-center justify-center gap-2 text-xs font-semibold text-[#6b5f96]">
                <ReceiptText className="h-4 w-4" /> Receipts are also available anytime in Payment History.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="pt-36"><Spinner label="Confirming your payment…" /></div>}>
      <Success />
    </Suspense>
  );
}
