"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { dashboardPath, type User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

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
 * New Google users are created as patients by the backend.
 */
export default function GoogleSignInButton({ next }: { next?: string | null }) {
  const router = useRouter();
  const { login } = useAuth();
  const hostRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    const handleCredential = async (res: GoogleCredentialResponse) => {
      if (!res.credential) { toast.error("Google sign-in was cancelled."); return; }
      setBusy(true);
      try {
        const data = await api<{ token: string; user: User }>("/api/auth/google", {
          method: "POST", auth: false, body: { credential: res.credential },
        });
        login(data.token, data.user);
        toast.success(`Welcome, ${data.user.name}!`);
        router.push(next || dashboardPath[data.user.role]);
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
    </div>
  );
}
