export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("carenova_token");
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
}

export async function api<T>(path: string, opts: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts.auth !== false) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  // Render free tier sleeps when idle: first request can fail/timeout while it
  // wakes (~30-60s). Retry safe GETs with backoff so users never see a false
  // "Server is unreachable" toast during wake-up.
  const method = opts.method || "GET";
  const attempts = method === "GET" ? 10 : 1;
  let res: Response | null = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, [2000,3000,5000,8000,10000,10000,10000,10000,10000][attempt - 1] ?? 10000));
    try {
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: AbortSignal.timeout(opts.timeoutMs ?? 25000),
      });
      if (![502, 503, 504].includes(res.status) || attempt === attempts - 1) break;
    } catch {
      if (attempt === attempts - 1) {
        throw new Error("Server is unreachable right now. Please check your connection and try again.");
      }
    }
  }
  if (!res) throw new Error("Server is unreachable right now. Please check your connection and try again.");
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const err = new Error((data.message as string) || `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export function errMsg(e: unknown, fallback = "Something went wrong. Please try again."): string {
  return e instanceof Error && e.message ? e.message : fallback;
}

export const taka = (n: number) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export function fmtDate(d?: string): string {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

/** "18:30" -> "6:30 PM"; already-formatted values pass through. */
export function fmtTime(t?: string): string {
  if (!t) return "—";
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  if (!m) return t;
  const h = Number(m[1]);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m[2]} ${suffix}`;
}

/** "2026-12-17 18:30" -> "Thu, 17 Dec · 6:30 PM" */
export function fmtSlotLabel(slot?: string): string {
  if (!slot) return "Slots available";
  const m = /^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})$/.exec(slot.trim());
  if (!m) return slot;
  return `${fmtDate(m[1])} · ${fmtTime(m[2])}`;
}
