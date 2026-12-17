"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Eye, EyeOff, Stethoscope, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import AuthShell from "@/components/AuthShell";
import ImageUpload from "@/components/ImageUpload";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import { cities } from "@/lib/data";
import { useDepartmentNames } from "@/lib/departments";
import { dashboardPath, type User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";


export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const deptNames = useDepartmentNames();
  const [role, setRole] = useState<"patient" | "operator">("patient");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", image: "",
    department: "Cardiology", specialty: "", bmdc: "", licenseDocUrl: "", fee: "", clinic: "", city: "Dhaka", experience: "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const rules = [
    { ok: form.password.length >= 6, label: "At least 6 characters" },
    { ok: /[A-Z]/.test(form.password), label: "One uppercase letter (A–Z)" },
    { ok: /[a-z]/.test(form.password), label: "One lowercase letter (a–z)" },
  ];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.warning("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.warning("Please enter a valid email address.");
    const failed = rules.find((r) => !r.ok);
    if (failed) return toast.warning(`Password rule: ${failed.label.toLowerCase()}.`);
    if (role === "operator") {
      if (!form.specialty.trim()) return toast.warning("Doctors: please add your specialty title.");
      if (!form.bmdc.trim()) return toast.warning("Doctors: BMDC / license number is required for verification.");
      if (!form.fee || Number(form.fee) <= 0) return toast.warning("Doctors: please set a valid consultation fee.");
      if (!form.clinic.trim()) return toast.warning("Doctors: please add your clinic / hospital affiliation.");
    }
    setBusy(true);
    try {
      const body: Record<string, unknown> = {
        name: form.name.trim(), email: form.email.trim(), password: form.password, role,
        ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
        ...(form.image.trim() ? { image: form.image.trim() } : {}),
      };
      if (role === "operator") {
        body.doctor = {
          department: form.department, specialty: form.specialty.trim(), bmdc: form.bmdc.trim(),
          fee: Number(form.fee), clinic: form.clinic.trim(), city: form.city,
          experience: Number(form.experience) || 0,
          ...(form.licenseDocUrl.trim() ? { licenseDocUrl: form.licenseDocUrl.trim() } : {}),
        };
      }
      const data = await api<{ token: string; user: User }>("/api/auth/register", { method: "POST", auth: false, body });
      login(data.token, data.user);
      toast.success(role === "operator"
        ? `Welcome, ${data.user.name}! Your doctor profile is pending admin verification.`
        : `Welcome to CareNova, ${data.user.name}!`);
      router.push(dashboardPath[data.user.role]);
    } catch (err) {
      toast.error(errMsg(err, "Registration failed. Please try again."));
    } finally { setBusy(false); }
  };

  return (
    <AuthShell wide title="Create your account" sub="Join as a patient to book specialists, or as a doctor to publish slots and grow your practice.">
      <div className="grid grid-cols-2 gap-3">
        {[
          { value: "patient" as const, icon: UserRound, title: "Patient", sub: "Book specialists & track care", tint: "from-blue-600 to-cyan-500" },
          { value: "operator" as const, icon: Stethoscope, title: "Doctor / Specialist", sub: "Publish slots, earn & consult", tint: "from-violet-600 to-pink-500" },
        ].map((r) => (
          <motion.button key={r.value} type="button" onClick={() => setRole(r.value)} whileTap={{ scale: 0.97 }}
            animate={{ scale: role === r.value ? 1.02 : 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            className={`group relative rounded-3xl p-4 text-left ring-2 transition-shadow ${role === r.value ? "bg-violet-50 shadow-[0_18px_36px_-18px_rgba(109,40,217,.65)] ring-violet-600" : "bg-white ring-violet-100 hover:ring-violet-300"}`}>
            {role === r.value && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }}
                className="absolute right-3.5 top-3.5 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-md">
                <Check className="h-3.5 w-3.5" />
              </motion.span>
            )}
            <span className={`icon-pop inline-flex rounded-2xl bg-gradient-to-br ${r.tint} p-2.5 text-white shadow-md`}><r.icon className="h-5 w-5" /></span>
            <span className="font-display mt-2.5 block font-extrabold text-[#171233]">{r.title}</span>
            <span className="block text-xs font-semibold text-[#6b5f96]">{r.sub}</span>
          </motion.button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Full name *</label>
            <input value={form.name} onChange={set("name")} placeholder={role === "operator" ? "Dr. Your Name" : "Your full name"} className={inputCls} autoComplete="name" />
          </div>
          <div>
            <label className={labelCls}>Email address *</label>
            <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" className={inputCls} autoComplete="email" />
          </div>
          <div>
            <label className={labelCls}>Phone (optional)</label>
            <input value={form.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" className={inputCls} autoComplete="tel" />
          </div>
          <ImageUpload
            value={form.image}
            onChange={(url) => setForm((f) => ({ ...f, image: url }))}
            label={role === "operator" ? "Doctor profile photo (optional)" : "Profile photo (optional)"}
          />
        </div>

        <div>
          <label className={labelCls}>Password *</label>
          <div className="relative">
            <input type={show ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="Create a strong password" className={`${inputCls} pr-12`} autoComplete="new-password" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-violet-600 transition hover:bg-violet-100">
              {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1">
            {rules.map((r) => (
              <li key={r.label} className={`flex items-center gap-1.5 text-xs font-bold transition-colors duration-300 ${form.password ? (r.ok ? "text-emerald-600" : "text-rose-500") : "text-[#8a7fb5]"}`}>
                {r.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} {r.label}
              </li>
            ))}
          </ul>
        </div>

        {role === "operator" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
            <div className="rounded-3xl bg-violet-50 p-4 ring-1 ring-violet-100 sm:p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-violet-700">Doctor verification details</p>
              <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Department *</label>
                  <select value={form.department} onChange={set("department")} className={`${inputCls} bg-white`}>
                    {deptNames.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Specialty title *</label>
                  <input value={form.specialty} onChange={set("specialty")} placeholder="e.g. Interventional Cardiologist" className={`${inputCls} bg-white`} />
                </div>
                <div>
                  <label className={labelCls}>BMDC / license number *</label>
                  <input value={form.bmdc} onChange={set("bmdc")} placeholder="e.g. A-48213" className={`${inputCls} bg-white`} />
                </div>
                <div>
                  <label className={labelCls}>Consultation fee (৳) *</label>
                  <input type="number" min={0} value={form.fee} onChange={set("fee")} placeholder="e.g. 1200" className={`${inputCls} bg-white`} />
                </div>
                <div>
                  <label className={labelCls}>Clinic / hospital *</label>
                  <input value={form.clinic} onChange={set("clinic")} placeholder="e.g. Evercare Hospital" className={`${inputCls} bg-white`} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>City *</label>
                    <select value={form.city} onChange={set("city")} className={`${inputCls} bg-white`}>
                      {cities.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Experience (yrs)</label>
                    <input type="number" min={0} value={form.experience} onChange={set("experience")} placeholder="10" className={`${inputCls} bg-white`} />
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <ImageUpload
                  value={form.licenseDocUrl}
                  onChange={(url) => setForm((f) => ({ ...f, licenseDocUrl: url }))}
                  label="BMDC license document photo (optional, speeds verification)"
                />
              </div>
              <p className="mt-3.5 text-xs font-semibold leading-relaxed text-[#6b5f96]">
                Our admin team verifies your BMDC registration before your profile appears in search. Your slots open after admin approval.
              </p>
            </div>
          </motion.div>
        )}

        <button disabled={busy} className="grad-btn flex w-full items-center justify-center gap-2.5 rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
          {busy && <span className="btn-spinner" aria-hidden />}
          {busy ? "Creating your account…" : role === "operator" ? "Register as Doctor" : "Create free account"}
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-violet-200" />
        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#8a7fb5]">or</span>
        <span className="h-px flex-1 bg-violet-200" />
      </div>
      <div className="mt-4">
        <GoogleSignInButton />
      </div>
      <p className="mt-2.5 text-center text-xs font-semibold text-[#6b5f96]">New with Google? You will choose Patient or Doctor right after signing in.</p>
      <p className="mt-5 text-center text-sm font-semibold text-[#554a7d]">
        Already have an account? <Link href="/login" className="font-extrabold text-violet-700 hover:text-pink-600">Sign in</Link>
      </p>
    </AuthShell>
  );
}
