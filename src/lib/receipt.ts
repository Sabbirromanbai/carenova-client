import { jsPDF } from "jspdf";
import { fmtDate, fmtTime } from "./api";
import type { Appointment, Payment } from "./types";

export interface ReceiptData {
  appointment?: Appointment | null;
  payment?: Payment | null;
  transactionId?: string;
  patientName?: string;
  doctorBmdc?: string;
}

/** Generates a branded CareNova PDF consultation receipt/invoice. */
export function downloadReceipt({ appointment: a, payment: p, transactionId, patientName, doctorBmdc }: ReceiptData) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const fee = Number(p?.amount ?? a?.fee ?? 0);
  const txn = transactionId || p?.transactionId || "—";
  const paid = (p?.status || p?.paymentStatus || a?.paymentStatus || "Unpaid").toString();

  // Header band
  doc.setFillColor(30, 16, 64);
  doc.rect(0, 0, W, 42, "F");
  doc.setFillColor(236, 72, 153);
  doc.rect(0, 42, W, 2.2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("CareNova", 16, 20);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(216, 200, 255);
  doc.text("Smart Care. Better Health.  |  Specialist booking across Bangladesh", 16, 27);
  doc.text("Agrabad, Chattogram  |  Hotline: 09612-345678  |  support@carenova.health", 16, 33);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("CONSULTATION RECEIPT", W - 16, 20, { align: "right" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(216, 200, 255);
  doc.text(`Booking Ref: ${a?.bookingRef || "—"}`, W - 16, 27, { align: "right" });
  doc.text(`Transaction ID: ${txn}`, W - 16, 33, { align: "right" });

  let y = 58;
  const section = (title: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(109, 40, 217);
    doc.text(title, 16, y);
    doc.setDrawColor(233, 226, 255);
    doc.setLineWidth(0.6);
    doc.line(16, y + 2.5, W - 16, y + 2.5);
    y += 10;
  };
  const row = (label: string, value: string) => {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(107, 95, 150);
    doc.text(label, 16, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(23, 18, 51);
    doc.text(value || "—", 72, y);
    y += 7.5;
  };

  section("Appointment Details");
  row("Patient", patientName || a?.patientName || "—");
  row("Doctor", a?.doctorName || p?.doctorName || "—");
  if (doctorBmdc) row("BMDC Reg. No.", doctorBmdc);
  row("Department", a?.department || "—");
  row("Date", fmtDate(a?.date));
  row("Time", a ? `${fmtTime(a.startTime)}${a.endTime ? ` – ${fmtTime(a.endTime)}` : ""}` : "—");
  row("Mode", a?.mode || "—");
  row("Appointment status", a?.status || "—");

  y += 4;
  section("Fee Breakdown");
  row("Consultation fee", `BDT ${fee.toLocaleString("en-IN")}.00`);
  row("Platform service charge", "BDT 0.00");
  row("VAT (included)", "BDT 0.00");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(23, 18, 51);
  doc.text("Total paid", 16, y + 2);
  doc.setTextColor(109, 40, 217);
  doc.text(`BDT ${fee.toLocaleString("en-IN")}.00`, 72, y + 2);
  y += 14;

  section("Payment Confirmation");
  row("Payment status", paid);
  row("Gateway", p?.gateway || "—");
  row("Method", p?.method || "—");
  row("Transaction ID", txn);
  row("Paid on", p?.createdAt ? new Date(p.createdAt).toLocaleString("en-GB") : new Date().toLocaleString("en-GB"));

  // Paid stamp
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(1.1);
  doc.roundedRect(W - 62, y - 6, 46, 15, 3, 3);
  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(paid.toUpperCase(), W - 39, y + 4, { align: "center" });

  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(107, 95, 150);
  const note = doc.splitTextToSize(
    "This is a computer-generated receipt from CareNova and does not require a signature. Please arrive 10 minutes early for in-person visits, or join the online consultation from your CareNova dashboard at the scheduled time. For help, call 09612-345678. In an emergency, call 999.",
    W - 32
  );
  doc.text(note, 16, y);

  doc.save(`CareNova-Receipt-${a?.bookingRef || txn}.pdf`);
}
