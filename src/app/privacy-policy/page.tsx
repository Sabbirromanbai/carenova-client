"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { PageHero } from "@/components/ui";

const sections: [string, string][] = [
  ["1. Who we are", "CareNova (\"we\", \"our\") is a telehealth and specialist booking platform for Bangladesh, reachable at carenova-client.vercel.app and support@carenova.health. This policy explains what personal data we collect, why, and the choices you have."],
  ["2. Data we collect", "Account data (name, email, profile photo, phone, role); booking data (chosen specialist, slot, symptoms and medical history you choose to share, prescriptions issued to you); payment records (transaction ID, booking reference, amount, status — card and mobile-banking details are handled by SSLCommerz and never stored on our servers); and technical data (device/browser type, log data) needed to run and secure the service. If you sign in with Google, we receive your Google account name, email address and profile photo from Google with your consent."],
  ["3. How we use your data", "To create and secure your account; to book, confirm, reschedule and remind you about appointments; to share the information your chosen doctor needs for your consultation; to process payments and issue receipts; to provide AI symptom triage guidance (which is informational only and not a medical diagnosis); and to improve reliability and safety of the platform."],
  ["4. Who can see your data", "Your appointment and health information is visible to you, the doctor/clinic you booked, and CareNova administrators for verification, support and transaction audit. We do not sell personal data. We share data with service providers only as needed to operate CareNova (hosting, database, payment gateway, and Google for sign-in)."],
  ["5. Data retention", "Account and appointment records are kept while your account is active and as required for medical, tax and legal record-keeping. You may request deletion of your account and personal data by emailing support@carenova.health; some transaction records may be retained where the law requires."],
  ["6. Security", "Passwords are hashed, access is role-based with signed tokens, and traffic is encrypted in transit (HTTPS). No system is perfectly secure; please use a strong, unique password and tell us immediately about suspicious activity."],
  ["7. Your rights", "You may access, correct or export your profile data from your account settings, and you may request correction or deletion of other personal data via support@carenova.health. You can revoke CareNova's access to your Google account at any time from your Google Account permissions page."],
  ["8. Children", "CareNova accounts are for users aged 18 or older. A parent or guardian may book pediatric appointments on behalf of a child using the guardian's own account."],
  ["9. Changes to this policy", "We may update this policy as the service evolves. Material changes will be announced on this page with a new effective date."],
  ["10. Contact", "Questions about privacy: support@carenova.health, CareNova, Agrabad, Chattogram, Bangladesh. Hotline: 09612-345678 (8 AM – 10 PM). In a medical emergency, call 999 immediately."],
];

export default function PrivacyPolicyPage() {
  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="Privacy Policy"
        title={<>Your health data, <span className="grad-text">protected</span></>}
        sub="Effective 16 December 2026. How CareNova collects, uses and safeguards your personal and health information."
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
