"use client";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { BadgeCheck, Heart, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api, errMsg, taka } from "@/lib/api";
import type { Doctor } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { doctorPhoto, prettySlot } from "@/lib/data";

export default function DoctorCard({ doc, saved: savedInit = false, onUnsave }: { doc: Doctor; saved?: boolean; onUnsave?: (id: string) => void }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(savedInit);
  const [imgErr, setImgErr] = useState(false);

  const toggleSave = async () => {
    if (!user) { toast.info("Please login to save specialists to your wishlist."); return; }
    const next = !saved;
    setSaved(next);
    try {
      await api(`/api/wishlist/${doc._id}`, { method: next ? "POST" : "DELETE" });
      toast.success(next ? `${doc.name} saved to your specialists.` : `${doc.name} removed from saved specialists.`);
      if (!next) onUnsave?.(doc._id);
    } catch (e) {
      setSaved(!next);
      toast.error(errMsg(e, "Could not update your wishlist."));
    }
  };

  return (
    <motion.article whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className="card-shadow group flex h-full flex-col overflow-hidden rounded-[2rem] bg-white ring-1 ring-violet-100">
      <div className="relative h-56 shrink-0 overflow-hidden bg-gradient-to-br from-violet-600 to-pink-500">
        {doctorPhoto(doc.name, doc.image) && !imgErr ? (
          <Image src={doctorPhoto(doc.name, doc.image)!} alt={doc.name} fill sizes="(max-width:768px) 100vw, 33vw" onError={() => setImgErr(true)} className="object-cover object-top transition duration-700 group-hover:scale-110" />
        ) : (
          <div className="font-display flex h-full items-center justify-center text-6xl font-extrabold text-white/90">
            {doc.name.replace(/^Dr\.\s*/i, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1e1040]/80 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-violet-800 backdrop-blur">{doc.department}</span>
        <button onClick={toggleSave} aria-label={saved ? "Remove from saved" : "Save specialist"}
          className={`absolute right-4 top-4 rounded-full p-2.5 shadow-lg backdrop-blur transition hover:scale-110 ${saved ? "bg-gradient-to-br from-rose-500 to-pink-600 text-white" : "bg-white/90 text-violet-700"}`}>
          <motion.span key={String(saved)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="block"><Heart className={`h-4.5 w-4.5 ${saved ? "fill-current" : ""}`} /></motion.span>
        </button>
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
          <div className="min-w-0">
            <h3 className="font-display flex items-center gap-1.5 truncate text-lg font-extrabold leading-tight">
              {doc.name}
              {doc.verified && <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-cyan-300" />}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] font-semibold text-violet-100">
              <MapPin className="h-3.5 w-3.5 shrink-0" /> {doc.clinic}, {doc.city}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#171233]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{Number(doc.rating || 0).toFixed(1)}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-sm font-bold text-[#3b2d6b]">{doc.specialty || doc.department}</p>
        <div className="mt-1.5 flex items-center justify-between text-[13px] font-bold text-[#6b5f96]">
          <span>{doc.experience} yrs experience</span>
          <span>{doc.reviews} reviews</span>
        </div>
        {doc.nextSlot && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-violet-50 px-3.5 py-2.5 text-[13px] font-extrabold text-violet-800">
            <span className="heartbeat-dot h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            <span className="truncate">Next slot: {prettySlot(doc.nextSlot)}</span>
          </div>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a7fb5]">Consultation fee</div>
            <div className="font-display text-2xl font-extrabold text-[#171233]">{taka(doc.fee)}</div>
          </div>
          <Link href={`/doctors/${doc._id}`} className="grad-btn shrink-0 rounded-full px-5 py-3 text-sm font-extrabold text-white">View &amp; Book</Link>
        </div>
      </div>
    </motion.article>
  );
}
