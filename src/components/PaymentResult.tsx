"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarClock, LifeBuoy, RotateCcw, XCircle } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function PaymentResult({ kind }: { kind: "fail" | "cancel" }) {
  const fail = kind === "fail";
  return (
    <main>
      <Navbar />
      <section className="relative overflow-hidden pb-24 pt-36">
        <div className="blob absolute -left-32 top-16 h-96 w-96 rounded-full bg-rose-300/40" />
        <div className="blob absolute -right-24 top-48 h-80 w-80 rounded-full bg-violet-400/40" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto max-w-2xl px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="card-shadow overflow-hidden rounded-[2.5rem] bg-white text-center ring-1 ring-violet-100">
            <div className={`px-7 py-12 text-white ${fail ? "bg-gradient-to-br from-rose-500 via-pink-600 to-violet-700" : "bg-gradient-to-br from-violet-700 via-purple-600 to-pink-500"}`}>
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.25 }}
                className="mx-auto inline-flex rounded-full bg-white/20 p-5 ring-1 ring-white/40">
                <XCircle className="h-14 w-14" />
              </motion.span>
              <h1 className="font-display mt-5 text-4xl font-extrabold">{fail ? "Payment Failed" : "Payment Cancelled"}</h1>
              <p className="mx-auto mt-2 max-w-md font-medium text-violet-100">
                {fail
                  ? "Your payment could not be completed and no money was charged. Your appointment is saved as Unpaid — you can retry payment anytime from your dashboard."
                  : "You cancelled the checkout. No money was charged. Your appointment is saved as Unpaid, so you can complete payment later from your dashboard."}
              </p>
            </div>
            <div className="px-7 py-8 sm:px-10">
              <div className="grid gap-3 sm:grid-cols-2">
                <Link href="/dashboard/patient/my-appointments" className="grad-btn flex items-center justify-center gap-2 rounded-full py-4 text-sm font-extrabold text-white">
                  <RotateCcw className="h-5 w-5" /> Retry from My Appointments
                </Link>
                <Link href="/find-specialists" className="flex items-center justify-center gap-2 rounded-full bg-[#1e1040] py-4 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-violet-800">
                  <CalendarClock className="h-5 w-5" /> Find Another Slot
                </Link>
              </div>
              <p className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#554a7d]">
                <LifeBuoy className="h-4.5 w-4.5 text-violet-600" />
                Need help? Call our hotline 09612-345678 (8 AM – 10 PM) or visit the Contact page.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
