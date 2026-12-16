"use client";
import { useCallback, useEffect, useState } from "react";
import { Ban, ChevronLeft, ChevronRight, RotateCcw, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { Avatar, EmptyState, Spinner, StatusPill, inputCls } from "@/components/ui";
import { api, errMsg, fmtDate } from "@/lib/api";
import { roleLabel, type Role, type User } from "@/lib/types";

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (search) q.set("search", search);
    if (role) q.set("role", role);
    try {
      const data = await api<{ users: User[]; total?: number; pages?: number }>(`/api/admin/users?${q}`);
      setUsers(listFrom<User>(data, "users"));
      setTotal(data.total ?? listFrom<User>(data, "users").length);
      setPages(data.pages || 1);
    } catch (e) {
      toast.error(errMsg(e, "Could not load users."));
      setUsers([]);
    } finally { setLoading(false); }
  }, [page, search, role]);

  useEffect(() => { load(); }, [load]);

  const update = async (u: User, body: { role?: Role; status?: string }, success: string) => {
    setBusyId(u._id);
    try {
      await api(`/api/admin/users/${u._id}`, { method: "PATCH", body });
      toast.success(success);
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Could not update this user."));
    } finally { setBusyId(null); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">All <span className="grad-text">Users</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Manage roles and account status across the platform.</p>
      </div>

      <div className="card-shadow flex flex-wrap items-center gap-3 rounded-[1.75rem] bg-white p-4 ring-1 ring-violet-100">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-500" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email…" className={`${inputCls} pl-11`} />
        </div>
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className={`${inputCls} w-auto`}>
          <option value="">All roles</option>
          <option value="patient">Patient</option>
          <option value="operator">Doctor</option>
          <option value="admin">Admin</option>
        </select>
        <span className="text-sm font-bold text-[#6b5f96]">{total} users · page {page} of {pages}</span>
      </div>

      {loading ? <Spinner label="Loading users…" /> : users.length === 0 ? (
        <EmptyState icon={<Users className="h-7 w-7" />} title="No users found" sub="Try a different search or role filter." />
      ) : (
        <>
          <Panel title="Registered accounts" sub="Role changes take effect on the user's next login">
            <TableWrap head={["User", "Role", "Status", "Joined", "Actions"]}>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                  <td className={tdCls}>
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} image={u.image} size="h-11 w-11 text-sm" />
                      <div className="min-w-0">
                        <div className="font-extrabold text-[#171233]">{u.name}</div>
                        <div className="truncate text-xs font-bold text-[#6b5f96]">{u.email}{u.phone ? ` · ${u.phone}` : ""}</div>
                      </div>
                    </div>
                  </td>
                  <td className={tdCls}>
                    <select value={u.role} disabled={busyId === u._id}
                      onChange={(e) => update(u, { role: e.target.value as Role }, `${u.name} is now a ${roleLabel[e.target.value as Role]}.`)}
                      className="rounded-full bg-violet-50 px-3.5 py-2 text-xs font-extrabold text-violet-800 outline-none ring-1 ring-violet-200 transition focus:ring-2 focus:ring-violet-500">
                      <option value="patient">Patient</option>
                      <option value="operator">Doctor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className={tdCls}><StatusPill status={u.status || "active"} /></td>
                  <td className={tdCls}>{fmtDate(u.createdAt)}</td>
                  <td className={tdCls}>
                    {u.status === "suspended" ? (
                      <button disabled={busyId === u._id} onClick={() => update(u, { status: "active" }, `${u.name}'s account reactivated.`)}
                        className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60">
                        <RotateCcw className="h-3.5 w-3.5" /> Reactivate
                      </button>
                    ) : (
                      <button disabled={busyId === u._id} onClick={() => update(u, { status: "suspended" }, `${u.name}'s account suspended.`)}
                        className="flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-500 hover:text-white disabled:opacity-60">
                        <Ban className="h-3.5 w-3.5" /> Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </TableWrap>
          </Panel>
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="rounded-full bg-white p-3 text-violet-800 shadow-sm ring-1 ring-violet-200 transition enabled:hover:bg-violet-600 enabled:hover:text-white disabled:opacity-40"><ChevronLeft className="h-5 w-5" /></button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={`h-11 w-11 rounded-full text-sm font-extrabold transition ${p === page ? "bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-lg" : "bg-white text-violet-800 ring-1 ring-violet-200 hover:ring-violet-500"}`}>{p}</button>
              ))}
              <button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="rounded-full bg-white p-3 text-violet-800 shadow-sm ring-1 ring-violet-200 transition enabled:hover:bg-violet-600 enabled:hover:text-white disabled:opacity-40"><ChevronRight className="h-5 w-5" /></button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
