"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { PageHero } from "@/components/ui";

const sections: [string, string][] = [
  ["1. The service", "CareNova connects patients with BMDC-verified specialists in Bangladesh for in-person and online consultations. CareNova is a booking and coordination platform; medical care is provided by the independent doctor or clinic you choose."],
  ["2. Accounts", "You must be 18 or older, provide accurate information, and keep your credentials confidential. Doctors and clinics must provide valid BMDC registration and credentials and are listed only after admin verification."],
  ["3. Bookings and payments", "A slot is reserved when your booking is created and confirmed after successful payment through SSLCommerz (bKash, Nagad, Rocket or card). Fees are shown before you pay. Double-booking of the same slot is prevented by the system."],
  ["4. Cancellation", "Pending (unpaid) appointments can be cancelled from your dashboard, releasing the slot. For paid appointments, contact support for rescheduling or refund review according to the clinic's policy."],
  ["5. AI health assistant", "Nova AI provides symptom triage guidance and department recommendations only. It is not a medical diagnosis, prescription or emergency service. In an emergency, call 999 immediately."],
  ["6. Acceptable use", "Do not misuse the platform, impersonate others, submit false medical or payment information, or attempt to disrupt the service. Accounts violating these terms may be suspended."],
  ["7. Liability", "CareNova works to keep listings, slots and fees accurate, but clinical decisions and outcomes rest with the treating doctor. To the extent permitted by law, CareNova is not liable for indirect losses arising from use of the platform."],
  ["8. Contact", "support@carenova.health · Hotline: 09612-345678 (8 AM – 10 PM) · Agrabad, Chattogram, Bangladesh."],
];

export default function TermsPage() {
  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="Terms of Service"
        title={<>Fair rules for <span className="grad-text">everyone</span></>}
        sub="Effective 16 December 2026. The terms that govern using CareNova as a patient, doctor or clinic."
      />
      <section className="relative mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="card-shadow list-stagger space-y-7 rounded-[2rem] bg-white p-6 ring-1 ring-violet-100 sm:p-10">
            {sections.map(([title, body]) => (
              <div key={title}>
                <h2 className="font-display text-lg font-extrabold text-[#171233]">{title}</h2>
                <p className="mt-2 leading-relaxed text-[#554a7d]">{body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
