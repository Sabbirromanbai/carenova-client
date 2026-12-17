"use client";
import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { ConfirmModal, EmptyState, Modal, Spinner, StatusPill, inputCls, labelCls } from "@/components/ui";
import { api, errMsg, fmtDate, taka, fmtTime} from "@/lib/api";
import type { Slot } from "@/lib/types";

const empty = { date: "", startTime: "", endTime: "", fee: "", mode: "Online" };

export default function SchedulePage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Slot | null>(null);
  const [form, setForm] = useState(empty);
  const [deleteTarget, setDeleteTarget] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api("/api/slots/mine");
      setSlots(listFrom<Slot>(data, "slots").sort((a, b) => `${a.date}${fmtTime(a.startTime)}`.localeCompare(`${b.date}${b.startTime}`)));
    } catch (e) {
      toast.error(errMsg(e, "Could not load your slots."));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (s: Slot) => {
    setEditing(s);
    setForm({ date: s.date?.slice(0, 10) || "", startTime: s.startTime, endTime: s.endTime, fee: String(s.fee), mode: s.mode });
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) return toast.warning("Please choose a date for the slot.");
    if (form.date < new Date().toISOString().slice(0, 10)) return toast.warning("Slot date cannot be in the past.");
    if (!form.startTime.trim() || !form.endTime.trim()) return toast.warning("Please set start and end times.");
    if (!form.fee || Number(form.fee) <= 0) return toast.warning("Please set a valid consultation fee.");
    setBusy(true);
    const body = { date: form.date, startTime: form.startTime.trim(), endTime: form.endTime.trim(), fee: Number(form.fee), mode: form.mode };
    try {
      if (editing) {
        await api(`/api/slots/${editing._id}`, { method: "PATCH", body });
        toast.success("Slot updated successfully.");
      } else {
        await api("/api/slots", { method: "POST", body });
        toast.success("New consultation slot published.");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(errMsg(err, "Could not save the slot — it may collide with an existing slot."));
    } finally { setBusy(false); }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api(`/api/slots/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Slot deleted.");
      setDeleteTarget(null);
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Could not delete this slot."));
    } finally { setBusy(false); }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Schedule <span className="grad-text">&amp; Slots</span></h1>
          <p className="mt-1.5 font-medium text-[#554a7d]">Publish consultation slots — same-time collisions are blocked automatically.</p>
        </div>
        <button onClick={openCreate} className="grad-btn flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white">
          <Plus className="h-5 w-5" /> Add new slot
        </button>
      </div>

      {loading ? <Spinner label="Loading your schedule…" /> : slots.length === 0 ? (
        <EmptyState icon={<CalendarClock className="h-7 w-7" />} title="No slots published yet"
          sub="Create your first consultation slot so patients can book you. Mix Online and In-Person slots for maximum reach."
          action={<button onClick={openCreate} className="grad-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white"><Plus className="h-5 w-5" /> Create a slot</button>} />
      ) : (
        <Panel title={`Your slots (${slots.length})`} sub="Booked slots cannot be edited while a patient holds them">
          <TableWrap head={["Date", "Time", "Mode", "Fee", "Status", "Actions"]}>
            {slots.map((s) => (
              <tr key={s._id} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{fmtDate(s.date)}</td>
                <td className={tdCls}>{fmtTime(s.startTime)} – {fmtTime(s.endTime)}</td>
                <td className={tdCls}>{s.mode}</td>
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(s.fee)}</td>
                <td className={tdCls}><StatusPill status={s.status} /></td>
                <td className={tdCls}>
                  {s.status === "booked" ? (
                    <span className="text-xs font-bold text-[#6b5f96]">Locked by booking</span>
                  ) : (
                  <div className="flex gap-1.5">
                    <button onClick={() => openEdit(s)} className="flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-2 text-xs font-extrabold text-violet-800 transition hover:bg-violet-600 hover:text-white">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button onClick={() => setDeleteTarget(s)} className="flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-500 hover:text-white">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                  )}
                </td>
              </tr>
            ))}
          </TableWrap>
        </Panel>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit consultation slot" : "Add new consultation slot"}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className={labelCls}>Date *</label>
            <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={set("date")} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Start time *</label>
              <input type="time" value={form.startTime} onChange={set("startTime")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>End time *</label>
              <input type="time" value={form.endTime} onChange={set("endTime")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Fee (৳) *</label>
              <input type="number" min={0} value={form.fee} onChange={set("fee")} placeholder="1200" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mode *</label>
              <select value={form.mode} onChange={set("mode")} className={inputCls}>
                <option>Online</option>
                <option>In-Person</option>
              </select>
            </div>
          </div>
          <p className="rounded-2xl bg-violet-50 px-4 py-3 text-xs font-bold leading-relaxed text-[#554a7d]">
            Your doctor ID, name and clinic are attached automatically from your session. If another slot already exists at this date and time, CareNova will block the collision.
          </p>
          <button disabled={busy} className="grad-btn w-full rounded-full py-4 text-sm font-extrabold text-white disabled:opacity-60">
            {busy ? "Saving slot…" : editing ? "Save changes" : "Publish slot"}
          </button>
        </form>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={remove} busy={busy}
        title="Delete this slot?"
        message={deleteTarget ? `The ${deleteTarget.mode} slot on ${fmtDate(deleteTarget.date)} at ${fmtTime(deleteTarget.startTime)} will be removed from your public schedule.` : ""}
        confirmLabel="Yes, delete slot" />
    </div>
  );
}
