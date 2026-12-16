"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, LayoutDashboard, Save } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import ImageUpload from "@/components/ImageUpload";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Avatar, PageHero, Spinner, inputCls, labelCls } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import { dashboardPath, roleLabel, type User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function ProfilePage() {
  const { user, loading, setUser } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", bio: "", image: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      toast.info("Please login to view your profile.");
      router.push("/login?next=/profile");
    }
    if (user) setForm({ name: user.name || "", phone: user.phone || "", bio: user.bio || "", image: user.image || "" });
  }, [user, loading, router]);

  if (loading || !user) return (<main><Navbar /><div className="pt-36"><Spinner label="Loading your profile…" /></div></main>);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.warning("Your name cannot be empty.");
    if (form.phone.trim() && !/^(\+?880|0)1[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""))) {
      return toast.warning("Enter a valid mobile number (01XXXXXXXXX).");
    }
    setBusy(true);
    try {
      const data = await api<{ user: User }>("/api/auth/profile", {
        method: "PATCH",
        body: { name: form.name.trim(), phone: form.phone.trim(), bio: form.bio.trim(), image: form.image.trim() },
      });
      setUser(data.user || { ...user, ...form });
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(errMsg(err, "Could not update your profile."));
    } finally { setBusy(false); }
  };

  return (
    <main>
      <Navbar />
      <PageHero eyebrow="My Account" title={<>Profile <span className="grad-text">settings</span></>} sub="Keep your contact details and photo up to date so doctors and patients can reach you easily." />
      <section className="relative mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="card-shadow overflow-hidden rounded-[2rem] bg-white ring-1 ring-violet-100">
            <div className="relative bg-gradient-to-r from-blue-700 via-violet-700 to-pink-600 px-6 py-8 text-white sm:px-9">
              <div className="blob absolute -right-10 -top-16 h-48 w-48 rounded-full bg-pink-400/50" />
              <div className="relative flex flex-wrap items-center gap-5">
                <span className="relative">
                  <Avatar name={form.name || user.name} image={form.image || user.image} size="h-24 w-24 text-3xl" />
                  <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-2 text-violet-700 shadow-lg"><Camera className="h-4 w-4" /></span>
                </span>
                <div className="min-w-0">
                  <h2 className="font-display truncate text-3xl font-extrabold">{user.name}</h2>
                  <p className="font-semibold text-violet-200">{user.email}</p>
                  <span className="mt-2 inline-block rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide ring-1 ring-white/30">{roleLabel[user.role]} account</span>
                </div>
                <Link href={dashboardPath[user.role]} className="ml-auto flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-violet-800 shadow-xl transition hover:-translate-y-0.5">
                  <LayoutDashboard className="h-4.5 w-4.5" /> My Dashboard
                </Link>
              </div>
            </div>
            <form onSubmit={save} className="space-y-5 px-6 py-8 sm:px-9">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Phone number</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" className={inputCls} />
                </div>
              </div>
              <ImageUpload
                value={form.image}
                onChange={(url) => setForm((f) => ({ ...f, image: url }))}
                label="Profile photo"
              />
              <p className="-mt-2 text-xs font-semibold leading-relaxed text-[#6b5f96]">
                Upload a photo or paste an image link — your avatar updates instantly above. Remember to save changes.
              </p>
              <div>
                <label className={labelCls}>Bio</label>
                <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4}
                  placeholder={user.role === "operator" ? "Tell patients about your expertise, training and approach to care…" : "A short note about yourself and your health goals…"}
                  className={`${inputCls} resize-none`} />
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button disabled={busy} className="grad-btn flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white disabled:opacity-60">
                  {busy ? <span className="btn-spinner" aria-hidden /> : <Save className="h-4.5 w-4.5" />} {busy ? "Saving…" : "Save changes"}
                </button>
                <p className="text-xs font-semibold text-[#6b5f96]">Email and role are managed by CareNova admin for your security.</p>
              </div>
            </form>
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
