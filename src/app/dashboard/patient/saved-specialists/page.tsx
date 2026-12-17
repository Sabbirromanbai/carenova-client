"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Search } from "lucide-react";
import { toast } from "sonner";
import DoctorCard from "@/components/DoctorCard";
import { listFrom } from "@/components/Dash";
import { EmptyState, Spinner } from "@/components/ui";
import { api, errMsg } from "@/lib/api";
import type { Doctor } from "@/lib/types";

export default function SavedSpecialists() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/wishlist")
      .then((d) => setDoctors(listFrom<Doctor>(d, "doctors")))
      .catch((e) => toast.error(errMsg(e, "Could not load your saved specialists.")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Saved <span className="grad-text">Specialists</span></h1>
          <p className="mt-1.5 font-medium text-[#554a7d]">Your bookmarked doctors — tap the heart on any profile to save or remove.</p>
        </div>
        <Link href="/find-specialists" className="grad-btn flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white">
          <Search className="h-4.5 w-4.5" /> Discover more doctors
        </Link>
      </div>

      {loading ? <Spinner label="Loading saved specialists…" /> : doctors.length === 0 ? (
        <EmptyState icon={<Heart className="h-7 w-7" />} title="No saved specialists yet"
          sub="Tap the heart icon on any doctor card to bookmark them here for quick rebooking — perfect for follow-up visits."
          action={<Link href="/find-specialists" className="grad-btn inline-block rounded-full px-7 py-3.5 text-sm font-extrabold text-white">Browse specialists</Link>} />
      ) : (
        <div className="list-stagger grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {doctors.map((doc, i) => (
            <motion.div key={doc._id} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: (i % 3) * 0.07 }} className="h-full">
              <DoctorCard doc={doc} saved onUnsave={(id) => setDoctors((d) => d.filter((x) => x._id !== id))} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
