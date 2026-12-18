"use client";
import { useEffect, useState } from "react";
import { api } from "./api";
export interface PlatformStats { verifiedDoctors:number; departments:number; completedConsultations:number; averageRating:number|null; reviewCount:number; satisfactionPercent:number|null }
/** Real counts from GET /api/stats — null while loading (show "—", never invented numbers). */
export function useStats(): PlatformStats | null {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  useEffect(() => { api<PlatformStats>("/api/stats", { auth: false }).then(setStats).catch(() => {}); }, []);
  return stats;
}
