"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock, CreditCard, FileText, Search, Video, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { ConfirmModal, EmptyState, Modal, Spinner, StatusPill } from "@/components/ui";
import { api, errMsg, fmtDate, taka, fmtTime} from "@/lib/api";
import type { Appointment } from "@/lib/types";

export default function MyAppointments() {
  const router = useRouter();
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [busy, setBusy] = useState(false);
  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [joinTarget, setJoinTarget] = useState<Appointment | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api("/api/appointments/mine");
      setItems(listFrom<Appointment>(data, "appointments"));
    } catch (e) {
      toast.error(errMsg(e, "Could not load your appointments."));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const payNow = async (a: Appointment) => {
    setBusy(true);
    try {
      const pay = await api<{ gatewayUrl: string }>("/api/payments/init", { method: "POST", body: { appointmentId: a._id } });
      toast.success("Redirecting to secure SSLCommerz checkout…");
      if (pay.gatewayUrl.startsWith("http")) window.location.href = pay.gatewayUrl;
      else router.push(pay.gatewayUrl);
    } catch (e) {
      toast.error(errMsg(e, "Could not start payment."));
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await api(`/api/appointments/${cancelTarget._id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled. The slot has been released.");
      setCancelTarget(null);
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Could not cancel this appointment."));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">My <span className="grad-text">Appointments</span></h1>
          <p className="mt-1.5 font-medium text-[#554a7d]">Track status, pay pending fees, join online visits and view prescriptions.</p>
        </div>
        <Link href="/find-specialists" className="grad-btn flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white sm:w-auto">
          <Search className="h-4.5 w-4.5" /> Book new appointment
        </Link>
      </div>

      {loading ? <Spinner label="Loading your appointments…" /> : items.length === 0 ? (
        <EmptyState icon={<CalendarClock className="h-7 w-7" />} title="No appointments yet"
          sub="When you book a specialist, your appointments will appear here with status, payment and prescription details."
          action={<Link href="/find-specialists" className="grad-btn inline-block rounded-full px-7 py-3.5 text-sm font-extrabold text-white">Find a specialist</Link>} />
      ) : (
        <>
        <div className="space-y-4 md:hidden">
          {items.map((a) => (
            <article key={a._id} className="card-shadow overflow-hidden rounded-[1.75rem] bg-white p-5 ring-1 ring-violet-100">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-lg font-extrabold text-[#171233]">{a.doctorName || "Specialist"}</h2>
                  <p className="mt-0.5 text-sm font-bold text-[#6b5f96]">{a.department}{a.bookingRef ? ` · ${a.bookingRef}` : ""}</p>
                </div>
                <span className="shrink-0 rounded-2xl bg-violet-50 px-3 py-2 text-sm font-extrabold text-violet-800">{taka(a.fee)}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-3xl bg-violet-50/70 p-4 text-sm">
                <div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">Date</p><p className="mt-1 font-extrabold text-[#171233]">{fmtDate(a.date)}</p></div>
                <div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">Time</p><p className="mt-1 font-extrabold text-[#171233]">{fmtTime(a.startTime)}{a.endTime ? ` – ${fmtTime(a.endTime)}` : ""}</p></div>
                <div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">Mode</p><p className="mt-1 font-extrabold text-[#171233]">{a.mode}</p></div>
                <div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">Payment</p><div className="mt-1"><StatusPill status={a.paymentStatus} /></div></div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <StatusPill status={a.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2 [&>button]:min-h-11 [&>button]:flex-1 [&>button]:justify-center">
                {a.paymentStatus === "Unpaid" && a.status === "Pending" && (
                  <button disabled={busy} onClick={() => payNow(a)} className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2.5 text-sm font-extrabold text-white shadow disabled:opacity-60"><CreditCard className="h-4 w-4" /> Pay now</button>
                )}
                {a.status === "Confirmed" && a.mode === "Online" && (
                  <button onClick={() => setJoinTarget(a)} className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-white shadow"><Video className="h-4 w-4" /> Join</button>
                )}
                {a.prescription && (a.prescription.diagnosis || a.prescription.medicines) && (
                  <button onClick={() => setRxTarget(a)} className="flex items-center gap-1.5 rounded-full bg-violet-100 px-4 py-2.5 text-sm font-extrabold text-violet-800"><FileText className="h-4 w-4" /> Prescription</button>
                )}
                {a.status === "Pending" && (
                  <button onClick={() => setCancelTarget(a)} className="flex items-center gap-1.5 rounded-full bg-rose-50 px-4 py-2.5 text-sm font-extrabold text-rose-600 ring-1 ring-rose-200"><XCircle className="h-4 w-4" /> Cancel</button>
                )}
              </div>
            </article>
          ))}
        </div>
        <div className="hidden md:block">
        <Panel title={`All appointments (${items.length})`} sub="Pending appointments can be cancelled free of charge">
          <TableWrap head={["Doctor", "Date & Time", "Mode", "Fee", "Status", "Payment", "Actions"]}>
            {items.map((a) => (
              <tr key={a._id} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                <td className={tdCls}>
                  <div className="font-extrabold text-[#171233]">{a.doctorName || "Specialist"}</div>
                  <div className="text-xs font-bold text-[#6b5f96]">{a.department}{a.bookingRef ? ` · ${a.bookingRef}` : ""}</div>
                </td>
                <td className={tdCls}>{fmtDate(a.date)}<div className="text-xs font-bold text-[#6b5f96]">{fmtTime(a.startTime)}{a.endTime ? ` – ${fmtTime(a.endTime)}` : ""}</div></td>
                <td className={tdCls}>{a.mode}</td>
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(a.fee)}</td>
                <td className={tdCls}><StatusPill status={a.status} /></td>
                <td className={tdCls}><StatusPill status={a.paymentStatus} /></td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    {a.paymentStatus === "Unpaid" && a.status === "Pending" && (
                      <button disabled={busy} onClick={() => payNow(a)} className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60">
                        <CreditCard className="h-3.5 w-3.5" /> Pay now
                      </button>
                    )}
                    {a.status === "Confirmed" && a.mode === "Online" && (
                      <button onClick={() => setJoinTarget(a)} className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5">
                        <Video className="h-3.5 w-3.5" /> Join
                      </button>
                    )}
                    {a.prescription && (a.prescription.diagnosis || a.prescription.medicines) && (
                      <button onClick={() => setRxTarget(a)} className="flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-2 text-xs font-extrabold text-violet-800 transition hover:bg-violet-600 hover:text-white">
                        <FileText className="h-3.5 w-3.5" /> Prescription
                      </button>
                    )}
                    {a.status === "Pending" && (
                      <button onClick={() => setCancelTarget(a)} className="flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-500 hover:text-white">
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </TableWrap>
        </Panel>

        </div>
        </>
      )}

      <ConfirmModal
        open={!!cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={cancel} busy={busy}
        title="Cancel this appointment?"
        message={cancelTarget ? `Your ${cancelTarget.mode} appointment with ${cancelTarget.doctorName || "the doctor"} on ${fmtDate(cancelTarget.date)} at ${fmtTime(cancelTarget.startTime)} will be cancelled and the slot released for other patients.` : ""}
        confirmLabel="Yes, cancel appointment"
      />

      <Modal open={!!rxTarget} onClose={() => setRxTarget(null)} title="Digital Prescription">
        {rxTarget && (
          <div className="list-stagger space-y-4">
            <div className="rounded-3xl bg-violet-50 px-5 py-4">
              <div className="font-extrabold text-[#171233]">{rxTarget.doctorName} · {rxTarget.department}</div>
              <div className="text-sm font-semibold text-[#6b5f96]">{fmtDate(rxTarget.date)} · {fmtTime(rxTarget.startTime)}{rxTarget.bookingRef ? ` · ${rxTarget.bookingRef}` : ""}</div>
            </div>
            {[
              { label: "Diagnosis", value: rxTarget.prescription?.diagnosis },
              { label: "Medicines", value: rxTarget.prescription?.medicines },
              { label: "Doctor's notes", value: rxTarget.prescription?.notes },
            ].filter((r) => r.value).map((r) => (
              <div key={r.label}>
                <h4 className="text-[12px] font-extrabold uppercase tracking-wider text-violet-700">{r.label}</h4>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-[#3b2d6b]">{r.value}</p>
              </div>
            ))}
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-xs font-bold leading-relaxed text-amber-700 ring-1 ring-amber-200">
              Follow the dosage exactly as prescribed. If symptoms worsen, contact your doctor or call 999 in an emergency.
            </p>
          </div>
        )}
      </Modal>

      <Modal open={!!joinTarget} onClose={() => setJoinTarget(null)} title="Online Consultation">
        {joinTarget && (
          <div className="text-center">
            <span className="mx-auto inline-flex rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 p-5 text-white shadow-lg"><Video className="h-10 w-10" /></span>
            <h3 className="font-display mt-5 text-xl font-extrabold text-[#171233]">{joinTarget.doctorName}</h3>
            <p className="mt-1.5 font-medium text-[#554a7d]">{fmtDate(joinTarget.date)} · {fmtTime(joinTarget.startTime)} · Online video consultation</p>
            <p className="mx-auto mt-4 max-w-sm rounded-3xl bg-violet-50 px-5 py-4 text-sm font-semibold leading-relaxed text-[#554a7d]">
              Your consultation room opens at the scheduled time. Please keep your reports and previous prescriptions ready, and sit in a quiet, well-lit place.
            </p>
            <p className="mt-6 rounded-full bg-violet-50 px-5 py-4 text-sm font-extrabold text-violet-800 ring-1 ring-violet-200">
              Your doctor will start the video room at {fmtTime(joinTarget.startTime)} — keep this page open.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
