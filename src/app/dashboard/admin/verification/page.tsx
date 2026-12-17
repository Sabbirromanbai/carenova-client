"use client";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Ban, CheckCircle2, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { Avatar, EmptyState, Spinner, StatusPill } from "@/components/ui";
import { api, errMsg, taka } from "@/lib/api";
import type { Doctor } from "@/lib/types";

export default function VerificationPage() {
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (status: "pending" | "all") => {
    setLoading(true);
    try {
      const data = await api(`/api/admin/doctors?status=${status}`);
      setDoctors(listFrom<Doctor>(data, "doctors"));
    } catch (e) {
      toast.error(errMsg(e, "Could not load doctor applications."));
      setDoctors([]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(tab); }, [tab, load]);

  const act = async (doc: Doctor, body: { verified?: boolean; status?: string }, success: string) => {
    setBusyId(doc._id);
    try {
      await api(`/api/admin/doctors/${doc._id}/verify`, { method: "PATCH", body });
      toast.success(success);
      await load(tab);
    } catch (e) {
      toast.error(errMsg(e, "Action failed. Please try again."));
    } finally { setBusyId(null); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Doctor <span className="grad-text">Verification</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Review BMDC credentials, approve specialists and control verified badges.</p>
      </div>

      <div className="inline-flex rounded-full bg-white p-1.5 shadow-sm ring-1 ring-violet-200">
        {([["pending", "Pending applications"], ["all", "All doctors"]] as const).map(([value, label]) => (
          <button key={value} onClick={() => setTab(value)}
            className={`rounded-full px-5 py-2.5 text-sm font-extrabold transition ${tab === value ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-lg" : "text-violet-800 hover:bg-violet-50"}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? <Spinner label="Loading doctor applications…" /> : doctors.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="h-7 w-7" />}
          title={tab === "pending" ? "No pending applications" : "No doctors registered yet"}
          sub={tab === "pending" ? "All doctor applications have been reviewed. New registrations will appear here for BMDC verification." : "Doctors who register on CareNova will appear here."} />
      ) : (
        <Panel title={`${tab === "pending" ? "Pending" : "All"} doctors (${doctors.length})`} sub="Verify BMDC number against the official register before approving">
          <TableWrap head={["Doctor", "Department", "BMDC / License", "Clinic", "Fee", "Status", "Actions"]}>
            {doctors.map((d) => (
              <tr key={d._id} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <Avatar name={d.name} image={d.image} size="h-11 w-11 text-sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-extrabold text-[#171233]">
                        {d.name} {d.verified && <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-cyan-600" />}
                      </div>
                      <div className="text-xs font-bold text-[#6b5f96]">{d.specialty || d.department} · {d.experience} yrs exp</div>
                    </div>
                  </div>
                </td>
                <td className={tdCls}>{d.department}</td>
                <td className={`${tdCls} font-mono text-[13px] font-bold text-[#171233]`}>
                  {d.bmdc || "—"}
                  {d.licenseDocUrl && (
                    <a href={d.licenseDocUrl} target="_blank" rel="noreferrer" className="mt-1 block font-sans text-xs font-extrabold text-violet-700 underline">
                      View license document
                    </a>
                  )}
                </td>
                <td className={tdCls}>{d.clinic}<div className="text-xs font-bold text-[#6b5f96]">{d.city}</div></td>
                <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(d.fee)}</td>
                <td className={tdCls}>
                  <div className="flex flex-col items-start gap-1.5">
                    <StatusPill status={d.status || (d.verified ? "approved" : "pending")} />
                    {d.verified && <span className="text-[11px] font-extrabold uppercase tracking-wide text-cyan-600">Verified badge on</span>}
                  </div>
                </td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1.5">
                    {d.status === "pending" && (
                      <button disabled={busyId === d._id} onClick={() => act(d, { verified: true, status: "approved" }, `${d.name} approved and verified.`)}
                        className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                    )}
                    {d.status === "pending" && (
                      <button disabled={busyId === d._id} onClick={() => act(d, { verified: false, status: "rejected" }, `${d.name}'s application rejected.`)}
                        className="flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-500 hover:text-white disabled:opacity-60">
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    )}
                    {d.status === "approved" && (
                      <>
                        <button disabled={busyId === d._id} onClick={() => act(d, { verified: !d.verified }, d.verified ? `Verified badge removed for ${d.name}.` : `Verified badge granted to ${d.name}.`)}
                          className="flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-2 text-xs font-extrabold text-violet-800 transition hover:bg-violet-600 hover:text-white disabled:opacity-60">
                          <BadgeCheck className="h-3.5 w-3.5" /> {d.verified ? "Remove badge" : "Grant badge"}
                        </button>
                        <button disabled={busyId === d._id} onClick={() => act(d, { verified: false, status: "suspended" }, `${d.name} suspended from the platform.`)}
                          className="flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-500 hover:text-white disabled:opacity-60">
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </button>
                      </>
                    )}
                    {(d.status === "suspended" || d.status === "rejected") && (
                      <button disabled={busyId === d._id} onClick={() => act(d, { verified: true, status: "approved" }, `${d.name} reactivated and verified.`)}
                        className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60">
                        <RotateCcw className="h-3.5 w-3.5" /> Reactivate
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </TableWrap>
        </Panel>
      )}
    </div>
  );
}
