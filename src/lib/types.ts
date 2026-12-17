export type Role = "admin" | "operator" | "patient";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  image?: string;
  phone?: string;
  bio?: string;
  status?: string;
  createdAt?: string;
}

export interface Doctor {
  _id: string;
  userId?: string;
  name: string;
  department: string;
  specialty?: string;
  bmdc?: string;
  licenseDocUrl?: string;
  fee: number;
  clinic: string;
  city: string;
  image?: string;
  rating: number;
  reviews: number;
  experience: number;
  verified: boolean;
  bio?: string;
  nextSlot?: string;
  status?: string;
}

export interface Department {
  _id: string;
  name: string;
  description: string;
  icon?: string;
  doctorCount?: number;
}

export interface Slot {
  _id: string;
  doctorId?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "Online" | "In-Person" | string;
  status: string;
}

export interface Prescription {
  diagnosis?: string;
  medicines?: string;
  notes?: string;
}

export interface Appointment {
  _id: string;
  bookingRef?: string;
  patientName?: string;
  patientId?: string;
  doctorName?: string;
  doctorId?: string;
  department?: string;
  date: string;
  startTime: string;
  endTime?: string;
  mode: string;
  fee: number;
  status: "Pending" | "Confirmed" | "In-Progress" | "Completed" | "Cancelled" | string;
  paymentStatus: "Paid" | "Unpaid" | string;
  symptoms?: string;
  attendance?: string;
  history?: string;
  prescription?: Prescription;
  createdAt?: string;
}

export interface Payment {
  _id?: string;
  transactionId: string;
  appointmentId?: string;
  amount: number;
  status?: string;
  paymentStatus?: string;
  method?: string;
  gateway?: string;
  createdAt?: string;
  appointment?: Appointment;
  bookingRef?: string;
  doctorName?: string;
}

export const roleLabel: Record<Role, string> = {
  admin: "Admin",
  operator: "Doctor",
  patient: "Patient",
};

export const dashboardPath: Record<Role, string> = {
  admin: "/dashboard/admin",
  operator: "/dashboard/operator",
  patient: "/dashboard/patient",
};
