"use client";
import BrandLogo from "@/components/BrandLogo";
import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CreditCard, Landmark, Lock, ShieldCheck, Smartphone, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui";
import { api, errMsg, taka } from "@/lib/api";
import type { Payment } from "@/lib/types";

const methods = [
  { id: "bKash", icon: Smartphone, tint: "from-pink-500 to-rose-500", note: "Mobile banking" },
  { id: "Nagad", icon: Wallet, tint: "from-orange-500 to-amber-500", note: "Mobile banking" },
  { id: "Rocket", icon: Smartphone, tint: "from-violet-600 to-purple-500", note: "DBBL Rocket" },
  { id: "Card", icon: CreditCard, tint: "from-blue-600 to-cyan-500", note: "Visa / Mastercard" },
];

function MockCheckout() {
  const params = useSearchParams();
  const router = useRouter();
  const transactionId = params.get("transactionId") || "";
  const [method, setMethod] = useState("bKash");
  const [account, setAccount] = useState("");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!transactionId) return;
    api<Payment | { payment: Payment }>(`/api/payments/${transactionId}`)
      .then((d) => setPayment(("payment" in d ? d.payment : d) as Payment))
      .catch(() => {});
  }, [transactionId]);

  const amount = payment?.amount;

  const pay = async () => {
    if (!transactionId) { toast.error("Missing transaction ID. Please start checkout from your appointment."); return; }
    setBusy(true);
    try {
      await api("/api/payments/mock/confirm", { method: "POST", body: { transactionId, method } });
      toast.success(`Payment successful via ${method}!`);
      router.push(`/payment/success?transactionId=${encodeURIComponent(transactionId)}`);
    } catch (e) {
      toast.error(errMsg(e, "Payment could not be completed."));
      setBusy(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden pb-20 pt-14">
      <div className="blob absolute -left-32 top-10 h-96 w-96 rounded-full bg-violet-400/45" />
      <div className="blob absolute -right-24 top-64 h-80 w-80 rounded-full bg-pink-400/40" style={{ animationDelay: "-6s" }} />
      <div className="relative mx-auto max-w-lg px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <div className="text-center">
            <div className="flex justify-center"><BrandLogo size="lg" /></div>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
              <Landmark className="h-3.5 w-3.5" /> SSLCommerz Sandbox · Test Mode
            </span>
          </div>

          <div className="card-shadow mt-7 overflow-hidden rounded-[2.25rem] bg-white ring-1 ring-violet-100">
            <div className="grad-anim px-7 py-6 text-white">
              <p className="text-sm font-bold text-violet-200">Paying to CareNova</p>
              <div className="mt-1 flex items-end justify-between gap-3">
                <span className="font-display text-4xl font-extrabold">{amount ? taka(amount) : "Consultation fee"}</span>
                <span className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-extrabold"><Lock className="h-3.5 w-3.5" /> 256-bit SSL</span>
              </div>
              <p className="mt-2 truncate text-xs font-semibold text-violet-200">Transaction ID: {transactionId || "—"}</p>
            </div>

            <div className="px-7 py-6">
              <p className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">Choose payment method</p>
              <div className="list-stagger mt-3 grid grid-cols-2 gap-3">
                {methods.map((m) => (
                  <button key={m.id} onClick={() => setMethod(m.id)}
                    className={`group flex items-center gap-3 rounded-3xl p-4 text-left ring-2 transition duration-300 hover:-translate-y-0.5 ${method === m.id ? "scale-[1.02] bg-violet-50 shadow-[0_16px_32px_-16px_rgba(109,40,217,.6)] ring-violet-600" : "bg-white ring-violet-100 hover:ring-violet-300"}`}>
                    <span className={`icon-pop rounded-2xl bg-gradient-to-br ${m.tint} p-2.5 text-white shadow-md`}><m.icon className="h-5 w-5" /></span>
                    <span>
                      <span className="font-display block font-extrabold text-[#171233]">{m.id}</span>
                      <span className="block text-xs font-semibold text-[#6b5f96]">{m.note}</span>
                    </span>
                  </button>
                ))}
              </div>

              <label className="mb-1.5 mt-6 block text-[13px] font-extrabold text-[#3b2d6b]">
                {method === "Card" ? "Card number (test)" : `${method} account number (test)`}
              </label>
              <input value={account} onChange={(e) => setAccount(e.target.value)}
                placeholder={method === "Card" ? "4242 4242 4242 4242" : "01XXXXXXXXX"}
                className="field w-full rounded-2xl bg-violet-50/80 px-4 py-3.5 text-sm font-semibold outline-none ring-1 ring-violet-200 placeholder:text-[#9a8cc4] focus:bg-white focus:ring-2 focus:ring-violet-500" />
              <p className="mt-2 text-xs font-semibold text-[#6b5f96]">Sandbox checkout — no real money moves. Any test number works.</p>

              <button onClick={pay} disabled={busy} className="grad-btn mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
                {busy ? <span className="btn-spinner" aria-hidden /> : <Lock className="h-5 w-5" />} {busy ? "Processing payment…" : `Pay ${amount ? taka(amount) : ""} with ${method}`}
              </button>
              <button onClick={() => router.push(`/payment/cancel?transactionId=${encodeURIComponent(transactionId)}`)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-violet-50 py-3.5 text-sm font-extrabold text-violet-800 ring-1 ring-violet-200 transition hover:bg-rose-50 hover:text-rose-600">
                <XCircle className="h-4.5 w-4.5" /> Cancel and return to CareNova
              </button>
              <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs font-bold text-[#6b5f96]">
                <ShieldCheck className="float-slow h-4 w-4 text-emerald-500" /> Powered by SSLCommerz · PCI-DSS compliant gateway
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="pt-36"><Spinner label="Opening secure checkout…" /></div>}>
      <MockCheckout />
    </Suspense>
  );
}
