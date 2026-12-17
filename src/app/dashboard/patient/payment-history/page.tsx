"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { Panel, TableWrap, listFrom, tdCls } from "@/components/Dash";
import { EmptyState, Spinner, StatusPill } from "@/components/ui";
import { api, errMsg, fmtDate, taka } from "@/lib/api";
import { downloadReceipt } from "@/lib/receipt";
import type { Appointment, Payment } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

export default function PaymentHistory() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [p, a] = await Promise.all([
          api("/api/payments/mine"),
          api("/api/appointments/mine").catch(() => null),
        ]);
        setPayments(listFrom<Payment>(p, "transactions"));
        setAppointments(listFrom<Appointment>(a, "appointments"));
      } catch (e) {
        toast.error(errMsg(e, "Could not load your payment history."));
      } finally { setLoading(false); }
    })();
  }, []);

  const receiptFor = (p: Payment) => {
    const appt = p.appointment || appointments.find((x) => x._id === p.appointmentId) || null;
    downloadReceipt({ appointment: appt, payment: p, patientName: user?.name });
    toast.success("Your PDF receipt is downloading.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#171233] sm:text-4xl">Payment <span className="grad-text">History</span></h1>
        <p className="mt-1.5 font-medium text-[#554a7d]">Every transaction with downloadable PDF receipts for completed payments.</p>
      </div>

      {loading ? <Spinner label="Loading payment history…" /> : payments.length === 0 ? (
        <EmptyState icon={<ReceiptText className="h-7 w-7" />} title="No payments yet"
          sub="After you pay for a consultation, the transaction and its PDF receipt will appear here."
          action={<Link href="/find-specialists" className="grad-btn inline-block rounded-full px-7 py-3.5 text-sm font-extrabold text-white">Book a specialist</Link>} />
      ) : (
        <Panel title={`Transactions (${payments.length})`} sub="Paid receipts include doctor BMDC and fee breakdown">
          <TableWrap head={["Transaction ID", "Doctor / Booking", "Date", "Amount", "Status", "Receipt"]}>
            {payments.map((p, i) => {
              const appt = p.appointment || appointments.find((x) => x._id === p.appointmentId);
              const status = p.status || p.paymentStatus || "Pending";
              return (
                <tr key={p._id || p.transactionId || i} className="border-b border-violet-50 transition hover:bg-violet-50/60">
                  <td className={`${tdCls} font-mono text-[13px] font-bold text-[#171233]`}>{p.transactionId}</td>
                  <td className={tdCls}>
                    <div className="font-extrabold text-[#171233]">{appt?.doctorName || p.doctorName || "Consultation"}</div>
                    <div className="text-xs font-bold text-[#6b5f96]">{appt?.bookingRef || p.bookingRef || appt?.department || "CareNova booking"}</div>
                  </td>
                  <td className={tdCls}>{fmtDate(p.createdAt || appt?.date)}</td>
                  <td className={`${tdCls} font-extrabold text-[#171233]`}>{taka(p.amount)}</td>
                  <td className={tdCls}><StatusPill status={status} /></td>
                  <td className={tdCls}>
                    {status === "Paid" ? (
                      <button onClick={() => receiptFor(p)} className="flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-2 text-xs font-extrabold text-violet-800 transition hover:bg-violet-600 hover:text-white">
                        <Download className="h-3.5 w-3.5" /> PDF Receipt
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-[#6b5f96]">Receipt after payment</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </TableWrap>
        </Panel>
      )}
    </div>
  );
}
