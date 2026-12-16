# CareNova — Smart Care. Better Health.

**CareNova** is a next-generation telehealth & specialist care booking platform for Bangladesh. Patients find BMDC-verified specialists by department, city and fee, get AI symptom triage in Bangla & English, book real-time online or in-person slots, and pay securely through SSLCommerz (bKash, Nagad, Rocket, cards). Doctors manage schedules, patient queues, digital prescriptions and earnings analytics. Admins verify doctors, manage users/departments, and audit every transaction.

- **Live site:** _Coming soon — deployment URL will be added here_ (e.g. `https://carenova.vercel.app`)
- **Client repo:** https://github.com/Sabbirromanbai/carenova-client
- **Server repo:** https://github.com/Sabbirromanbai/carenova-server

## Test credentials

| Role    | Email                     | Password      |
| ------- | ------------------------- | ------------- |
| Admin   | `admin@caresync.com`      | `Admin@1234`  |
| Doctor  | `doctor@carenova.health`  | `Doctor@123`  |
| Patient | `patient@carenova.health` | `Patient@123` |

The login page also has one-tap **Quick Demo Credentials** buttons for all three roles.

## Key features

- **Find Specialists** — compound search (name/specialty), department, city, min/max fee filters, sorting (rating, fee, experience) and pagination
- **Doctor profiles & booking** — BMDC number, fee, date-grouped slot picker with Available/Booked states, symptoms + medical history, slot-collision protection
- **AI Health Assistant (Nova AI)** — Bangla & English symptom triage, recommended department, urgency level, suggested verified doctors, safety disclaimer
- **Payments** — SSLCommerz sandbox checkout (bKash/Nagad/Rocket/card), success/fail/cancel pages, transaction IDs, **downloadable PDF receipts** with fee breakdown
- **Patient dashboard** — overview, my appointments (Pay now, Join online visit, cancel, view prescription), payment history, saved specialists (wishlist)
- **Doctor (Operator) dashboard** — schedule & slot CRUD with collision errors, patient queue with symptoms/history, status flow Pending → In-Progress → Completed, digital prescriptions, analytics & earnings charts (MongoDB aggregation)
- **Admin dashboard** — platform analytics, doctor verification (approve/reject/badge/suspend/reactivate), user role & status management, departments CRUD, all bookings, transaction audit
- **Auth** — JWT with role-based route guards; sessions persist across refresh; password rules validated; Google sign-in ready (needs `GOOGLE_CLIENT_ID` on server)
- **Design** — "Violet Care" identity (lavender canvas, violet→pink gradients, Sora + Inter), Framer Motion animations, fully responsive, persistent dark/light theme toggle, toast-only notifications (no browser alerts)

## Tech stack

- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Framer Motion, Lucide icons, Sonner toasts, React Three Fiber (hero), jsPDF (receipts)
- **Backend:** Node.js + Express + MongoDB (Mongoose), JWT auth, SSLCommerz sandbox, AI triage endpoint — see server repo

## Local setup

```bash
# 1. Clone and install
git clone https://github.com/Sabbirromanbai/carenova-client.git
cd carenova-client
npm install

# 2. Environment
cp .env.example .env.local
# .env.local → NEXT_PUBLIC_API_URL=http://localhost:5000

# 3. Run (start the backend server first, see server repo)
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

> Public pages gracefully fall back to rich demo data if the API is unreachable, so the deployed site never looks broken. Booking, auth and dashboards use the live API.

## Screenshots

_Screenshots of the homepage, specialist search, AI assistant, payment flow and the three dashboards will be added here after deployment._
