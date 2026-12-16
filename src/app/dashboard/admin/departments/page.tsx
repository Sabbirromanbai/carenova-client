"use client";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Baby, Bone, Brain, HeartPulse, Pencil, Plus, Sparkles, Stethoscope, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { listFrom } from "@/components/Dash";
import { ConfirmModal, EmptyState, Modal, Spinner, inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import type { Department } from "@/lib/types";

const icons: Record<string, React.ElementType> = { HeartPulse, Brain, Baby, Sparkles, Bone, Stethoscope };
const iconNames = Object.keys(icons);
const tints = ["from-rose-500 to-pink-500", "from-violet-600 to-purple-500", "from-amber-500 to-orange-500", "from-fuchsia-500 to-pink-500", "from-blue-600 to-cyan-500", "from-emerald-500 to-teal-500"];

export default function AdminDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState({ name: "", description: "", icon: "Stethoscope" });
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api("/api/departments", { auth: false });
      setDepartments(listFrom<Department>(data, "departments"));
    } catch (e) {
      toast.error(errMsg(e, "Could not load departments."));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm({ name: "", description: "", icon: "Stethoscope" }); setModalOpen(true); };
  const openEdit = (d: Department) => { setEditing(d); setForm({ name: d.name, description: d.description, icon: d.icon || "Stethoscope" }); setModalOpen(true); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.warning("Department name is required.");
    if (!form.description.trim()) return toast.warning("Please add a short description.");
    setBusy(true);
    try {
      if (editing) {
        await api(`/api/admin/departments/${editing._id}`, { method: "PATCH", body: form });
        toast.success(`${form.name} department updated.`);
      } else {
        await api("/api/admin/departments", { method: "POST", body: form });
        toast.success(`${form.name} department created.`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(errMsg(err, "Could not save the department."));
    } finally { setBusy(false); }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api(`/api/admin/departments/${deleteTarget._id}`, { method: "DELETE" });
      toast.success(`${deleteTarget.name} department deleted.`);
      setDeleteTarget(null);
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Could not delete this department."));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Departments <span className="grad-text">Manager</span></h1>
          <p className="mt-1.5 font-medium text-[#554a7d]">Create, edit and remove medical departments shown across CareNova.</p>
        </div>
        <button onClick={openCreate} className="grad-btn flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white">
          <Plus className="h-5 w-5" /> Add department
        </button>
      </div>

      {loading ? <Spinner label="Loading departments…" /> : departments.length === 0 ? (
        <EmptyState icon={<Stethoscope className="h-7 w-7" />} title="No departments yet"
          sub="Create your first department so doctors can register under it and patients can browse by specialty."
          action={<button onClick={openCreate} className="grad-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white"><Plus className="h-5 w-5" /> Add department</button>} />
      ) : (
        <div className="list-stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((d, i) => {
            const Icon = icons[d.icon || ""] || Stethoscope;
            return (
              <motion.div key={d._id} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: (i % 3) * 0.06 }}
                whileHover={{ y: -6 }} className="card-shadow flex h-full flex-col rounded-[1.75rem] bg-white p-6 ring-1 ring-violet-100">
                <div className="flex items-start justify-between">
                  <span className={`rounded-3xl bg-gradient-to-br ${tints[i % tints.length]} p-3.5 text-white shadow-lg`}><Icon className="h-6 w-6" /></span>
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700">{d.doctorCount ?? 0} Doctors</span>
                </div>
                <h3 className="font-display mt-4 text-xl font-extrabold text-[#171233]">{d.name}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#554a7d]">{d.description}</p>
                <div className="mt-5 flex gap-2">
                  <button onClick={() => openEdit(d)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-violet-100 py-2.5 text-xs font-extrabold text-violet-800 transition hover:bg-violet-600 hover:text-white">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button onClick={() => setDeleteTarget(d)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-rose-50 py-2.5 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-500 hover:text-white">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit department" : "Add new department"}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className={labelCls}>Department name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Gynecology" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Description *</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              placeholder="What conditions does this department treat?" className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className={labelCls}>Icon</label>
            <div className="flex flex-wrap gap-2">
              {iconNames.map((name) => {
                const Icon = icons[name];
                return (
                  <button key={name} type="button" onClick={() => setForm({ ...form, icon: name })} aria-label={name}
                    className={`rounded-2xl p-3 transition ${form.icon === name ? "bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-lg" : "bg-violet-50 text-violet-700 ring-1 ring-violet-200 hover:ring-violet-500"}`}>
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })}
            </div>
          </div>
          <button disabled={busy} className="grad-btn w-full rounded-full py-4 text-sm font-extrabold text-white disabled:opacity-60">
            {busy ? "Saving…" : editing ? "Save changes" : "Create department"}
          </button>
        </form>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={remove} busy={busy}
        title="Delete this department?"
        message={deleteTarget ? `The ${deleteTarget.name} department will be removed from browsing and doctor registration. Existing doctors keep their profiles.` : ""}
        confirmLabel="Yes, delete department" />
    </div>
  );
}
