"use client";

/**
 * Real payment-brand logos (Wikimedia Commons / Wikipedia files, kept in
 * public/payment/). Each logo sits on a white rounded tile so the brand
 * colours stay readable in light and dark mode.
 * Sources:
 *  - bKash:      File:BKash Logo (bangla).svg      (commons.wikimedia.org)
 *  - Nagad:      File:নগদের লোগো.svg               (bn.wikipedia.org)
 *  - Rocket:     File:Rocket mobile banking logo.svg (commons.wikimedia.org)
 *  - Visa:       File:Visa Inc. logo (2021–present).svg (commons.wikimedia.org)
 *  - Mastercard: File:Mastercard 2019 logo.svg     (commons.wikimedia.org)
 */
export const PAYMENT_METHODS = [
  { id: "bKash", note: "Mobile banking", logos: [{ src: "/payment/bkash.svg", alt: "bKash logo" }] },
  { id: "Nagad", note: "Mobile banking", logos: [{ src: "/payment/nagad.svg", alt: "Nagad logo" }] },
  { id: "Rocket", note: "DBBL Rocket", logos: [{ src: "/payment/rocket.svg", alt: "Rocket (Dutch-Bangla Bank) logo" }] },
  {
    id: "Card",
    note: "Visa / Mastercard",
    logos: [
      { src: "/payment/visa.svg", alt: "Visa logo" },
      { src: "/payment/mastercard.svg", alt: "Mastercard logo" },
    ],
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

/** White tile holding one method's logo(s) at a consistent height. */
export function PaymentLogoTile({
  methodId,
  className = "",
  imgClassName = "h-9",
  dimmed = false,
}: {
  methodId: PaymentMethodId;
  className?: string;
  imgClassName?: string;
  dimmed?: boolean;
}) {
  const method = PAYMENT_METHODS.find((m) => m.id === methodId) ?? PAYMENT_METHODS[0];
  return (
    <span
      // Inline white: globals.css repaints .bg-white dark in dark mode, and
      // these brand logos must stay on white to remain readable.
      style={{ backgroundColor: "#ffffff" }}
      className={`flex items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-3 py-2 ring-1 ring-violet-100 ${className}`}
    >
      {method.logos.map((logo) => (
        // eslint-disable-next-line @next/next/no-img-element -- local SVG brand assets, fixed height
        <img
          key={logo.src}
          src={logo.src}
          alt={logo.alt}
          loading="lazy"
          draggable={false}
          className={`${method.logos.length > 1 ? "h-7 max-w-[46%]" : `${imgClassName} max-w-full`} w-auto select-none object-contain transition duration-300 ${dimmed ? "opacity-75 saturate-[.85]" : "opacity-100"}`}
        />
      ))}
    </span>
  );
}

/** "We accept" strip for the footer / trust areas. */
export function PaymentLogoStrip({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Accepted payment methods: bKash, Nagad, Rocket, Visa and Mastercard">
      {PAYMENT_METHODS.map((m) => (
        <PaymentLogoTile key={m.id} methodId={m.id} imgClassName="h-6" className="rounded-xl px-2.5 py-1.5" />
      ))}
    </div>
  );
}
