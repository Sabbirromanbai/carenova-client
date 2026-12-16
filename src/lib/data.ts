export const departments = [
  { name: "Cardiology", doctors: 48, desc: "Heart, blood pressure & chest pain care by senior cardiologists.", icon: "HeartPulse", tint: "from-rose-500 to-pink-500", soft: "bg-rose-50 text-rose-600" },
  { name: "Neurology", doctors: 36, desc: "Migraine, stroke, epilepsy and nerve disorder treatment.", icon: "Brain", tint: "from-violet-600 to-purple-500", soft: "bg-violet-50 text-violet-700" },
  { name: "Pediatrics", doctors: 52, desc: "Gentle child health, vaccination and growth monitoring.", icon: "Baby", tint: "from-amber-500 to-orange-500", soft: "bg-amber-50 text-amber-600" },
  { name: "Dermatology", doctors: 41, desc: "Skin, hair and allergy care with modern treatment plans.", icon: "Sparkles", tint: "from-fuchsia-500 to-pink-500", soft: "bg-fuchsia-50 text-fuchsia-600" },
  { name: "Orthopedics", doctors: 33, desc: "Bone, joint, back pain and sports injury recovery.", icon: "Bone", tint: "from-blue-600 to-cyan-500", soft: "bg-blue-50 text-blue-600" },
  { name: "General Medicine", doctors: 87, desc: "Fever, diabetes, thyroid and everyday health concerns.", icon: "Stethoscope", tint: "from-emerald-500 to-teal-500", soft: "bg-emerald-50 text-emerald-600" },
];
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
export const doctors = [
  { name: "Dr. Farhana Rahman", dept: "Cardiology", clinic: "Evercare Hospital", city: "Dhaka", fee: 1500, rating: 4.9, reviews: 412, exp: 14, slot: "Today, 6:30 PM", photo: img("photo-1559839734-2b71ea197ec2") },
  { name: "Dr. Tanvir Hasan", dept: "Neurology", clinic: "Chattogram Medical College", city: "Chattogram", fee: 1200, rating: 4.8, reviews: 286, exp: 11, slot: "Tomorrow, 10:00 AM", photo: img("photo-1612349317150-e413f6a5b16d") },
  { name: "Dr. Nusrat Jahan", dept: "Pediatrics", clinic: "Imperial Hospital", city: "Chattogram", fee: 1000, rating: 5.0, reviews: 529, exp: 9, slot: "Today, 4:00 PM", photo: img("photo-1594824476967-48c8b964273f") },
  { name: "Dr. Ariful Islam", dept: "Orthopedics", clinic: "Square Hospital", city: "Dhaka", fee: 1300, rating: 4.9, reviews: 198, exp: 12, slot: "Tomorrow, 7:15 PM", photo: img("photo-1622253692010-333f2da6031d") },
  { name: "Dr. Sadia Afrin", dept: "General Medicine", clinic: "United Hospital", city: "Dhaka", fee: 800, rating: 4.8, reviews: 664, exp: 8, slot: "Today, 8:00 PM", photo: img("photo-1582750433449-648ed127bb54") },
  { name: "Dr. Mahmudul Karim", dept: "Dermatology", clinic: "Sylhet MAG Osmani Medical", city: "Sylhet", fee: 900, rating: 4.7, reviews: 173, exp: 10, slot: "Fri, 11:30 AM", photo: img("photo-1666214280557-f1b5022eb634") },
];
export const testimonials = [
  { name: "Rahima Khatun", place: "Chattogram", text: "My father's cardiology appointment was booked in two minutes. The doctor saw his reports online and the prescription came the same evening. No hospital queue, no hassle.", stars: 5 },
  { name: "Imran Chowdhury", place: "Dhaka", text: "The AI assistant understood my migraine symptoms and sent me to a neurologist directly. Slot, payment, reminder — everything just worked.", stars: 5 },
  { name: "Sharmin Akter", place: "Sylhet", text: "As a new mother, finding a trusted pediatrician at night felt impossible. CareNova showed verified doctors with real reviews and I booked instantly.", stars: 5 },
  { name: "Abdul Kader", place: "Khulna", text: "Payment by bKash through SSLCommerz, digital receipt on my phone, and the doctor joined the video call right on time. This is how healthcare should feel.", stars: 5 },
];

/* ------------------------------------------------------------------ */
/* Rich demo data — used as graceful fallback when the API is offline  */
/* so public pages never look broken on the deployed site.             */
/* ------------------------------------------------------------------ */
import type { Department, Doctor, Slot } from "./types";

export const cities = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Cumilla", "Narayanganj"];

export const demoDepartments: Department[] = departments.map((d, i) => ({
  _id: `dept-${i + 1}`,
  name: d.name,
  description: d.desc,
  icon: d.icon,
  doctorCount: d.doctors,
}));

const bio = (name: string, dept: string, clinic: string, exp: number) =>
  `${name} is a BMDC-registered ${dept.toLowerCase()} specialist with ${exp} years of clinical experience at ${clinic}. Known for patient-first consultations in Bangla and English, clear treatment plans, and careful follow-up for chronic conditions.`;

export const demoDoctors: Doctor[] = [
  { _id: "demo-1", name: "Dr. Farhana Rahman", department: "Cardiology", specialty: "Interventional Cardiologist", bmdc: "A-48213", fee: 1500, clinic: "Evercare Hospital", city: "Dhaka", image: img("photo-1559839734-2b71ea197ec2"), rating: 4.9, reviews: 412, experience: 14, verified: true, nextSlot: "Today, 6:30 PM", bio: bio("Dr. Farhana Rahman", "Cardiology", "Evercare Hospital", 14) },
  { _id: "demo-2", name: "Dr. Tanvir Hasan", department: "Neurology", specialty: "Neurologist & Stroke Specialist", bmdc: "A-51987", fee: 1200, clinic: "Chattogram Medical College", city: "Chattogram", image: img("photo-1612349317150-e413f6a5b16d"), rating: 4.8, reviews: 286, experience: 11, verified: true, nextSlot: "Tomorrow, 10:00 AM", bio: bio("Dr. Tanvir Hasan", "Neurology", "Chattogram Medical College", 11) },
  { _id: "demo-3", name: "Dr. Nusrat Jahan", department: "Pediatrics", specialty: "Child Health Specialist", bmdc: "A-60341", fee: 1000, clinic: "Imperial Hospital", city: "Chattogram", image: img("photo-1594824476967-48c8b964273f"), rating: 5.0, reviews: 529, experience: 9, verified: true, nextSlot: "Today, 4:00 PM", bio: bio("Dr. Nusrat Jahan", "Pediatrics", "Imperial Hospital", 9) },
  { _id: "demo-4", name: "Dr. Ariful Islam", department: "Orthopedics", specialty: "Orthopedic & Trauma Surgeon", bmdc: "A-44720", fee: 1300, clinic: "Square Hospital", city: "Dhaka", image: img("photo-1622253692010-333f2da6031d"), rating: 4.9, reviews: 198, experience: 12, verified: true, nextSlot: "Tomorrow, 7:15 PM", bio: bio("Dr. Ariful Islam", "Orthopedics", "Square Hospital", 12) },
  { _id: "demo-5", name: "Dr. Sadia Afrin", department: "General Medicine", specialty: "Internal Medicine Specialist", bmdc: "A-61208", fee: 800, clinic: "United Hospital", city: "Dhaka", image: img("photo-1582750433449-648ed127bb54"), rating: 4.8, reviews: 664, experience: 8, verified: true, nextSlot: "Today, 8:00 PM", bio: bio("Dr. Sadia Afrin", "General Medicine", "United Hospital", 8) },
  { _id: "demo-6", name: "Dr. Mahmudul Karim", department: "Dermatology", specialty: "Skin, Hair & Allergy Specialist", bmdc: "A-39854", fee: 900, clinic: "Sylhet MAG Osmani Medical", city: "Sylhet", image: img("photo-1666214280557-f1b5022eb634"), rating: 4.7, reviews: 173, experience: 10, verified: true, nextSlot: "Fri, 11:30 AM", bio: bio("Dr. Mahmudul Karim", "Dermatology", "Sylhet MAG Osmani Medical", 10) },
  { _id: "demo-7", name: "Dr. Kamrul Hasan", department: "Cardiology", specialty: "Clinical Cardiologist", bmdc: "A-35619", fee: 1100, clinic: "Khulna Medical College", city: "Khulna", image: img("photo-1638202993928-7267aad84c31"), rating: 4.7, reviews: 241, experience: 13, verified: true, nextSlot: "Tomorrow, 5:00 PM", bio: bio("Dr. Kamrul Hasan", "Cardiology", "Khulna Medical College", 13) },
  { _id: "demo-8", name: "Dr. Priya Das", department: "Dermatology", specialty: "Cosmetic Dermatologist", bmdc: "A-67432", fee: 1200, clinic: "Labaid Specialized Hospital", city: "Dhaka", image: img("photo-1651008376811-b90baee60c1f"), rating: 4.9, reviews: 358, experience: 7, verified: true, nextSlot: "Today, 7:00 PM", bio: bio("Dr. Priya Das", "Dermatology", "Labaid Specialized Hospital", 7) },
  { _id: "demo-9", name: "Dr. Rezaul Karim", department: "General Medicine", specialty: "Diabetes & Thyroid Specialist", bmdc: "A-29176", fee: 700, clinic: "Rajshahi Medical College", city: "Rajshahi", image: img("photo-1537368910025-700350fe46c7"), rating: 4.6, reviews: 489, experience: 16, verified: true, nextSlot: "Tomorrow, 9:00 AM", bio: bio("Dr. Rezaul Karim", "General Medicine", "Rajshahi Medical College", 16) },
  { _id: "demo-10", name: "Dr. Farzana Islam", department: "Pediatrics", specialty: "Neonatologist", bmdc: "A-58743", fee: 1100, clinic: "Dhaka Shishu Hospital", city: "Dhaka", image: img("photo-1631217868264-e5b90bb7e133"), rating: 4.9, reviews: 302, experience: 10, verified: true, nextSlot: "Today, 5:30 PM", bio: bio("Dr. Farzana Islam", "Pediatrics", "Dhaka Shishu Hospital", 10) },
  { _id: "demo-11", name: "Dr. Ashraful Alam", department: "Neurology", specialty: "Epilepsy & Headache Specialist", bmdc: "A-43098", fee: 1000, clinic: "North East Medical College", city: "Sylhet", image: img("photo-1579684385127-1ef15d508118"), rating: 4.8, reviews: 214, experience: 9, verified: true, nextSlot: "Sat, 12:00 PM", bio: bio("Dr. Ashraful Alam", "Neurology", "North East Medical College", 9) },
  { _id: "demo-12", name: "Dr. Nasrin Sultana", department: "Orthopedics", specialty: "Joint Replacement Surgeon", bmdc: "A-51267", fee: 1400, clinic: "Parkview Hospital", city: "Chattogram", image: img("photo-1584515933487-779824d29309"), rating: 4.8, reviews: 167, experience: 12, verified: true, nextSlot: "Tomorrow, 6:00 PM", bio: bio("Dr. Nasrin Sultana", "Orthopedics", "Parkview Hospital", 12) },
];

export function demoSlots(doctor: Doctor): Slot[] {
  const slots: Slot[] = [];
  const times: [string, string][] = [["10:00 AM", "10:30 AM"], ["11:00 AM", "11:30 AM"], ["4:00 PM", "4:30 PM"], ["6:30 PM", "7:00 PM"], ["8:00 PM", "8:30 PM"]];
  for (let d = 0; d < 4; d++) {
    const date = new Date();
    date.setDate(date.getDate() + d);
    times.forEach(([startTime, endTime], i) => {
      slots.push({
        _id: `demo-slot-${doctor._id}-${d}-${i}`,
        date: date.toISOString().slice(0, 10),
        startTime, endTime,
        fee: doctor.fee,
        mode: i % 2 === 0 ? "Online" : "In-Person",
        status: (d + i) % 4 === 3 ? "Booked" : "Available",
      });
    });
  }
  return slots;
}

export const clinics = [
  { name: "Evercare Hospital", city: "Dhaka", area: "Bashundhara R/A", doctors: 64, rating: 4.8, specialties: ["Cardiology", "Neurology", "Orthopedics"], image: img("photo-1586773860418-d37222d8fce3") },
  { name: "Imperial Hospital", city: "Chattogram", area: "Pahartali", doctors: 47, rating: 4.7, specialties: ["Pediatrics", "General Medicine", "Cardiology"], image: img("photo-1519494026892-80bbd2d6fd0d") },
  { name: "Square Hospital", city: "Dhaka", area: "Panthapath", doctors: 58, rating: 4.8, specialties: ["Orthopedics", "Dermatology", "Neurology"], image: img("photo-1551601651-2a8555f1a136") },
  { name: "United Hospital", city: "Dhaka", area: "Gulshan", doctors: 52, rating: 4.7, specialties: ["General Medicine", "Cardiology", "Pediatrics"], image: img("photo-1516549655169-df83a0774514") },
  { name: "Parkview Hospital", city: "Chattogram", area: "Catalganj", doctors: 39, rating: 4.6, specialties: ["Orthopedics", "General Medicine", "Dermatology"], image: img("photo-1666886573230-2b730505f4c9") },
  { name: "North East Medical College", city: "Sylhet", area: "South Surma", doctors: 34, rating: 4.6, specialties: ["Neurology", "Pediatrics", "General Medicine"], image: img("photo-1576091160399-112ba8d25d1d") },
];

export const faqs = [
  { q: "How do I book an appointment on CareNova?", a: "Search for a specialist by department, city or fee, open the doctor's profile, pick an available slot, describe your symptoms briefly, and pay securely through SSLCommerz (bKash, Nagad, Rocket or card). You get an instant booking reference and digital receipt." },
  { q: "Are the doctors on CareNova verified?", a: "Yes. Every doctor is checked against their BMDC registration number and clinic affiliation by our admin team before their profile goes live. Verified doctors carry the violet Verified badge." },
  { q: "Can I consult a doctor online from home?", a: "Absolutely. Slots marked Online are video consultations — after payment and confirmation, a Join button appears in your dashboard at appointment time. In-Person slots are at the doctor's clinic." },
  { q: "What payment methods are accepted?", a: "We accept bKash, Nagad, Rocket, and all major debit/credit cards through SSLCommerz, Bangladesh's leading payment gateway. Your payment details never touch our servers." },
  { q: "Can I cancel or reschedule my appointment?", a: "You can cancel a Pending appointment anytime from your patient dashboard. For confirmed appointments, contact our hotline at 09612-345678 and we will help you reschedule with the doctor." },
  { q: "Is the AI Health Assistant a replacement for a doctor?", a: "No. Nova AI only triages your symptoms and recommends the right department and specialists. It does not diagnose or prescribe. In an emergency, always call 999 first." },
  { q: "I am a doctor. How do I join CareNova?", a: "Register with the Doctor / Specialist role, add your department, BMDC number, clinic and fee. Our admin team verifies your credentials, then you can publish slots and manage your patient queue from your dashboard." },
];

/** Photo for a doctor: API image if present, else the matching demo portrait. */
export function doctorPhoto(name?: string, image?: string): string | undefined {
  if (image) return image;
  return demoDoctors.find((d) => d.name.toLowerCase() === (name || "").toLowerCase())?.image;
}

/** "2026-12-16 16:00" -> "Wed, 16 Dec · 4:00 PM"; passes through friendly strings. */
export function prettySlot(slot?: string): string {
  if (!slot) return "";
  const m = slot.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/);
  if (!m) return slot;
  const date = new Date(`${m[1]}T${m[2]}:${m[3]}:00`);
  if (Number.isNaN(date.getTime())) return slot;
  const day = date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day} · ${time}`;
}
