"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, Stethoscope } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DoctorCard from "@/components/DoctorCard";
import Reveal from "@/components/Reveal";
import { EmptyState, PageHero, SkeletonCards, Spinner, inputCls, labelCls } from "@/components/ui";
import { api } from "@/lib/api";
import { cities, demoDoctors } from "@/lib/data";
import type { Doctor } from "@/lib/types";
import { useDepartmentNames } from "@/lib/departments";

const PAGE_SIZE = 9;

interface Filters { search: string; department: string; city: string; minFee: string; maxFee: string; sort: string; mode: string }

function localFilter(f: Filters, page: number): { doctors: Doctor[]; total: number; pages: number } {
  let list = demoDoctors.filter((d) =>
    (!f.search || `${d.name} ${d.department} ${d.specialty} ${d.clinic}`.toLowerCase().includes(f.search.toLowerCase())) &&
    (!f.department || d.department === f.department) &&
    (!f.city || d.city.toLowerCase() === f.city.toLowerCase()) &&
    (!f.minFee || d.fee >= Number(f.minFee)) &&
    (!f.maxFee || d.fee <= Number(f.maxFee))
  );
  if (f.sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
  if (f.sort === "feeAsc") list = [...list].sort((a, b) => a.fee - b.fee);
  if (f.sort === "feeDesc") list = [...list].sort((a, b) => b.fee - a.fee);
  if (f.sort === "experience") list = [...list].sort((a, b) => b.experience - a.experience);
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return { doctors: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total, pages };
}

function FindSpecialists() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>({
    search: params.get("search") || "",
    department: params.get("department") || "",
    city: params.get("city") || "",
    minFee: "", maxFee: "", sort: "rating", mode: params.get("mode") || "",
  });
  const [page, setPage] = useState(1);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const deptNames = useDepartmentNames();
  const requestId = useRef(0);

  const load = useCallback(async (f: Filters, p: number) => {
    const myId = ++requestId.current;
    setLoading(true);
    const q = new URLSearchParams({ page: String(p), limit: String(PAGE_SIZE), sort: f.sort });
    if (f.search) q.set("search", f.search);
    if (f.department) q.set("department", f.department);
    if (f.city) q.set("city", f.city);
    if (f.minFee) q.set("minFee", f.minFee);
    if (f.maxFee) q.set("maxFee", f.maxFee);
    if (f.mode) q.set("mode", f.mode);
    try {
      const data = await api<{ doctors: Doctor[]; total: number; pages: number }>(`/api/doctors?${q}`, { auth: false });
      if (requestId.current !== myId) return;
      setIsDemo(false);
      setDoctors(data.doctors || []);
      setTotal(data.total ?? data.doctors?.length ?? 0);
      setPages(data.pages || 1);
    } catch {
      if (requestId.current !== myId) return;
      setIsDemo(true);
      const local = localFilter(f, p);
      setDoctors(local.doctors); setTotal(local.total); setPages(local.pages);
    } finally {
      if (requestId.current === myId) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(filters, page), 300); // debounce typing
    return () => clearTimeout(t);
  }, [filters, page, load]);

  useEffect(() => {
    if (localStorage.getItem("carenova_token")) {
      api<{ doctors: Doctor[] }>("/api/wishlist")
        .then((d) => setSavedIds((d.doctors || []).map((x) => x._id)))
        .catch(() => {});
    }
  }, []);

  const set = (patch: Partial<Filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };
  const reset = () => { setFilters({ search: "", department: "", city: "", minFee: "", maxFee: "", sort: "rating", mode: "" }); setPage(1); };

  return (
    <main>
      <Navbar />
      <PageHero
        eyebrow="Verified Specialists"
        title={<>Find your <span className="grad-text">specialist</span></>}
        sub="Search BMDC-verified doctors by name, department, city and consultation fee. Transparent pricing, real reviews, real-time slots."
      />
      <section className="relative mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="card-shadow rounded-[2rem] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-[#171233]">
                <span className="float-slow rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 p-2 text-white"><SlidersHorizontal className="h-4.5 w-4.5" /></span>
                Search &amp; Filters
              </h2>
              <button onClick={reset} className="group flex items-center gap-1.5 rounded-full bg-violet-50 px-4 py-2 text-[13px] font-extrabold text-violet-800 ring-1 ring-violet-200 transition hover:bg-violet-600 hover:text-white">
                <RotateCcw className="h-3.5 w-3.5 transition duration-500 group-hover:-rotate-180" /> Reset
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
              <div className="sm:col-span-2">
                <label className={labelCls}>Search doctor / specialty</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-500" />
                  <input value={filters.search} onChange={(e) => set({ search: e.target.value })} placeholder="e.g. cardiology, Dr. Farhana…" className={`${inputCls} pl-11`} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Department</label>
                <select value={filters.department} onChange={(e) => set({ department: e.target.value })} className={inputCls}>
                  <option value="">All departments</option>
                  {deptNames.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>City</label>
                <select value={filters.city} onChange={(e) => set({ city: e.target.value })} className={inputCls}>
                  <option value="">All cities</option>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Min fee ৳</label>
                  <input type="number" min={0} value={filters.minFee} onChange={(e) => set({ minFee: e.target.value })} placeholder="500" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Max fee ৳</label>
                  <input type="number" min={0} value={filters.maxFee} onChange={(e) => set({ maxFee: e.target.value })} placeholder="2000" className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Mode</label>
                <select value={filters.mode} onChange={(e) => set({ mode: e.target.value })} className={inputCls}>
                  <option value="">Online + Visit</option>
                  <option value="Online">Online only</option>
                  <option value="In-Person">In-person only</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Sort by</label>
                <select value={filters.sort} onChange={(e) => set({ sort: e.target.value })} className={inputCls}>
                  <option value="rating">Top rated</option>
                  <option value="feeAsc">Fee: low to high</option>
                  <option value="feeDesc">Fee: high to low</option>
                  <option value="experience">Most experienced</option>
                </select>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm font-bold text-[#554a7d]">
            <motion.span key={total} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-display inline-block text-lg font-extrabold text-[#171233]">{total}</motion.span> specialist{total === 1 ? "" : "s"} found
            {filters.department && <> in <span className="text-violet-700">{filters.department}</span></>}
            {filters.city && <> · <span className="text-violet-700">{filters.city}</span></>}
          </p>
          <p className="hidden text-sm font-bold text-[#6b5f96] sm:block">Page {page} of {pages}</p>
        </div>
        {filters.minFee && filters.maxFee && Number(filters.minFee) > Number(filters.maxFee) && (
          <p className="mt-2 text-sm font-bold text-rose-600">Min fee is higher than max fee — please adjust the range.</p>
        )}
        {isDemo && !loading && (
          <p className="mt-3 inline-flex rounded-full bg-amber-50 px-4 py-2 text-[13px] font-bold text-amber-700 ring-1 ring-amber-200">
            Showing sample specialists while the server wakes up — booking opens when live data loads.
          </p>
        )}
        <div className="hidden">
        </div>

        {loading ? (
          <SkeletonCards />
        ) : doctors.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<Stethoscope className="h-7 w-7" />}
              title="No specialists match your filters"
              sub="Try widening the fee range, choosing another city, or clearing the department filter. New verified doctors join CareNova every week."
              action={<button onClick={reset} className="grad-btn rounded-full px-6 py-3 text-sm font-extrabold text-white">Clear all filters</button>}
            />
          </div>
        ) : (
          <motion.div layout className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc, i) => (
              <motion.div key={doc._id} layout initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.55, delay: (i % 6) * 0.06, ease: [0.22, 1, 0.36, 1] }} className="h-full">
                <DoctorCard doc={doc} saved={savedIds.includes(doc._id)} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {pages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page"
              className="rounded-full bg-white p-3 text-violet-800 shadow-sm ring-1 ring-violet-200 transition enabled:hover:bg-violet-600 enabled:hover:text-white disabled:opacity-40">
              <ChevronLeft className="h-5 w-5" />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className={`h-11 w-11 rounded-full text-sm font-extrabold transition hover:-translate-y-0.5 ${p === page ? "scale-110 " : ""}${p === page ? "bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-lg" : "bg-white text-violet-800 ring-1 ring-violet-200 hover:ring-violet-500"}`}>
                {p}
              </button>
            ))}
            <button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page"
              className="rounded-full bg-white p-3 text-violet-800 shadow-sm ring-1 ring-violet-200 transition enabled:hover:bg-violet-600 enabled:hover:text-white disabled:opacity-40">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Spinner label="Loading specialists…" />}>
      <FindSpecialists />
    </Suspense>
  );
}
