# RoktoBondhu (BD Blood Donation Client)

A full-stack Blood Donation web application built with Next.js App Router, TypeScript, Tailwind CSS, BetterAuth (MongoDB Adapter + JWT), Stripe Checkout, Recharts, Framer Motion, and Gemini AI.

## Live URL & Repositories
- **Live Site:** https://bd-blood-donation-client.vercel.app
- **Live API:** https://bd-blood-donation-server.vercel.app
- **Client GitHub:** https://github.com/Nafsun-baust/BdBloodDonationClient
- **Server GitHub:** https://github.com/Nafsun-baust/BdBloodDonationServer

## Purpose
RoktoBondhu helps people find blood donors across all 64 districts and 490+ upazilas of Bangladesh, post urgent blood requests, coordinate donations with volunteers, and contribute funds to support community blood drives.

## Key Features
- **Authentication & Role Management (BetterAuth + MongoDB Adapter + JWT):**
  - Donor registration with ImgBB avatar upload, blood group, district, and upazila selectors.
  - Three roles: `admin`, `donor`, and `volunteer` with persistent sessions across page reloads.
  - Blocked accounts cannot create or claim donation requests.
- **Public & Private Pages:**
  - **Home (`/`):** Responsive Navbar, Hero Banner (`Join as a Donor`, `Search Donors`), Featured section, recent pending requests, blood compatibility guide, Contact Us form, and Footer.
  - **Blood Donation Requests (`/donation-requests`):** Pending requests list with blood group/district filters and pagination.
  - **Request Details (`/donation-requests/[id]`):** Private details page with Donate confirmation modal (`pending` to `inprogress`).
  - **Search Donors (`/search`):** Search active donors by blood group, district, and upazila, with PDF download (`jsPDF`).
  - **Funding (`/funding`):** Stripe Checkout payment with server-side verification and verified funding history table.
- **Responsive Sidebar Dashboard (`/dashboard`):**
  - **Profile (`/dashboard/profile`):** Read-only profile form with Edit/Save toggle, ImgBB avatar upload, and non-editable email.
  - **Donor:** Welcome message, up to 3 recent requests, My Donation Requests with status filter and pagination, Create/Edit/Delete requests, and Done/Cancel actions for in-progress donations.
  - **Admin:** Overview stat cards (Total Donors, Total Funding, Total Donation Requests), Daily/Weekly/Monthly charts, All Users management (filter, search, pagination, Block/Unblock, Make Volunteer, Make Admin), and All Blood Donation Requests.
  - **Volunteer:** Overview stat cards and charts, plus All Blood Donation Requests with view, filter, and status update permissions only.
- **AI Blood Donation Chatbot:** Floating assistant powered by Google Gemini on the backend for donor eligibility, preparation, process, and aftercare guidance with a medical disclaimer.

## NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`, `tailwindcss`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `framer-motion`, `recharts`, `lucide-react`, `sonner`, `jspdf`, `clsx`, `tailwind-merge`

## Local Setup
```bash
npm install
cp .env.example .env
npm run dev
```

## Test Credentials
- **Admin:** `admin@bdblooddonation.com` / `Admin@1234`
- **Volunteer:** `volunteer@bdblooddonation.com` / `Volunteer@1234`
- **Donor:** `donor@bdblooddonation.com` / `Donor@1234`
