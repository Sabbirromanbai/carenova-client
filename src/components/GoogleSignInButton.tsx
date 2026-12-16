"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BadgeCheck, Check, ShieldCheck, Stethoscope, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import ImageUpload from "@/components/ImageUpload";
import { inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import { cities } from "@/lib/data";
import { dashboardPath, type User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const deptNames = ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "Orthopedics", "General Medicine"];

interface GoogleCredentialResponse { credential?: string }
interface GoogleAccountsId {
  initialize: (opts: {
    client_id: string;
    callback: (res: GoogleCredentialResponse) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
}
declare global {
  interface Window { google?: { accounts: { id: GoogleAccountsId } } }
}

interface GoogleAuthResult {
  token?: string;
  user?: User;
  needsRole?: boolean;
  profile?: { name: string; email: string; image: string };
  roleToken?: string;
}

interface PendingSignup {
  roleToken: string;
  profile: { name: string; email: string; image: string };
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
      <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
    </svg>
  );
}

/**
 * Real Google sign-in via Google Identity Services.
 * Needs NEXT_PUBLIC_GOOGLE_CLIENT_ID (same OAuth Web Client ID as the
 * server's GOOGLE_CLIENT_ID). Without it, shows an honest toast.
 *
 * Existing accounts log straight in with their stored role. Brand-new
 * Google users are NOT auto-created as patients: the backend answers
 * needsRole and this component shows a Patient vs Doctor/Operator
 * selection step, then finishes signup via /api/auth/google/complete.
 */
export default function GoogleSignInButton({ next }: { next?: string | null }) {
  const router = useRouter();
  const { login } = useAuth();
  const hostRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState<PendingSignup | null>(null);
  const [step, setStep] = useState<"role" | "doctor">("role");
  const [completing, setCompleting] = useState<"patient" | "operator" | null>(null);
  const [docForm, setDocForm] = useState({
    department: "Cardiology", specialty: "", bmdc: "", fee: "", clinic: "",
    city: "Dhaka", experience: "", image: "",
  });
  const setDoc = (k: keyof typeof docForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDocForm((f) => ({ ...f, [k]: e.target.value }));

  const finishLogin = useCallback((data: { token: string; user: User }, isNewDoctor: boolean) => {
    login(data.token, data.user);
    toast.success(isNewDoctor
      ? `Welcome, ${data.user.name}! Your doctor profile is pending admin verification.`
      : `Welcome, ${data.user.name}!`);
    router.push(next || dashboardPath[data.user.role]);
  }, [login, next, router]);

  const closeModal = useCallback(() => {
    if (completing) return;
    setPending(null);
    setStep("role");
  }, [completing]);

  // Escape to close + lock body scroll while the modal is open.
  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [pending, closeModal]);

  const complete = async (role: "patient" | "operator") => {
    if (!pending || completing) return;
    if (role === "operator") {
      if (!docForm.specialty.trim()) return toast.warning("Doctors: please add your specialty title.");
      if (!docForm.bmdc.trim()) return toast.warning("Doctors: BMDC / license number is required for verification.");
      if (!docForm.fee || Number(docForm.fee) <= 0) return toast.warning("Doctors: please set a valid consultation fee.");
      if (!docForm.clinic.trim()) return toast.warning("Doctors: please add your clinic / hospital affiliation.");
    }
    setCompleting(role);
    try {
      const body: Record<string, unknown> = { roleToken: pending.roleToken, role };
      if (role === "operator") {
        body.image = docForm.image.trim() || pending.profile.image;
        body.doctor = {
          department: docForm.department, specialty: docForm.specialty.trim(), bmdc: docForm.bmdc.trim(),
          fee: Number(docForm.fee), clinic: docForm.clinic.trim(), city: docForm.city,
          experience: Number(docForm.experience) || 0,
        };
      }
      const data = await api<{ token: string; user: User }>("/api/auth/google/complete", {
        method: "POST", auth: false, body,
      });
      setPending(null);
      setStep("role");
      finishLogin(data, role === "operator");
    } catch (e) {
      const status = (e as { status?: number })?.status;
      if (status === 401) {
        // Role token expired (10 min) — restart the Google flow cleanly.
        setPending(null);
        setStep("role");
        toast.error("Your Google sign-up session expired. Please tap Continue with Google again.");
      } else {
        toast.error(errMsg(e, "Could not finish sign-up. Please try again."));
      }
    } finally { setCompleting(null); }
  };

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    const handleCredential = async (res: GoogleCredentialResponse) => {
      if (!res.credential) { toast.error("Google sign-in was cancelled."); return; }
      setBusy(true);
      try {
        const data = await api<GoogleAuthResult>("/api/auth/google", {
          method: "POST", auth: false, body: { credential: res.credential },
        });
        if (data.needsRole && data.roleToken && data.profile) {
          setDocForm((f) => ({ ...f, image: data.profile!.image || "" }));
          setStep("role");
          setPending({ roleToken: data.roleToken, profile: data.profile });
        } else if (data.token && data.user) {
          finishLogin({ token: data.token, user: data.user }, false);
        } else {
          toast.error("Google sign-in failed. Please try again.");
        }
      } catch (e) {
        toast.error(errMsg(e, "Google sign-in failed. Please try again."));
      } finally { setBusy(false); }
    };

    const render = () => {
      if (cancelled || !window.google || !hostRef.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: handleCredential,
        auto_select: false,
      });
      const width = Math.min(hostRef.current.clientWidth || 320, 400);
      hostRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(hostRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        logo_alignment: "center",
        width,
      });
      setReady(true);
    };

    if (window.google) { render(); return () => { cancelled = true; }; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = render;
    script.onerror = () => { if (!cancelled) toast.error("Google sign-in could not load. Please use email login."); };
    document.head.appendChild(script);
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const firstName = pending?.profile.name.split(" ")[0] || "";

  const modal = (
    <AnimatePresence>
      {pending && (
        <motion.div
          key="google-role-overlay"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-[#171233]/60 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={closeModal}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label="Choose your CareNova account type"
            initial={{ opacity: 0, y: 48, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white p-6 shadow-[0_40px_90px_-30px_rgba(46,16,101,.75)] ring-1 ring-violet-200 sm:p-8"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 rounded-t-[2rem] bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500" />
            <button type="button" onClick={closeModal} aria-label="Cancel Google sign-up"
              className="absolute right-4 top-4 rounded-full p-2 text-violet-600 transition hover:bg-violet-100">
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3.5 pr-10">
              {pending.profile.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pending.profile.image} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-violet-200" referrerPolicy="no-referrer" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 font-display text-xl font-extrabold text-white">
                  {firstName.charAt(0).toUpperCase() || "C"}
                </span>
              )}
              <div className="min-w-0">
                <h2 className="font-display truncate text-xl font-extrabold text-[#171233]">Welcome, {firstName}!</h2>
                <p className="truncate text-[13px] font-semibold text-[#6b5f96]">{pending.profile.email}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-violet-700">
                  <BadgeCheck className="h-3.5 w-3.5" /> Google verified
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {step === "role" ? (
                <motion.div key="role-step"
                  initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}>
                  <p className="mt-5 text-sm font-semibold leading-relaxed text-[#554a7d]">
                    One last step — how will you use CareNova? Choose your account type to finish creating your account.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <motion.button type="button" disabled={completing !== null}
                      onClick={() => complete("patient")}
                      whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                      className="group relative rounded-3xl bg-white p-4 text-left ring-2 ring-violet-100 transition-shadow hover:shadow-[0_18px_36px_-18px_rgba(37,99,235,.55)] hover:ring-blue-500 disabled:opacity-60 sm:p-5">
                      <span className="icon-pop inline-flex rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 p-2.5 text-white shadow-md">
                        <UserRound className="h-5 w-5" />
                      </span>
                      <span className="font-display mt-2.5 block font-extrabold text-[#171233]">Patient</span>
                      <span className="block text-xs font-semibold leading-relaxed text-[#6b5f96]">Book specialists &amp; track care</span>
                      <span className="mt-3 flex items-center gap-1.5 text-xs font-extrabold text-blue-600">
                        {completing === "patient"
                          ? <><span className="btn-spinner !border-blue-300 !border-t-blue-600" aria-hidden /> Creating…</>
                          : <>Continue as Patient</>}
                      </span>
                    </motion.button>

                    <motion.button type="button" disabled={completing !== null}
                      onClick={() => setStep("doctor")}
                      whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                      className="group relative rounded-3xl bg-white p-4 text-left ring-2 ring-violet-100 transition-shadow hover:shadow-[0_18px_36px_-18px_rgba(109,40,217,.65)] hover:ring-violet-600 disabled:opacity-60 sm:p-5">
                      <span className="icon-pop inline-flex rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-2.5 text-white shadow-md">
                        <Stethoscope className="h-5 w-5" />
                      </span>
                      <span className="font-display mt-2.5 block font-extrabold text-[#171233]">Doctor / Operator</span>
                      <span className="block text-xs font-semibold leading-relaxed text-[#6b5f96]">Publish slots, earn &amp; consult</span>
                      <span className="mt-3 flex items-center gap-1.5 text-xs font-extrabold text-violet-700">
                        Continue as Doctor
                      </span>
                    </motion.button>
                  </div>
                  <p className="mt-4 flex items-start gap-2 text-xs font-semibold leading-relaxed text-[#6b5f96]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                    Doctors are verified by our admin team (BMDC check) before their profile appears in search.
                  </p>
                  <button type="button" onClick={closeModal}
                    className="mt-4 w-full text-center text-sm font-bold text-[#6b5f96] transition hover:text-violet-700">
                    Not now
                  </button>
                </motion.div>
              ) : (
                <motion.div key="doctor-step"
                  initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}>
                  <button type="button" onClick={() => setStep("role")} disabled={completing !== null}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-violet-700 transition hover:text-pink-600 disabled:opacity-60">
                    <ArrowLeft className="h-4 w-4" /> Back to account type
                  </button>
                  <p className="mt-2 text-sm font-semibold leading-relaxed text-[#554a7d]">
                    Add your doctor verification details — same as email registration. Your profile stays pending until admin approval.
                  </p>
                  <div className="mt-4 rounded-3xl bg-violet-50 p-4 ring-1 ring-violet-100 sm:p-5">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-violet-700">Doctor verification details</p>
                    <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Department *</label>
                        <select value={docForm.department} onChange={setDoc("department")} className={`${inputCls} bg-white`}>
                          {deptNames.map((d) => <option key={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Specialty title *</label>
                        <input value={docForm.specialty} onChange={setDoc("specialty")} placeholder="e.g. Interventional Cardiologist" className={`${inputCls} bg-white`} />
                      </div>
                      <div>
                        <label className={labelCls}>BMDC / license number *</label>
                        <input value={docForm.bmdc} onChange={setDoc("bmdc")} placeholder="e.g. A-48213" className={`${inputCls} bg-white`} />
                      </div>
                      <div>
                        <label className={labelCls}>Consultation fee (৳) *</label>
                        <input type="number" min={0} value={docForm.fee} onChange={setDoc("fee")} placeholder="e.g. 1200" className={`${inputCls} bg-white`} />
                      </div>
                      <div>
                        <label className={labelCls}>Clinic / hospital *</label>
                        <input value={docForm.clinic} onChange={setDoc("clinic")} placeholder="e.g. Evercare Hospital" className={`${inputCls} bg-white`} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>City *</label>
                          <select value={docForm.city} onChange={setDoc("city")} className={`${inputCls} bg-white`}>
                            {cities.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Experience (yrs)</label>
                          <input type="number" min={0} value={docForm.experience} onChange={setDoc("experience")} placeholder="10" className={`${inputCls} bg-white`} />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <ImageUpload
                          value={docForm.image}
                          onChange={(url) => setDocForm((f) => ({ ...f, image: url }))}
                          label="Doctor profile photo (optional)"
                        />
                      </div>
                    </div>
                  </div>
                  <button type="button" disabled={completing !== null} onClick={() => complete("operator")}
                    className="grad-btn mt-4 flex w-full items-center justify-center gap-2.5 rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
                    {completing === "operator"
                      ? <><span className="btn-spinner" aria-hidden /> Creating your doctor account…</>
                      : <><Check className="h-4.5 w-4.5" /> Create doctor account</>}
                  </button>
                  <p className="mt-3 text-center text-xs font-semibold leading-relaxed text-[#6b5f96]">
                    After sign-up you can set up slots right away; patients see your profile once admin verification is approved.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!CLIENT_ID) {
    return (
      <button
        type="button"
        onClick={() => toast.info("Google sign-in is being set up. Please use email login or a demo account for now.")}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-white py-3.5 text-sm font-extrabold text-[#3b2d6b] ring-1 ring-violet-200 transition hover:ring-violet-500">
        <GoogleMark /> Continue with Google
      </button>
    );
  }

  return (
    <div className="relative w-full">
      <div ref={hostRef} className={`flex w-full justify-center [&>div]:!w-full ${busy ? "pointer-events-none opacity-60" : ""}`} />
      {!ready && (
        <div className="flex w-full items-center justify-center gap-3 rounded-full bg-white py-3.5 text-sm font-extrabold text-[#3b2d6b] ring-1 ring-violet-200">
          <GoogleMark /> Continue with Google
        </div>
      )}
      {busy && <p className="mt-2 text-center text-xs font-bold text-violet-700">Signing you in with Google…</p>}
      {modal}
    </div>
  );
}
