"use client";
import { useEffect, useState } from "react";
import { api } from "./api";

export const FALLBACK_DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

/** Department names from the API (admin-managed), with safe fallback. */
export function useDepartmentNames(): string[] {
  const [names, setNames] = useState<string[]>(FALLBACK_DEPARTMENTS);
  useEffect(() => {
    api<{ departments: { name: string }[] }>("/api/departments", { auth: false })
      .then((d) => {
        const list = (d.departments || []).map((x) => x.name).filter(Boolean);
        if (list.length) setNames(list);
      })
      .catch(() => {});
  }, []);
  return names;
}
