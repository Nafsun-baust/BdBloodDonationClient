import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm leading-relaxed text-slate-400">
              Connecting voluntary blood donors with families and hospitals across all 64 districts of Bangladesh. Fast, transparent, and free for everyone.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* New X logo */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-rose-600 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-rose-600 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M13.5 21v-8.25h2.77l.415-3.22H13.5V7.47c0-.932.26-1.568 1.596-1.568H16.8V3.02c-.295-.04-1.31-.128-2.49-.128-2.463 0-4.15 1.503-4.15 4.263V9.53H7.37v3.22h2.79V21h3.34z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-rose-600 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold tracking-wider text-white uppercase">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition hover:text-rose-400">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/donation-requests" className="transition hover:text-rose-400">
                  Blood Donation Requests
                </Link>
              </li>
              <li>
                <Link href="/search" className="transition hover:text-rose-400">
                  Search Donors
                </Link>
              </li>
              <li>
                <Link href="/funding" prefetch={false} className="transition hover:text-rose-400">
                  Community Funding
                </Link>
              </li>
            </ul>
          </div>

          {/* Get Involved */}
          <div>
            <h4 className="text-sm font-bold tracking-wider text-white uppercase">
              Get Involved
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/register" className="transition hover:text-rose-400">
                  Become a Blood Donor
                </Link>
              </li>
              <li>
                <Link href="/dashboard" prefetch={false} className="transition hover:text-rose-400">
                  Donor Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/create-donation-request" prefetch={false} className="transition hover:text-rose-400">
                  Post Urgent Request
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="transition hover:text-rose-400">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency Contact */}
          <div>
            <h4 className="text-sm font-bold tracking-wider text-white uppercase">
              24/7 Helpline
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>+880 1700-123456 (Emergency Desk)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>support@roktobondhu.org</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>House 24, Road 9, Dhanmondi, Dhaka 1209, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} RoktoBondhu (BD Blood Donation). All rights reserved.</p>
          <p>One bag of blood can save up to three lives.</p>
        </div>
      </div>
    </footer>
  );
}
