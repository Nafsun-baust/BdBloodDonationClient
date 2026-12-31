# RoktoBondhu — BD Blood Donation Application (`BdBloodDonationClient`)

A full-stack Blood Donation platform built with **Next.js App Router, TypeScript, Tailwind CSS, BetterAuth (MongoDB Adapter + JWT), Stripe Checkout, Recharts, Framer Motion, and Gemini AI** (`Assignment-10_CAT_0002`).

## Live URL & Repositories
- **Live Site:** `<Add Vercel Live URL after deployment>`
- **Client GitHub:** `<Add Client Repo URL>`
- **Server GitHub:** `<Add Server Repo URL>`

## Purpose
RoktoBondhu connects voluntary blood donors with families and hospitals across all **64 districts and 490+ upazilas of Bangladesh**, simplifying donor discovery, urgent blood request coordination, volunteer verification, and transparent community funding.

## Key Features
- **Authentication & Role-Based Access Control (BetterAuth + MongoDB Adapter + JWT)**:
  - Donor registration with ImgBB avatar upload, blood group, and dependent District/Upazila selectors.
  - Three roles: `admin`, `donor`, and `volunteer` with persistent sessions across page reloads.
  - Blocked users are prevented from creating or claiming blood requests.
- **Public & Private Pages**:
  - **Home (`/`)**: Hero banner (`Join as a donor`, `Search Donors`), Featured section, urgent requests preview, compatibility guide, Contact Us form, and footer with the new X logo.
  - **Blood Donation Requests (`/donation-requests`)**: All pending blood requests with filters and pagination.
  - **Request Details (`/donation-requests/[id]`)**: Private details page with `Donate` confirmation modal (`pending` → `inprogress`).
  - **Search Donors (`/search`)**: Filter active donors by Blood Group, District, and Upazila + **Download Search Results as PDF** (`jsPDF`).
  - **Funding (`/funding`)**: Stripe Checkout integration verified server-side without webhooks, displaying verified community contributions.
- **Responsive Sidebar Dashboard (`/dashboard`)**:
  - **Profile (`/dashboard/profile`)**: Toggleable Edit/Save profile form with immutable email and ImgBB avatar upload.
  - **Donor Dashboard**: Welcome header + 3 recent requests (hidden if none), My Donation Requests (filter + pagination), Create & Edit Donation Requests, and Delete confirmation modal.
  - **Admin Dashboard**: 3 MongoDB Aggregation stat cards (Total Donors, Total Funding, Total Requests), Daily/Weekly/Monthly Recharts analytics, All Users management (filter, search, pagination, Block/Unblock, Make Volunteer, Make Admin), and All Blood Donation Requests management.
  - **Volunteer Dashboard**: Overview analytics + All Blood Donation Requests with read/filter/status-update-only permissions.
- **AI-Powered Blood Donation Chatbot**: Floating **RoktoAid AI Assistant** powered by backend Google Gemini API covering donor eligibility, preparation, process, and aftercare with a healthcare disclaimer.

## Important NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`, `tailwindcss`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `framer-motion`, `recharts`, `lucide-react`, `sonner`, `jspdf`, `clsx`, `tailwind-merge`

## Local Setup
```bash
npm install
cp .env.example .env
# Update BETTER_AUTH_DB_URI, NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_IMGBB_API_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
npm run dev
```

## Test Credentials (from Server Seed Script)
- **Admin:** `admin@bdblooddonation.com` / `Admin@1234`
- **Volunteer:** `volunteer@bdblooddonation.com` / `Volunteer@1234`
- **Donor:** `donor@bdblooddonation.com` / `Donor@1234`
