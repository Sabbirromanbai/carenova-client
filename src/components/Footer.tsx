"use client";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import Reveal from "./Reveal";
import BrandLogo from "./BrandLogo";
import { PaymentLogoStrip } from "./PaymentLogos";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-label="X">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden grad-anim rounded-[2.75rem] px-7 py-14 text-center text-white shadow-[0_45px_90px_-35px_rgba(109,40,217,.8)] sm:px-12">
            <div className="blob absolute -left-16 -top-16 h-64 w-64 rounded-full bg-cyan-300/40" />
            <div className="blob absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-pink-300/40" style={{ animationDelay: "-7s" }} />
            <div className="relative">
              <h2 className="font-display mx-auto max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">Your health deserves a specialist, not a queue.</h2>
              <p className="mx-auto mt-4 max-w-xl text-violet-100">Join 10,000+ patients who book verified doctors with CareNova — online or in-person, anywhere in Bangladesh.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/find-specialists" className="rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-violet-800 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl">Book an Appointment</Link>
                <Link href="/ai-assistant" className="rounded-full bg-white/15 px-7 py-3.5 text-sm font-extrabold text-white ring-1 ring-white/40 backdrop-blur transition hover:-translate-y-1 hover:bg-white/25">Ask Nova AI</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-16 bg-[#150a33] text-violet-200">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
          <div>
            <Link href="/" aria-label="CareNova home" className="inline-flex"><BrandLogo onDark /></Link>
            <p className="mt-5 max-w-sm text-[14.5px] leading-relaxed text-violet-300">
              Bangladesh&apos;s specialist booking platform — verified doctors, real-time slots, AI triage and secure payments in one place.
            </p>
            <div className="mt-6 flex gap-2.5">
              {[
                { icon: <Facebook className="h-4.5 w-4.5" />, label: "Facebook" },
                { icon: <XIcon />, label: "X" },
                { icon: <Instagram className="h-4.5 w-4.5" />, label: "Instagram" },
                { icon: <Linkedin className="h-4.5 w-4.5" />, label: "LinkedIn" },
                { icon: <Youtube className="h-4.5 w-4.5" />, label: "YouTube" },
              ].map((s) => (
                <Link key={s.label} href="/contact" aria-label={`CareNova on ${s.label} — reach us via the contact page`} title={`CareNova on ${s.label}`}
                  className="social-btn rounded-full bg-white/10 p-3 text-white ring-1 ring-white/15 hover:bg-gradient-to-br hover:from-violet-500 hover:to-pink-500">{s.icon}</Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display font-extrabold text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-[14.5px] font-medium">
              {[["Find Specialists", "/find-specialists"], ["Clinics & Departments", "/clinics-departments"], ["How It Works", "/how-it-works"], ["AI Health Assistant", "/ai-assistant"], ["About Us", "/about"], ["Contact", "/contact"], ["Privacy Policy", "/privacy-policy"], ["Terms of Service", "/terms"]].map(([l, href]) => (
                <li key={l}><Link href={href} className="link-slide">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-extrabold text-white">Portals</h3>
            <ul className="mt-4 space-y-2.5 text-[14.5px] font-medium">
              {[["Patient Portal", "/dashboard/patient"], ["Doctor Portal", "/dashboard/operator"], ["Admin Portal", "/dashboard/admin"], ["Join as a Doctor", "/register"], ["My Appointments", "/dashboard/patient/my-appointments"], ["Payment History", "/dashboard/patient/payment-history"]].map(([l, href]) => (
                <li key={l}><Link href={href} className="link-slide">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-extrabold text-white">Get in touch</h3>
            <ul className="mt-4 space-y-3.5 text-[14.5px] font-medium">
              <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-400" /> Agrabad, Chattogram, Bangladesh</li>
              <li className="flex gap-2.5"><Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-400" /> <a href="tel:+8809612345678" className="link-slide">Hotline: 09612-345678 (8 AM – 10 PM)</a></li>
              <li className="flex gap-2.5"><Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-400" /> <a href="mailto:support@carenova.health" className="link-slide">support@carenova.health</a></li>
            </ul>
            <div className="mt-5 rounded-2xl bg-red-500/15 px-4 py-3 text-[13px] font-bold text-red-200 ring-1 ring-red-400/30">
              Emergency? Call 999 immediately — do not wait for an online appointment.
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 pt-6 sm:px-6 lg:flex-row lg:px-8">
            <p className="text-[13px] font-extrabold uppercase tracking-wide text-violet-300">We accept</p>
            <PaymentLogoStrip className="justify-center" />
          </div>
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-[13px] text-violet-300 sm:px-6 lg:flex-row lg:px-8 lg:text-left">
            <p>© {new Date().getFullYear()} CareNova. All rights reserved.</p>
            <p className="max-w-2xl">Health disclaimer: CareNova connects patients with independent licensed practitioners. Content and AI guidance on this platform are informational and not a substitute for professional medical advice, diagnosis or treatment.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
