"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import AuthShell from "@/components/AuthShell";
import { Spinner, inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import { dashboardPath, type User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

const demo = [
  { label: "Patient", email: "patient@carenova.health", password: "Patient@123", icon: UserRound, tint: "from-blue-600 to-cyan-500" },
  { label: "Doctor", email: "doctor@carenova.health", password: "Doctor@123", icon: Stethoscope, tint: "from-violet-600 to-purple-500" },
  { label: "Admin", email: "admin@caresync.com", password: "Admin@1234", icon: ShieldCheck, tint: "from-fuchsia-500 to-pink-500" },
];

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const doLogin = async (em: string, pw: string, key: string) => {
    if (!em.trim() || !pw) { toast.warning("Please enter your email and password."); return; }
    setBusy(key);
    try {
      const data = await api<{ token: string; user: User }>("/api/auth/login", {
        method: "POST", auth: false, body: { email: em.trim(), password: pw },
      });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push(params.get("next") || dashboardPath[data.user.role]);
    } catch (e) {
      toast.error(errMsg(e, "Login failed. Please check your credentials."));
    } finally { setBusy(null); }
  };

  return (
    <AuthShell title="Welcome back" sub="Sign in to manage appointments, slots and prescriptions.">
      <form onSubmit={(e) => { e.preventDefault(); doLogin(email, password, "form"); }} className="space-y-4">
        <div>
          <label className={labelCls}>Email address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-500" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={`${inputCls} pl-11`} autoComplete="email" />
          </div>
        </div>
        <div>
          <label className={labelCls}>Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-500" />
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className={`${inputCls} pl-11 pr-12`} autoComplete="current-password" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-violet-600 transition hover:bg-violet-100">
              {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
        <button disabled={busy !== null} className="grad-btn w-full rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
          {busy === "form" ? "Signing you in…" : "Sign in to CareNova"}
        </button>
      </form>

      <button
        onClick={() => toast.info("Google sign-in needs GOOGLE_CLIENT_ID configured on the server. Please use email login or a demo account below.")}
        className="mt-4 flex w-full items-center justify-center gap-3 rounded-full bg-white py-3.5 text-sm font-extrabold text-[#3b2d6b] ring-1 ring-violet-200 transition hover:ring-violet-500">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
          <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
          <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
        </svg>
        Continue with Google
      </button>

      <div className="mt-7 rounded-3xl bg-violet-50 p-4 ring-1 ring-violet-100">
        <p className="text-center text-[11px] font-extrabold uppercase tracking-[0.18em] text-violet-700">Quick demo credentials</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {demo.map((d) => (
            <button key={d.label} disabled={busy !== null} onClick={() => { setEmail(d.email); setPassword(d.password); doLogin(d.email, d.password, d.label); }}
              className="group rounded-2xl bg-white px-2 py-3 text-center ring-1 ring-violet-200 transition hover:-translate-y-0.5 hover:ring-violet-500 disabled:opacity-60">
              <span className={`mx-auto inline-flex rounded-xl bg-gradient-to-br ${d.tint} p-2 text-white`}><d.icon className="h-4.5 w-4.5" /></span>
              <span className="mt-1.5 block text-[13px] font-extrabold text-[#171233]">{busy === d.label ? "…" : d.label}</span>
              <span className="block truncate text-[10.5px] font-semibold text-[#6b5f96]">{d.email}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs font-semibold text-[#6b5f96]">One tap fills and signs in with the seeded demo account.</p>
      </div>

      <p className="mt-6 text-center text-sm font-semibold text-[#554a7d]">
        No account yet? <Link href="/register" className="font-extrabold text-violet-700 hover:text-pink-600">Register free</Link>
      </p>
    </AuthShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="pt-36"><Spinner label="Loading sign in…" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
