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
  { name: "Dr. Sadia Afrin", dept: "General Medicine", clinic: "United Hospital", city: "Dhaka", fee: 800, rating: 4.8, reviews: 664, exp: 8, slot: "Today, 8:00 PM", photo: img("photo-1638202993928-7267aad84c31") },
  { name: "Dr. Mahmudul Karim", dept: "Dermatology", clinic: "Sylhet MAG Osmani Medical", city: "Sylhet", fee: 900, rating: 4.7, reviews: 173, exp: 10, slot: "Fri, 11:30 AM", photo: img("photo-1651008376811-b90baee60c1f") },
];
export const testimonials = [
  { name: "Rahima Khatun", place: "Chattogram", text: "My father's cardiology appointment was booked in two minutes. The doctor saw his reports online and the prescription came the same evening. No hospital queue, no hassle.", stars: 5 },
  { name: "Imran Chowdhury", place: "Dhaka", text: "The AI assistant understood my migraine symptoms and sent me to a neurologist directly. Slot, payment, reminder — everything just worked.", stars: 5 },
  { name: "Sharmin Akter", place: "Sylhet", text: "As a new mother, finding a trusted pediatrician at night felt impossible. CareNova showed verified doctors with real reviews and I booked instantly.", stars: 5 },
  { name: "Abdul Kader", place: "Khulna", text: "Payment by bKash through SSLCommerz, digital receipt on my phone, and the doctor joined the video call right on time. This is how healthcare should feel.", stars: 5 },
];
