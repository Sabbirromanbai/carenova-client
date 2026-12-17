"use client";
import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft, BadgeCheck, Building2, CalendarClock, CreditCard, Heart, MapPin,
  MonitorSmartphone, ShieldCheck, Star, Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { EmptyState, Spinner, StatusPill, inputCls, labelCls } from "@/components/ui";
import { api, errMsg, fmtDate, fmtTime, taka } from "@/lib/api";
import { demoDoctors, demoSlots, doctorPhoto } from "@/lib/data";
import type { Appointment, Doctor, Slot } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

export default function DoctorDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [symptoms, setSymptoms] = useState("");
  const [history, setHistory] = useState("");
  const [booking, setBooking] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [rating, setRating] = useState(5);
  const [isDemo, setIsDemo] = useState(false);
  const [reservedId, setReservedId] = useState<string | null>(null);
  const [comment, setComment] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const d = await api<{ doctor: Doctor }>(`/api/doctors/${id}`, { auth: false });
        setDoctor(d.doctor);
        const s = await api<{ slots: Slot[] }>(`/api/doctors/${id}/slots`, { auth: false }).catch(() => ({ slots: [] as Slot[] }));
        setSlots(s.slots || []);
      } catch {
        const demo = demoDoctors.find((x) => x._id === id);
        if (demo) { setDoctor(demo); setSlots(demoSlots(demo)); setIsDemo(true); }
        else setNotFound(true);
      } finally { setLoading(false); }
    })();
  }, [id]);

  useEffect(() => {
    if (user?.role === "patient") {
      api<{ doctors: Doctor[] }>("/api/wishlist")
        .then((d) => setSaved((d.doctors || []).some((x) => x._id === id)))
        .catch(() => {});
    }
  }, [user, id]);

  const grouped = useMemo(() => {
    const map = new Map<string, Slot[]>();
    [...slots].sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)).forEach((s) => {
      const key = s.date?.slice(0, 10) || s.date;
      map.set(key, [...(map.get(key) || []), s]);
    });
    return [...map.entries()];
  }, [slots]);

  const toggleSave = async () => {
    if (!doctor) return;
    if (!user) { toast.info("Please login to save this specialist."); router.push(`/login?next=/doctors/${id}`); return; }
    if (user.role !== "patient") { toast.info("Saved specialists are available on patient accounts."); return; }
    if (isDemo) { toast.info("Sample profile — live saving opens when the server responds."); return; }
    const next = !saved; setSaved(next);
    try {
      await api(`/api/wishlist/${doctor._id}`, { method: next ? "POST" : "DELETE" });
      toast.success(next ? "Saved to your specialists." : "Removed from saved specialists.");
    } catch (e) { setSaved(!next); toast.error(errMsg(e)); }
  };

  const confirmAndPay = async () => {
    if (!doctor) return;
    if (!user) {
      toast.info("Please login first to book this appointment.");
      router.push(`/login?next=/doctors/${id}`);
      return;
    }
    if (user.role !== "patient") {
      toast.info("Appointments can be booked from a patient account.");
      return;
    }
    if (isDemo) {
      toast.info("Sample profile while the server wakes up — please retry in a moment to book.");
      return;
    }
    if (!selected) { toast.warning("Please pick an available slot first."); return; }
    if (!symptoms.trim()) { toast.warning("Please briefly describe your symptoms for the doctor."); return; }
    setBooking(true);
    try {
      let appointmentId = reservedId;
      if (!appointmentId) {
        const { appointment } = await api<{ appointment: Appointment }>("/api/appointments", {
          method: "POST",
          body: { doctorId: doctor._id, slotId: selected._id, symptoms: symptoms.trim(), history: history.trim() },
        });
        appointmentId = appointment._id;
        setReservedId(appointmentId);
        toast.success(`Slot reserved! Booking ${appointment.bookingRef || ""} — redirecting to secure payment…`);
      }
      const pay = await api<{ gatewayUrl: string }>("/api/payments/init", {
        method: "POST",
        body: { appointmentId },
      });
      if (pay.gatewayUrl.startsWith("http")) window.location.href = pay.gatewayUrl;
      else router.push(pay.gatewayUrl);
    } catch (e) {
      toast.error(errMsg(e, "Booking failed. Please try another slot."));
      setBooking(false);
    }
  };

  const submitReview = async () => {
    if (!doctor) return;
    if (!user) { toast.info("Please login to write a review."); router.push(`/login?next=/doctors/${id}`); return; }
    if (user.role !== "patient") { toast.info("Reviews are written from patient accounts after a completed consultation."); return; }
    if (!comment.trim()) { toast.warning("Please write a short review first."); return; }
    try {
      await api("/api/reviews", { method: "POST", body: { doctorId: doctor._id, rating, comment: comment.trim() } });
      toast.success("Thank you! Your review has been published.");
      setComment("");
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (loading) return (<main><Navbar /><div className="pt-32"><Spinner label="Loading doctor profile…" /></div></main>);

  if (notFound || !doctor) {
    return (
      <main>
        <Navbar />
        <section className="mx-auto max-w-3xl px-4 pb-24 pt-36">
          <EmptyState icon={<Stethoscope className="h-7 w-7" />} title="Doctor not found"
            sub="This specialist profile may have moved or is no longer listed. Browse our verified doctors to find the right care."
            action={<Link href="/find-specialists" className="grad-btn inline-block rounded-full px-6 py-3 text-sm font-extrabold text-white">Browse specialists</Link>} />
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main>
      <Navbar />
      <section className="relative overflow-hidden pb-24 pt-28 sm:pt-32">
        <div className="blob absolute -left-32 top-10 h-80 w-80 rounded-full bg-violet-400/40" />
        <div className="blob absolute -right-24 top-40 h-72 w-72 rounded-full bg-pink-400/35" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/find-specialists" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-violet-800 shadow-sm ring-1 ring-violet-200 transition hover:ring-violet-500">
            <ArrowLeft className="h-4 w-4" /> All specialists
          </Link>
          {isDemo && (
            <p className="mt-4 inline-flex rounded-full bg-amber-50 px-4 py-2 text-[13px] font-bold text-amber-700 ring-1 ring-amber-200">
              Sample profile while the server wakes up — booking opens when live data loads.
            </p>
          )}

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_420px]">
            {/* Profile */}
            <div className="space-y-6">
              <Reveal>
                <div className="card-shadow overflow-hidden rounded-[2rem] bg-white ring-1 ring-violet-100">
                  <div className="relative h-64 bg-gradient-to-br from-blue-700 via-violet-700 to-pink-600 sm:h-72">
                    {doctorPhoto(doctor.name, doctor.image) && !imgErr ? (
                      <Image src={doctorPhoto(doctor.name, doctor.image)!} alt={doctor.name} fill sizes="(max-width:1024px) 100vw, 60vw" onError={() => setImgErr(true)} className="object-cover object-top" />
                    ) : (
                      <div className="font-display flex h-full items-center justify-center text-8xl font-extrabold text-white/90">
                        {doctor.name.replace(/^Dr\.\s*/i, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1e1040]/85 via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-extrabold text-violet-800 backdrop-blur">{doctor.department}</span>
                    <button onClick={toggleSave} aria-label="Save specialist"
                      className={`absolute right-5 top-5 rounded-full p-3 shadow-lg backdrop-blur transition hover:scale-110 ${saved ? "bg-gradient-to-br from-rose-500 to-pink-600 text-white" : "bg-white/90 text-violet-700"}`}>
                      <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} />
                    </button>
                    <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
                      <div>
                        <h1 className="font-display flex items-center gap-2 text-3xl font-extrabold sm:text-4xl">
                          {doctor.name}
                          {doctor.verified && <BadgeCheck className="h-7 w-7 text-cyan-300" />}
                        </h1>
                        <p className="mt-1 font-semibold text-violet-100">{doctor.specialty || doctor.department}</p>
                      </div>
                      <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-extrabold text-[#171233]">
                        <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                        {Number(doctor.rating || 0).toFixed(1)} <span className="font-bold text-[#6b5f96]">({doctor.reviews} reviews)</span>
                      </span>
                    </div>
                  </div>
                  <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-7">
                    {[
                      { icon: Building2, label: "Clinic / Hospital", value: doctor.clinic },
                      { icon: MapPin, label: "City", value: doctor.city },
                      { icon: ShieldCheck, label: "BMDC Registration", value: doctor.bmdc || "Verified on file" },
                      { icon: Stethoscope, label: "Experience", value: `${doctor.experience} years` },
                    ].map((i) => (
                      <div key={i.label} className="flex items-center gap-3.5 rounded-3xl bg-violet-50 px-4.5 py-4">
                        <span className="rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-2.5 text-white"><i.icon className="h-5 w-5" /></span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">{i.label}</div>
                          <div className="truncate font-extrabold text-[#171233]">{i.value}</div>
                        </div>
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <h2 className="font-display text-lg font-extrabold text-[#171233]">About {doctor.name}</h2>
                      <p className="mt-2 leading-relaxed text-[#554a7d]">
                        {doctor.bio || `${doctor.name} is a BMDC-registered ${doctor.department.toLowerCase()} specialist at ${doctor.clinic}, ${doctor.city}, with ${doctor.experience} years of experience. Consultations are available in Bangla and English, online and in-person.`}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Review */}
              <Reveal delay={0.08}>
                <div className="card-shadow rounded-[2rem] bg-white p-6 ring-1 ring-violet-100 sm:p-7">
                  <h2 className="font-display text-lg font-extrabold text-[#171233]">Rate your consultation</h2>
                  <p className="mt-1 text-sm font-medium text-[#554a7d]">Visited {doctor.name} through CareNova? Share your experience to help other patients.</p>
                  <div className="mt-4 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className="transition hover:scale-125">
                        <Star className={`h-8 w-8 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-violet-200"}`} />
                      </button>
                    ))}
                    <span className="ml-2 text-sm font-extrabold text-violet-700">{rating}.0 / 5</span>
                  </div>
                  <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="How was your consultation? Was the doctor attentive and clear?"
                    className={`${inputCls} mt-4 resize-none`} />
                  <button onClick={submitReview} className="mt-4 rounded-full bg-[#1e1040] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-violet-800">Publish review</button>
                </div>
              </Reveal>
            </div>

            {/* Booking panel */}
            <Reveal delay={0.1} className="lg:sticky lg:top-28">
              <div className="card-shadow overflow-hidden rounded-[2rem] bg-white ring-1 ring-violet-100">
                <div className="grad-anim px-6 py-5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide"><CalendarClock className="h-4.5 w-4.5" /> Book appointment</span>
                    {doctor.verified && <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>}
                  </div>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="font-display text-4xl font-extrabold">{taka(doctor.fee)}</span>
                    <span className="pb-1.5 text-sm font-bold text-violet-200">/ consultation</span>
                  </div>
                </div>
                <div className="max-h-[430px] space-y-5 overflow-y-auto px-6 py-5">
                  {grouped.length === 0 ? (
                    <p className="rounded-3xl bg-violet-50 px-4 py-5 text-center text-sm font-bold text-[#554a7d]">
                      No open slots right now. Please check back soon — new slots are published daily.
                    </p>
                  ) : grouped.map(([date, daySlots]) => (
                    <div key={date}>
                      <h3 className="text-[13px] font-extrabold uppercase tracking-wide text-[#6b5f96]">{fmtDate(date)}</h3>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        {daySlots.map((s) => {
                          const isPast = new Date(`${s.date?.slice(0, 10)}T${/^\d{1,2}:\d{2}$/.test(s.startTime) ? s.startTime : "23:59"}:00`).getTime() < Date.now();
                          const booked = String(s.status).toLowerCase() !== "available" || isPast;
                          const active = selected?._id === s._id;
                          return (
                            <button key={s._id} disabled={booked} onClick={() => setSelected(s)}
                              className={`slot-btn rounded-2xl px-3 py-2.5 text-left ring-1 ${active
                                ? "slot-active bg-gradient-to-br from-violet-600 to-pink-500 text-white ring-transparent"
                                : booked
                                  ? "cursor-not-allowed bg-rose-50 text-rose-400 ring-rose-100"
                                  : "bg-violet-50 text-violet-900 ring-violet-200 hover:bg-white hover:ring-violet-500"}`}>
                              <span className="block text-sm font-extrabold">{fmtTime(s.startTime)}</span>
                              <span className={`mt-0.5 flex items-center gap-1 text-[11px] font-bold ${active ? "text-violet-100" : booked ? "text-rose-400" : "text-[#6b5f96]"}`}>
                                <MonitorSmartphone className="h-3 w-3" /> {s.mode} · {isPast ? "Passed" : booked ? "Booked" : "Available"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-4 border-t border-violet-100 px-6 py-5">
                  {selected && (
                    <motion.div key={selected._id} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 24 }} className="flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-200">
                      <span className="text-sm font-extrabold text-emerald-800">{fmtDate(selected.date)} · {fmtTime(selected.startTime)}</span>
                      <StatusPill status="Available" />
                    </motion.div>
                  )}
                  <div>
                    <label className={labelCls}>Your symptoms *</label>
                    <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} rows={2}
                      placeholder="e.g. Chest discomfort while walking, since last week…" className={`${inputCls} resize-none`} />
                  </div>
                  <div>
                    <label className={labelCls}>Medical history (optional)</label>
                    <textarea value={history} onChange={(e) => setHistory(e.target.value)} rows={2}
                      placeholder="e.g. Diabetes since 2021, taking Metformin 500mg…" className={`${inputCls} resize-none`} />
                  </div>
                  <button onClick={confirmAndPay} disabled={booking}
                    className="grad-btn flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
                    {booking ? <span className="btn-spinner" aria-hidden /> : <CreditCard className="h-5 w-5" />}
                    {booking ? "Reserving your slot…" : `Confirm & Pay ${taka(selected?.fee ?? doctor.fee)}`}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs font-bold text-[#6b5f96]">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" /> Secure SSLCommerz checkout · bKash, Nagad, Rocket &amp; cards
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
