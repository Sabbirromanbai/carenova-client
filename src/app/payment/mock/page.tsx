"use client";
import BrandLogo from "@/components/BrandLogo";
import { PAYMENT_METHODS, PaymentLogoTile, type PaymentMethodId } from "@/components/PaymentLogos";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Landmark, Lock, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui";
import { api, errMsg, taka } from "@/lib/api";
import type { Payment } from "@/lib/types";

/* ---------- validation helpers (mirrored on the server) ---------- */

/** Normalise +8801XXXXXXXXX / 8801XXXXXXXXX / 01XXXXXXXXX -> 01XXXXXXXXX */
function normalizeMobile(raw: string): string {
  let d = raw.replace(/[\s-]/g, "");
  if (d.startsWith("+880")) d = "0" + d.slice(4);
  else if (d.startsWith("880") && d.length === 13) d = "0" + d.slice(3);
  return d;
}

/** Valid BD mobile: 11 digits, 01 + operator prefix 013–019. */
function mobileError(raw: string, method: string): string | null {
  const d = normalizeMobile(raw);
  if (!d) return `Enter your ${method} account number to continue.`;
  if (!/^\d+$/.test(d)) return "Account number must contain digits only.";
  if (!/^01[3-9]\d{8}$/.test(d))
    return "Enter a valid 11-digit mobile number (01XXXXXXXXX, starting 013–019).";
  return null;
}

function luhnOk(digits: string): boolean {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return digits.length > 0 && sum % 10 === 0;
}

function cardNumberError(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (!d) return "Enter your card number to continue.";
  if (d.length !== 16) return "Card number must be 16 digits.";
  if (!luhnOk(d)) return "This card number looks invalid — please check it.";
  return null;
}

function expiryError(raw: string): string | null {
  const m = raw.match(/^(\d{2})\/(\d{2})$/);
  if (!raw) return "Enter the card expiry (MM/YY).";
  if (!m) return "Expiry must be MM/YY.";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "Expiry month must be 01–12.";
  const now = new Date();
  // Card is valid through the end of its expiry month.
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1))
    return "This card has expired — use a future expiry date.";
  return null;
}

function cvcError(raw: string): string | null {
  if (!raw) return "Enter the 3-digit CVC from the back of the card.";
  if (!/^\d{3}$/.test(raw)) return "CVC must be exactly 3 digits.";
  return null;
}

function nameError(raw: string): string | null {
  if (!raw.trim()) return "Enter the name on the card.";
  if (raw.trim().length < 3) return "Enter the full name on the card.";
  return null;
}

const formatCardNumber = (raw: string) =>
  raw.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

const formatExpiry = (raw: string) => {
  const d = raw.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/* ---------- page ---------- */

function MockCheckout() {
  const params = useSearchParams();
  const router = useRouter();
  const transactionId = params.get("transactionId") || "";
  // Exactly one method is ever selected: a single value, never a set.
  const [method, setMethod] = useState<PaymentMethodId>("bKash");
  const [account, setAccount] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardName, setCardName] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!transactionId) { setLoadError("Missing transaction ID. Please start checkout from your appointment."); return; }
    // API returns { transaction, appointment } — merge into one Payment.
    api<{ transaction?: Payment; payment?: Payment; appointment?: Payment["appointment"] }>(
      `/api/payments/${transactionId}`
    )
      .then((d) =>
        setPayment({ ...(d.transaction || d.payment || (d as Payment)), appointment: d.appointment } as Payment)
      )
      .catch((e) => setLoadError(errMsg(e, "Could not load this payment. Please login and try again from your dashboard.")));
  }, [transactionId]);

  const amount = payment?.amount;
  const alreadyPaid = payment?.status === "Paid";
  const isCard = method === "Card";

  const errors: Record<string, string | null> = isCard
    ? {
        cardNumber: cardNumberError(cardNumber),
        expiry: expiryError(expiry),
        cvc: cvcError(cvc),
        cardName: nameError(cardName),
      }
    : { account: mobileError(account, method) };
  const firstError = Object.values(errors).find(Boolean) ?? null;
  const formValid = !firstError;
  const showError = (field: string) =>
    attempted || touched[field] ? errors[field] : null;

  const selectMethod = (id: PaymentMethodId) => {
    setMethod(id);
    setAttempted(false);
  };

  /** Arrow-key navigation inside the radio group (selects + focuses). */
  const onGroupKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const idx = PAYMENT_METHODS.findIndex((m) => m.id === method);
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = (idx + dir + PAYMENT_METHODS.length) % PAYMENT_METHODS.length;
    selectMethod(PAYMENT_METHODS[next].id);
    optionRefs.current[next]?.focus();
  };

  const pay = async () => {
    if (!transactionId) {
      toast.error("Missing transaction ID. Please start checkout from your appointment.");
      return;
    }
    if (!formValid) {
      // Blocked: no request is sent until the details are valid.
      setAttempted(true);
      toast.error(firstError ?? "Please complete your payment details.");
      return;
    }
    setBusy(true);
    try {
      await api("/api/payments/mock/confirm", {
        method: "POST",
        body: {
          transactionId,
          method,
          ...(isCard
            ? {
                card: {
                  number: cardNumber.replace(/\D/g, ""),
                  expiry,
                  cvc,
                  name: cardName.trim(),
                },
              }
            : { account: normalizeMobile(account) }),
        },
      });
      toast.success(`Payment successful via ${method}!`);
      router.push(`/payment/success?transactionId=${encodeURIComponent(transactionId)}`);
    } catch (e) {
      toast.error(errMsg(e, "Payment could not be completed."));
      setBusy(false);
    }
  };

  const fieldCls = (field: string) =>
    `field w-full rounded-2xl bg-violet-50/80 px-4 py-3.5 text-sm font-semibold outline-none ring-1 placeholder:text-[#9a8cc4] focus:bg-white focus:ring-2 ${
      showError(field)
        ? "ring-rose-400 focus:ring-rose-500"
        : "ring-violet-200 focus:ring-violet-500"
    }`;

  const fieldError = (field: string) =>
    showError(field) ? (
      <p role="alert" className="mt-1.5 text-xs font-bold text-rose-600">
        {showError(field)}
      </p>
    ) : null;

  const touch = (field: string) => () =>
    setTouched((t) => ({ ...t, [field]: true }));

  return (
    <main className="relative min-h-screen overflow-hidden pb-20 pt-14">
      <div className="blob absolute -left-32 top-10 h-96 w-96 rounded-full bg-violet-400/45" />
      <div className="blob absolute -right-24 top-64 h-80 w-80 rounded-full bg-pink-400/40" style={{ animationDelay: "-6s" }} />
      <div className="relative mx-auto max-w-lg px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <div className="text-center">
            <div className="flex justify-center"><BrandLogo size="lg" /></div>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
              <Landmark className="h-3.5 w-3.5" /> Demo Checkout · Test Mode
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
              <p id="payment-method-label" className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">
                Choose payment method
              </p>
              {loadError && (
            <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 ring-1 ring-rose-200">{loadError}</p>
          )}
          {alreadyPaid && (
            <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">This payment is already completed.</p>
          )}
          <div
                role="radiogroup"
                aria-labelledby="payment-method-label"
                onKeyDown={onGroupKeyDown}
                className="list-stagger mt-3 grid grid-cols-2 gap-3"
              >
                {PAYMENT_METHODS.map((m, i) => {
                  const selected = method === m.id;
                  return (
                    <button
                      key={m.id}
                      ref={(el) => {
                        optionRefs.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`Pay with ${m.id} — ${m.note}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => selectMethod(m.id)}
                      className={`group relative flex flex-col items-stretch gap-2.5 rounded-3xl p-3.5 text-left ring-2 transition duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-violet-400 ${
                        selected
                          ? "bg-violet-50 shadow-[0_16px_32px_-16px_rgba(109,40,217,.6)] ring-violet-600"
                          : "bg-white ring-violet-100 hover:ring-violet-300"
                      }`}
                    >
                      {selected && (
                        <span
                          aria-hidden
                          className="absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md ring-2 ring-white"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                        </span>
                      )}
                      <PaymentLogoTile methodId={m.id} dimmed={!selected} className="h-14 w-full" imgClassName="h-9" />
                      <span className="px-0.5">
                        <span className="font-display block font-extrabold text-[#171233]">{m.id}</span>
                        <span className="block text-xs font-semibold text-[#6b5f96]">{m.note}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {!isCard ? (
                <>
                  <label htmlFor="pay-account" className="mb-1.5 mt-6 block text-[13px] font-extrabold text-[#3b2d6b]">
                    {method} account number
                  </label>
                  <input
                    id="pay-account"
                    value={account}
                    onChange={(e) => setAccount(e.target.value.replace(/[^\d+\s-]/g, "").slice(0, 17))}
                    onBlur={touch("account")}
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="01XXXXXXXXX"
                    aria-invalid={Boolean(showError("account"))}
                    className={fieldCls("account")}
                  />
                  {fieldError("account")}
                  <p className="mt-2 text-xs font-semibold text-[#6b5f96]">
                    Sandbox checkout — no real money moves. Enter any valid 11-digit test number.
                  </p>
                </>
              ) : (
                <div className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="pay-card-number" className="mb-1.5 block text-[13px] font-extrabold text-[#3b2d6b]">
                      Card number
                    </label>
                    <input
                      id="pay-card-number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      onBlur={touch("cardNumber")}
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="4242 4242 4242 4242"
                      aria-invalid={Boolean(showError("cardNumber"))}
                      className={fieldCls("cardNumber")}
                    />
                    {fieldError("cardNumber")}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pay-card-expiry" className="mb-1.5 block text-[13px] font-extrabold text-[#3b2d6b]">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="pay-card-expiry"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        onBlur={touch("expiry")}
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="12/28"
                        aria-invalid={Boolean(showError("expiry"))}
                        className={fieldCls("expiry")}
                      />
                      {fieldError("expiry")}
                    </div>
                    <div>
                      <label htmlFor="pay-card-cvc" className="mb-1.5 block text-[13px] font-extrabold text-[#3b2d6b]">
                        CVC
                      </label>
                      <input
                        id="pay-card-cvc"
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 3))}
                        onBlur={touch("cvc")}
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        aria-invalid={Boolean(showError("cvc"))}
                        className={fieldCls("cvc")}
                      />
                      {fieldError("cvc")}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pay-card-name" className="mb-1.5 block text-[13px] font-extrabold text-[#3b2d6b]">
                      Name on card
                    </label>
                    <input
                      id="pay-card-name"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.slice(0, 60))}
                      onBlur={touch("cardName")}
                      autoComplete="cc-name"
                      placeholder="Your full name"
                      aria-invalid={Boolean(showError("cardName"))}
                      className={fieldCls("cardName")}
                    />
                    {fieldError("cardName")}
                  </div>
                  <p className="text-xs font-semibold text-[#6b5f96]">
                    Sandbox checkout — no real money moves. Test card 4242 4242 4242 4242 works.
                  </p>
                </div>
              )}

              <button
                onClick={pay}
                disabled={busy}
                aria-disabled={!formValid || busy}
                className={`grad-btn mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-extrabold text-white transition ${
                  formValid ? "" : "cursor-not-allowed opacity-50 saturate-50"
                } disabled:opacity-60`}
              >
                {busy ? <span className="btn-spinner" aria-hidden /> : <Lock className="h-5 w-5" />}{" "}
                {busy ? "Processing payment…" : `Pay ${amount ? taka(amount) : ""} with ${method}`}
              </button>
              {!formValid && (
                <p className="mt-2 text-center text-xs font-bold text-[#6b5f96]">
                  {isCard
                    ? "Fill in valid card details to enable payment."
                    : `Enter a valid ${method} number to enable payment.`}
                </p>
              )}
              <button onClick={async () => {
                  try { await api("/api/payments/mock/cancel", { method: "POST", body: { transactionId } }); } catch {}
                  router.push(`/payment/cancel?transactionId=${encodeURIComponent(transactionId)}`);
                }}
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
