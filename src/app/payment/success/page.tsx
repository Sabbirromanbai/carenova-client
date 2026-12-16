"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CalendarClock, CheckCircle2, Download, LayoutDashboard, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Spinner, StatusPill } from "@/components/ui";
import { api, fmtDate, taka } from "@/lib/api";
import { downloadReceipt } from "@/lib/receipt";
import type { Payment } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/types";

function Success() {
  const params = useSearchParams();
  const { user } = useAuth();
  const transactionId = params.get("transactionId") || params.get("tran_id") || "";
  const [payment, setPayment] = useState<Payment | null>(null);

  useEffect(() => {
    if (!transactionId) return;
    api<Payment | { payment: Payment }>(`/api/payments/${transactionId}`)
      .then((d) => setPayment(("payment" in d ? d.payment : d) as Payment))
      .catch(() => {});
  }, [transactionId]);

  const a = payment?.appointment;
  const receipt = () => {
    downloadReceipt({ appointment: a, payment, transactionId, patientName: user?.name });
    toast.success("Your PDF receipt is downloading.");
  };

  return (
    <main>
      <Navbar />
      <section className="relative overflow-hidden pb-24 pt-36">
        <div className="blob absolute -left-32 top-16 h-96 w-96 rounded-full bg-emerald-300/40" />
        <div className="blob absolute -right-24 top-48 h-80 w-80 rounded-full bg-violet-400/40" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto max-w-2xl px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="card-shadow overflow-hidden rounded-[2.5rem] bg-white text-center ring-1 ring-violet-100">
            <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-violet-600 px-7 py-12 text-white">
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.25 }}
                className="mx-auto inline-flex rounded-full bg-white/20 p-5 ring-1 ring-white/40">
                <CheckCircle2 className="h-14 w-14" />
              </motion.span>
              <h1 className="font-display mt-5 text-4xl font-extrabold">Appointment Confirmed!</h1>
              <p className="mx-auto mt-2 max-w-md font-medium text-emerald-50">
                Your payment was successful and your slot is locked in. A confirmation has been saved to your dashboard.
              </p>
            </div>
            <div className="px-7 py-8 sm:px-10">
              <div className="space-y-3 text-left">
                {[
                  { label: "Transaction ID", value: transactionId || payment?.transactionId || "—" },
                  ...(a?.bookingRef ? [{ label: "Booking reference", value: a.bookingRef }] : []),
                  ...(a?.doctorName ? [{ label: "Doctor", value: `${a.doctorName}${a.department ? ` · ${a.department}` : ""}` }] : []),
                  ...(a?.date ? [{ label: "Appointment", value: `${fmtDate(a.date)} · ${a.startTime} (${a.mode})` }] : []),
                  ...(payment?.amount ? [{ label: "Amount paid", value: taka(payment.amount) }] : []),
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between gap-4 rounded-2xl bg-violet-50 px-4.5 py-3.5">
                    <span className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">{r.label}</span>
                    <span className="truncate text-right font-extrabold text-[#171233]">{r.value}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-violet-50 px-4.5 py-3.5">
                  <span className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">Payment status</span>
                  <StatusPill status="Paid" />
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
