"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Mail, MapPin, Phone, Send, Siren } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { PageHero, inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";

const channels = [
  { icon: Phone, tint: "from-blue-600 to-cyan-500", title: "Patient Hotline", lines: ["09612-345678", "8 AM – 10 PM, every day"] },
  { icon: Mail, tint: "from-violet-600 to-purple-500", title: "Email Support", lines: ["support@carenova.health", "Reply within 24 hours"] },
  { icon: MapPin, tint: "from-fuchsia-500 to-pink-500", title: "Head Office", lines: ["Agrabad, Chattogram", "Bangladesh"] },
  { icon: Clock, tint: "from-emerald-500 to-teal-500", title: "Doctor Onboarding", lines: ["doctors@carenova.health", "Verification in 1–2 days"] },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.warning("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.warning("Please enter a valid email address.");
    if (!form.subject.trim()) return toast.warning("Please add a subject for your message.");
    if (form.message.trim().length < 10) return toast.warning("Please write a little more detail (at least 10 characters).");
    setBusy(true);
    try {
      await api("/api/support", { method: "POST", auth: false, body: form });
      toast.success("Support ticket created! Our team will reply to your email soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast.error(errMsg(err, "Could not send your message. Please call the hotline instead."));
    } finally { setBusy(false); }
  };

  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="Contact & Support"
        title={<>We are here to <span className="grad-text">help you heal</span></>}
        sub="Questions about booking, payment or joining as a doctor? Send a support ticket or reach us on the hotline."
      />

      <section className="relative mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal>
          <motion.div whileHover={{ scale: 1.005 }} className="grad-anim-rose flex flex-wrap items-center gap-4 rounded-[2rem] px-7 py-6 text-white shadow-[0_30px_60px_-25px_rgba(225,29,72,.7)]">
            <span className="pulse-ring gentle-wiggle rounded-3xl bg-white/20 p-4 ring-1 ring-white/40"><Siren className="h-8 w-8" /></span>
            <div className="min-w-[220px] flex-1">
              <h2 className="font-display text-2xl font-extrabold">Medical emergency?</h2>
              <p className="font-medium text-rose-100">Do not wait for an online appointment. Call the national emergency number now.</p>
            </div>
            <a href="tel:999" className="rounded-full bg-white px-8 py-4 text-lg font-extrabold text-rose-600 shadow-xl transition hover:-translate-y-0.5">Call 999</a>
          </motion.div>
        </Reveal>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.06} className="h-full">
              <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 280, damping: 22 }} className="card-shadow group h-full rounded-[2rem] bg-white p-6">
                <span className={`icon-pop inline-flex rounded-3xl bg-gradient-to-br ${c.tint} p-3.5 text-white shadow-lg`}><c.icon className="h-6 w-6" /></span>
                <h3 className="font-display mt-4 text-lg font-extrabold text-[#171233]">{c.title}</h3>
                {c.lines.map((l) => <p key={l} className="mt-0.5 text-sm font-semibold text-[#554a7d]">{l}</p>)}
              </motion.div>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-2">
          <Reveal className="h-full">
            <form onSubmit={submit} className="card-shadow h-full rounded-[2.25rem] bg-white p-7 ring-1 ring-violet-100 sm:p-9">
              <h2 className="font-display text-2xl font-extrabold text-[#171233]">Send a support ticket</h2>
              <p className="mt-1.5 text-sm font-medium text-[#554a7d]">Tell us what happened — booking reference helps us solve it faster.</p>
              <div className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Your name *</label>
                    <input value={form.name} onChange={set("name")} placeholder="Full name" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Email *</label>
                    <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Subject *</label>
                  <input value={form.subject} onChange={set("subject")} placeholder="e.g. Payment deducted but appointment unpaid" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Message *</label>
                  <textarea value={form.message} onChange={set("message")} rows={5}
                    placeholder="Describe your issue with booking reference / transaction ID if you have one…"
                    className={`${inputCls} resize-none`} />
                </div>
                <button disabled={busy} className="grad-btn flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
                  {busy ? <span className="btn-spinner" aria-hidden /> : <Send className="h-5 w-5" />} {busy ? "Sending ticket…" : "Send support ticket"}
                </button>
              </div>
            </form>
          </Reveal>

          <Reveal delay={0.08} className="h-full">
            <div className="card-shadow relative h-full min-h-[420px] overflow-hidden rounded-[2.25rem] ring-1 ring-violet-100">
              <iframe
                title="CareNova head office — Agrabad, Chattogram"
                src="https://www.openstreetmap.org/export/embed.html?bbox=91.7950%2C22.3150%2C91.8350%2C22.3450&layer=mapnik&marker=22.3300%2C91.8150"
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="glass absolute bottom-5 left-5 right-5 flex items-center gap-3.5 rounded-3xl p-4 shadow-xl sm:right-auto">
                <span className="float-slow rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-3 text-white"><MapPin className="h-5 w-5" /></span>
                <div>
                  <div className="font-display font-extrabold text-[#171233]">CareNova Head Office</div>
                  <div className="text-sm font-semibold text-[#554a7d]">Agrabad, Chattogram, Bangladesh</div>
                  <a href="https://www.google.com/maps/search/?api=1&query=Agrabad%2C+Chattogram%2C+Bangladesh" target="_blank" rel="noreferrer" className="text-sm font-extrabold text-violet-700 underline">Open in Google Maps</a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}
