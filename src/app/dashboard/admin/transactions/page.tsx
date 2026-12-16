"use client";
import { useEffect, useMemo, useState } from "react";
import { ReceiptText, Search, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Panel, StatCard, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { EmptyState, Spinner, StatusPill, inputCls } from "@/components/ui";
import { api, errMsg, fmtDate, taka } from "@/lib/api";
import type { Payment } from "@/lib/types";

export default function AdminTransactions() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    api("/api/admin/transactions?limit=100")
      .then((d) => setItems(listFrom<Payment>(d, "transactions").length ? listFrom<Payment>(d, "transactions") : listFrom<Payment>(d, "payments")))
      .catch((e) => toast.error(errMsg(e, "Could not load transactions.")))
      .finally(() => setLoading(false));
  }, []);

  // Server transaction status is Pending/Paid/Failed/Cancelled;
  // a Pending checkout is shown to admins as "Unpaid".
  const statusOf = (p: Payment) => { const s = p.status || p.paymentStatus || "Paid"; return s === "Pending" ? "Unpaid" : s; };
  const filtered = useMemo(() => items.filter((p) =>
    (!filter || statusOf(p) === filter) &&
    (!search || `${p.transactionId} ${p.doctorName || ""} ${p.bookingRef || ""}`.toLowerCase().includes(search.toLowerCase()))
  ), [items, search, filter]);

  const paid = items.filter((p) => statusOf(p) === "Paid");
  const unpaid = items.filter((p) => statusOf(p) === "Unpaid");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Transaction <span className="grad-text">Audit</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Full SSLCommerz audit trail — every Paid and Unpaid transaction.</p>
      </div>

      {loading ? <Spinner label="Loading transaction audit…" /> : (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <StatCard icon={<Wallet className="h-6 w-6" />} label="Collected (Paid)" value={taka(paid.reduce((s, p) => s + Number(p.amount || 0), 0))} sub={`${paid.length} successful payments`} tint="from-emerald-500 to-teal-500" />
            <StatCard icon={<ReceiptText className="h-6 w-6" />} label="Outstanding (Unpaid)" value={taka(unpaid.reduce((s, p) => s + Number(p.amount || 0), 0))} sub={`${unpaid.length} pending checkouts`} tint="from-rose-500 to-pink-500" delay={0.06} />
            <StatCard icon={<ReceiptText className="h-6 w-6" />} label="Total transactions" value={items.length} sub="All gateway attempts" tint="from-violet-600 to-purple-500" delay={0.12} />
          </div>

          <div className="card-shadow flex flex-wrap items-center gap-3 rounded-[1.75rem] bg-white p-4 ring-1 ring-violet-100">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-500" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction ID or booking ref…" className={`${inputCls} pl-11`} />
            </div>
            <div className="inline-flex rounded-full bg-violet-50 p-1 ring-1 ring-violet-200">
              {[["", "All"], ["Paid", "Paid"], ["Unpaid", "Unpaid"]].map(([value, label]) => (
                <button key={label} onClick={() => setFilter(value)}
                  className={`rounded-full px-4 py-2 text-[13px] font-extrabold transition ${filter === value ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow" : "text-violet-800"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={<ReceiptText className="h-7 w-7" />} title="No transactions found" sub="Gateway transactions will appear here for audit as patients check out." />
          ) : (
            <Panel title="Gateway transactions" sub="SSLCommerz sandbox & live collections">
              <TableWrap head={["Transaction ID", "Booking / Doctor", "Gateway", "Date", "Amount", "Status"]}>
                {filtered.map((p, i) => (
                  <tr key={p._id || p.transactionId || i} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                    <td className={`${tdCls} font-mono text-[13px] font-bold text-[#171233]`}>{p.transactionId}</td>
                    <td className={tdCls}>
                      <div className="font-extrabold text-[#171233]">{p.bookingRef || p.appointment?.bookingRef || "Consultation"}</div>
                      <div className="text-xs font-bold text-[#6b5f96]">{p.doctorName || p.appointment?.doctorName || ""}</div>
                    </td>
                    <td className={tdCls}>{p.gateway || "SSLCommerz"}{p.method ? <div className="text-xs font-bold text-[#6b5f96]">{p.method}</div> : null}</td>
                    <td className={tdCls}>{fmtDate(p.createdAt)}</td>
                    <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(p.amount)}</td>
                    <td className={tdCls}><StatusPill status={statusOf(p)} /></td>
                  </tr>
                ))}
              </TableWrap>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
