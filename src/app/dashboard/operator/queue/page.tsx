"use client";
import { useCallback, useEffect, useState } from "react";
import { FileText, Play, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { EmptyState, Modal, Spinner, StatusPill, inputCls, labelCls } from "@/components/ui";
import { api, errMsg, fmtDate, taka, fmtTime} from "@/lib/api";
import type { Appointment } from "@/lib/types";

export default function QueuePage() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [rx, setRx] = useState({ diagnosis: "", medicines: "", notes: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api("/api/appointments/queue");
      setItems(listFrom<Appointment>(data, "appointments"));
    } catch (e) {
      toast.error(errMsg(e, "Could not load your patient queue."));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const setStatus = async (a: Appointment, status: string) => {
    setActionBusy(a._id);
    try {
      await api(`/api/appointments/${a._id}/status`, { method: "PATCH", body: { status } });
      toast.success(status === "In-Progress" ? `Consultation started with ${a.patientName || "patient"}.` : `Appointment marked ${status}.`);
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Could not update appointment status."));
    } finally { setActionBusy(null); }
  };

  const setAttendance = async (a: Appointment, attendance: string) => {
    setActionBusy(a._id);
    try {
      await api(`/api/appointments/${a._id}/attendance`, { method: "PATCH", body: { attendance } });
      toast.success(`Attendance marked ${attendance} for ${a.patientName || "patient"}.`);
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Could not mark attendance."));
    } finally { setActionBusy(null); }
  };

  const downloadNotes = (a: Appointment) => {
    const lines = [
      "CareNova — Consultation Notes",
      `Booking: ${a.bookingRef || "-"}  Date: ${fmtDate(a.date)} ${fmtTime(a.startTime)} (${a.mode})`,
      `Patient: ${a.patientName || "Patient"}`,
      `Symptoms: ${a.symptoms || "-"}`,
      `History: ${a.history || "-"}`,
      `Diagnosis: ${a.prescription?.diagnosis || "-"}`,
      `Medicines: ${a.prescription?.medicines || "-"}`,
      `Notes: ${a.prescription?.notes || "-"}`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([lines], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `CareNova-Notes-${a.bookingRef || a._id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openRx = (a: Appointment) => {
    setRxTarget(a);
    setRx({
      diagnosis: a.prescription?.diagnosis || "",
      medicines: a.prescription?.medicines || "",
      notes: a.prescription?.notes || "",
    });
  };

  const saveRx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxTarget) return;
    if (!rx.diagnosis.trim()) return toast.warning("Please write the diagnosis.");
    if (!rx.medicines.trim()) return toast.warning("Please list the prescribed medicines.");
    setBusy(true);
    try {
      await api(`/api/appointments/${rxTarget._id}/prescription`, { method: "POST", body: rx });
      toast.success("Patient consultation & prescription saved.");
      setRxTarget(null);
      await load();
    } catch (err) {
      toast.error(errMsg(err, "Could not save the prescription."));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">My Patients <span className="grad-text">Queue</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Review symptoms and history, run consultations, and save digital prescriptions.</p>
      </div>

      {loading ? <Spinner label="Loading your patient queue…" /> : items.length === 0 ? (
        <EmptyState icon={<Stethoscope className="h-7 w-7" />} title="Queue is empty"
          sub="Patient bookings will appear here with their symptoms and medical history, ready for consultation." />
      ) : (
        <Panel title={`Patient queue (${items.length})`} sub="Flow: Confirmed (paid) → In-Progress → Completed with prescription">
          <TableWrap head={["Patient", "Symptoms & History", "Slot", "Fee", "Status", "Actions"]}>
            {items.map((a) => (
              <tr key={a._id} className="border-b border-violet-50 align-top transition hover:bg-violet-50/60">
                <td className={tdCls}>
                  <div className="font-extrabold text-[#171233]">{a.patientName || "Patient"}</div>
                  <div className="text-xs font-bold text-[#6b5f96]">{a.bookingRef || ""}</div>
                  <div className="mt-1.5"><StatusPill status={a.paymentStatus} /></div>
                </td>
                <td className={`${tdCls} max-w-[280px]`}>
                  <p className="font-semibold leading-snug text-[#3b2d6b]">{a.symptoms || "—"}</p>
                  {a.history && <p className="mt-1 text-xs font-semibold leading-snug text-[#6b5f96]">History: {a.history}</p>}
                </td>
                <td className={tdCls}>{fmtDate(a.date)}<div className="text-xs font-bold text-[#6b5f96]">{fmtTime(a.startTime)} · {a.mode}</div></td>
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(a.fee)}</td>
                <td className={tdCls}><StatusPill status={a.status} /></td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    {a.status === "Confirmed" && (
                      <button disabled={actionBusy === a._id} onClick={() => setStatus(a, "In-Progress")} className="flex items-center gap-1.5 rounded-full bg-cyan-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5">
                        <Play className="h-3.5 w-3.5" /> Start consult
                      </button>
                    )}
                    {(a.status === "In-Progress" || a.status === "Completed") && (
                      <button onClick={() => openRx(a)} className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5">
                        <FileText className="h-3.5 w-3.5" /> Consult &amp; Rx
                      </button>
                    )}
                    {a.status === "In-Progress" && (
                      <button disabled={actionBusy === a._id} onClick={() => setStatus(a, "Completed")} className="rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5">
                        Mark completed
                      </button>
                    )}
                    {(a.status === "Confirmed" || a.status === "In-Progress" || a.status === "Completed") && (
                      <>
                        <button disabled={actionBusy === a._id} onClick={() => setAttendance(a, "Present")} className={`rounded-full px-3.5 py-2 text-xs font-extrabold shadow transition hover:-translate-y-0.5 ${a.attendance === "Present" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"}`}>Present</button>
                        <button disabled={actionBusy === a._id} onClick={() => setAttendance(a, "Absent")} className={`rounded-full px-3.5 py-2 text-xs font-extrabold shadow transition hover:-translate-y-0.5 ${a.attendance === "Absent" ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-600 ring-1 ring-rose-200"}`}>Absent</button>
                      </>
                    )}
                    {a.prescription && (
                      <button onClick={() => downloadNotes(a)} className="rounded-full bg-violet-100 px-3.5 py-2 text-xs font-extrabold text-violet-800 transition hover:bg-violet-600 hover:text-white">Download notes</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </TableWrap>
        </Panel>
      )}

      <Modal open={!!rxTarget} onClose={() => setRxTarget(null)} title="Consultation & Digital Prescription" wide>
        {rxTarget && (
          <form onSubmit={saveRx} className="space-y-4">
            <div className="rounded-3xl bg-violet-50 px-5 py-4">
              <div className="font-extrabold text-[#171233]">{rxTarget.patientName || "Patient"} · {fmtDate(rxTarget.date)} · {fmtTime(rxTarget.startTime)} ({rxTarget.mode})</div>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#554a7d]"><b>Symptoms:</b> {rxTarget.symptoms || "—"}</p>
              {rxTarget.history && <p className="mt-1 text-sm font-semibold leading-relaxed text-[#554a7d]"><b>History:</b> {rxTarget.history}</p>}
            </div>
            <div>
              <label className={labelCls}>Diagnosis *</label>
              <textarea value={rx.diagnosis} onChange={(e) => setRx({ ...rx, diagnosis: e.target.value })} rows={2}
                placeholder="e.g. Acute migraine with aura; BP 130/85, no red flags" className={`${inputCls} resize-none`} />
            </div>
            <div>
              <label className={labelCls}>Medicines *</label>
              <textarea value={rx.medicines} onChange={(e) => setRx({ ...rx, medicines: e.target.value })} rows={3}
                placeholder={"e.g.\n1. Tab. Napa Extra 500mg — 1+0+1 after food, 5 days\n2. Tab. Sergel 20mg — 1+0+0 before breakfast, 14 days"}
                className={`${inputCls} resize-none`} />
            </div>
            <div>
              <label className={labelCls}>Notes &amp; advice</label>
              <textarea value={rx.notes} onChange={(e) => setRx({ ...rx, notes: e.target.value })} rows={2}
                placeholder="e.g. Rest, avoid bright screens, review after 2 weeks or earlier if vomiting persists" className={`${inputCls} resize-none`} />
            </div>
            <button disabled={busy} className="grad-btn w-full rounded-full py-4 text-sm font-extrabold text-white disabled:opacity-60">
              {busy ? "Saving prescription…" : "Save consultation & prescription"}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
