# CareNova — Smart Care. Better Health.

**CareNova** is a next-generation telehealth & specialist care booking platform for Bangladesh. Patients find BMDC-verified specialists by department, city and fee, get AI symptom triage in Bangla & English, book real-time online or in-person slots, and pay online (bKash, Nagad, Rocket, cards). Doctors manage schedules, patient queues, digital prescriptions and earnings analytics. Admins verify doctors, manage users/departments, and audit every transaction.

- **Live site:** https://carenova-client.vercel.app/
- **Client repo:** https://github.com/Sabbirromanbai/carenova-client
- **Server repo:** https://github.com/Sabbirromanbai/carenova-server

## Test credentials

| Role    | Email                     | Password      |
| ------- | ------------------------- | ------------- |
| Admin   | `admin@caresync.com`      | `Admin@1234`  |
| Doctor  | `doctor@carenova.health`  | `Doctor@123`  |
| Patient | `patient@carenova.health` | `Patient@123` |

The login page also has one-tap **Quick Demo Credentials** buttons for the Patient and Doctor roles (admin signs in with the form above).

## Key features

- **Find Specialists** — compound search (name/specialty), department, city, min/max fee filters, sorting (rating, fee, experience) and pagination
- **Doctor profiles & booking** — BMDC number, fee, date-grouped slot picker with Available/Booked states, symptoms + medical history, slot-collision protection
- **AI Health Assistant (Nova AI)** — Bangla & English symptom triage, recommended department, urgency level, suggested verified doctors, safety disclaimer
- **Payments** — SSLCommerz gateway integration (sandbox/live via server env) SSLCommerz sandbox (public test store `testbox`, test card `4111111111111111`) plus Stripe Checkout test mode when `STRIPE_SECRET_KEY` is set on the server (test card `4242 4242 4242 4242`); demo checkout fallback if a gateway is unreachable, no real money, success/fail/cancel pages, transaction IDs, **downloadable PDF receipts** for paid transactions
- **Patient dashboard** — overview, my appointments (Pay now, Join online visit, cancel, view prescription), payment history, saved specialists (wishlist)
- **Doctor (Operator) dashboard** — schedule & slot CRUD with collision errors, patient queue with symptoms/history, status flow Confirmed (paid) → In-Progress → Completed, attendance marking, downloadable consultation notes, digital prescriptions, analytics & earnings charts (MongoDB aggregation)
- **Admin dashboard** — platform analytics, doctor verification (approve/reject/badge/suspend/reactivate), user role & status management, departments CRUD, all bookings, transaction audit
- **Auth** — JWT with role-based route guards; sessions persist across refresh; password rules validated; Google sign-in (needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID` on the client and the same `GOOGLE_CLIENT_ID` on the server)
- **Profile photo upload** — register/profile pages upload photos to **ImgBB** through the server (`POST /api/upload/image`, key stays server-side), with live preview, or paste an image URL instead
- **Design** — "Violet Care" identity (lavender canvas, violet→pink gradients, Sora + Inter), Framer Motion animations, fully responsive, persistent dark/light theme toggle, toast-only notifications (no browser alerts)

## Tech stack

- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Framer Motion, Lucide icons, Sonner toasts, jsPDF (receipts)
- **Backend:** Node.js + Express + MongoDB (Mongoose), JWT auth, SSLCommerz sandbox gateway (public test store), AI triage endpoint — see server repo

## Local setup

```bash
# 1. Clone and install
git clone https://github.com/Sabbirromanbai/carenova-client.git
cd carenova-client
npm install

# 2. Environment
cp .env.example .env.local
# .env.local → NEXT_PUBLIC_API_URL=http://localhost:5000
# optional → NEXT_PUBLIC_GOOGLE_CLIENT_ID=<Google OAuth Web Client ID> (enables Google sign-in)

# 3. Run (start the backend server first, see server repo)
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

> Public pages show loading skeletons while the API wakes up — no sample doctors or invented counts. Homepage/department numbers come live from `GET /api/stats` and `GET /api/departments`. Contact page includes an interactive OpenStreetMap (Agrabad, Chattogram) with a Google Maps link.

## Screenshots

| Home | Find Specialists |
| --- | --- |
| ![CareNova home](docs/screenshots/home.png) | ![Find specialists](docs/screenshots/find-specialists.png) |

| Nova AI Assistant | Patient Dashboard |
| --- | --- |
| ![Nova AI assistant](docs/screenshots/ai-assistant.png) | ![Patient dashboard](docs/screenshots/patient-dashboard.png) |

## Known limitations

- Payment: SSLCommerz sandbox (public test store `testbox`) and Stripe Checkout test mode (set `STRIPE_SECRET_KEY`/`STRIPE_PUBLISHABLE_KEY` on Render; test card `4242 4242 4242 4242`) are implemented with callback/session verification; if a gateway is unreachable from the server, a clearly-labelled demo checkout fallback completes the flow.
- The free-tier API host may cold-start (~1 minute) after idle; sample data with a clear badge is shown while it wakes.
- Google sign-in needs the OAuth client IDs above; a brand-new Google account chooses Patient or Doctor role on first sign-in.
