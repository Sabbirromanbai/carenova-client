"use client";
import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Search } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { EmptyState, Spinner, StatusPill, inputCls } from "@/components/ui";
import { api, errMsg, fmtDate, taka, fmtTime} from "@/lib/api";
import type { Appointment } from "@/lib/types";

export default function AdminBookings() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({ limit: "100" });
    if (status) q.set("status", status);
    api(`/api/admin/bookings?${q.toString()}`)
      .then((d) => setItems(listFrom<Appointment>(d, "bookings").length ? listFrom<Appointment>(d, "bookings") : listFrom<Appointment>(d, "appointments")))
      .catch((e) => toast.error(errMsg(e, "Could not load bookings.")))
      .finally(() => setLoading(false));
  }, [status]);

  const filtered = useMemo(() => items.filter((a) =>
    (!status || a.status === status) &&
    (!search || `${a.patientName} ${a.doctorName} ${a.bookingRef} ${a.department}`.toLowerCase().includes(search.toLowerCase()))
  ), [items, search, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">All <span className="grad-text">Bookings</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Every appointment on the platform — patients, doctors, status and payment.</p>
      </div>

      <div className="card-shadow flex flex-wrap items-center gap-3 rounded-[1.75rem] bg-white p-4 ring-1 ring-violet-100">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, doctor or booking ref…" className={`${inputCls} pl-11`} />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} w-auto`}>
          <option value="">All statuses</option>
          {["Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="text-sm font-bold text-[#6b5f96]">{filtered.length} bookings</span>
      </div>

      {loading ? <Spinner label="Loading all bookings…" /> : filtered.length === 0 ? (
        <EmptyState icon={<CalendarClock className="h-7 w-7" />} title="No bookings found" sub="Bookings will appear here as patients reserve specialist slots." />
      ) : (
        <Panel title="Platform bookings" sub="Newest activity across all departments">
          <TableWrap head={["Booking", "Patient", "Doctor", "Date & Time", "Fee", "Status", "Payment"]}>
            {filtered.map((a) => (
              <tr key={a._id} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                <td className={`${tdCls} font-mono text-[13px] font-bold text-[#171233]`}>{a.bookingRef || a._id.slice(-8)}</td>
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{a.patientName || "Patient"}</td>
                <td className={tdCls}>{a.doctorName || "Doctor"}<div className="text-xs font-bold text-[#6b5f96]">{a.department}</div></td>
                <td className={tdCls}>{fmtDate(a.date)}<div className="text-xs font-bold text-[#6b5f96]">{fmtTime(a.startTime)} · {a.mode}</div></td>
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(a.fee)}</td>
                <td className={tdCls}><StatusPill status={a.status} /></td>
                <td className={tdCls}><StatusPill status={a.paymentStatus} /></td>
              </tr>
            ))}
          </TableWrap>
        </Panel>
      )}
    </div>
  );
}
