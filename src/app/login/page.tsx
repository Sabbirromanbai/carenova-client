"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import AuthShell from "@/components/AuthShell";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { Spinner, inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import { dashboardPath, type User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

const demo = [
  { label: "Patient", email: "patient@carenova.health", password: "Patient@123", icon: UserRound, tint: "from-blue-600 to-cyan-500" },
  { label: "Doctor", email: "doctor@carenova.health", password: "Doctor@123", icon: Stethoscope, tint: "from-violet-600 to-purple-500" },
];

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const safeNext = (() => {
    const n = params.get("next") || "";
    return n.startsWith("/") && !n.startsWith("//") ? n : "";
  })();
  useEffect(() => {
    if (user) router.replace(safeNext || dashboardPath[user.role]);
  }, [user, router, safeNext]);
  const doLogin = async (em: string, pw: string, key: string) => {
    if (!em.trim() || !pw) { toast.warning("Please enter your email and password."); return; }
    setBusy(key);
    try {
      const data = await api<{ token: string; user: User }>("/api/auth/login", {
        method: "POST", auth: false, body: { email: em.trim(), password: pw },
      });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push(safeNext || dashboardPath[data.user.role]);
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
        <button disabled={busy !== null} className="grad-btn flex w-full items-center justify-center gap-2.5 rounded-full py-4 text-[15px] font-extrabold text-white disabled:opacity-60">
          {busy === "form" && <span className="btn-spinner" aria-hidden />}
          {busy === "form" ? "Signing you in…" : "Sign in to CareNova"}
        </button>
      </form>

      <div className="mt-4">
        <GoogleSignInButton next={params.get("next")} />
      </div>

      <div className="mt-7 rounded-3xl bg-violet-50 p-4 ring-1 ring-violet-100">
        <p className="text-center text-[11px] font-extrabold uppercase tracking-[0.18em] text-violet-700">Quick demo credentials</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demo.map((d) => (
            <button key={d.label} disabled={busy !== null} onClick={() => { setEmail(d.email); setPassword(d.password); doLogin(d.email, d.password, d.label); }}
              className="card-lift group rounded-2xl bg-white px-2 py-3 text-center ring-1 ring-violet-200 hover:ring-violet-500 disabled:opacity-60">
              <span className={`icon-pop mx-auto inline-flex rounded-xl bg-gradient-to-br ${d.tint} p-2 text-white shadow-md`}><d.icon className="h-4.5 w-4.5" /></span>
              <span className="mt-1.5 flex items-center justify-center gap-1.5 text-[13px] font-extrabold text-[#171233]">{busy === d.label ? <><span className="btn-spinner !border-violet-300 !border-t-violet-700" aria-hidden /> Signing in…</> : d.label}</span>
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
