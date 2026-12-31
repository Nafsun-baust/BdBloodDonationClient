"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Droplets, MapPin, Search, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
      {/* Subtle radial accent */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-rose-100/70 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold tracking-wide text-rose-700">
            <Droplets className="h-3.5 w-3.5" />
            Bangladesh Voluntary Blood Network (64 Districts)
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
            Give the Gift of Life,{" "}
            <span className="text-rose-700">Connect with Donors</span> in Minutes.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            RoktoBondhu bridges voluntary blood donors, volunteers, and families across Bangladesh. Find verified donors by blood group and upazila, respond to urgent hospital requests, and help save lives together.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link href="/register">
              <Button variant="primary" size="lg">
                Join as a Donor
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/search">
              <Button variant="outline" size="lg">
                <Search className="h-4 w-4 text-rose-700" />
                Search Donors
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-slate-200 pt-7">
            <div>
              <p className="text-2xl font-extrabold text-slate-900">64</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Districts Covered</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">8</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Blood Groups</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">24/7</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">AI & Request Desk</p>
            </div>
          </div>
        </motion.div>

        {/* Right visual summary card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="rounded-3xl border border-slate-200 bg-slate-950 p-7 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-rose-400 uppercase">
                  Every Drop Counts
                </p>
                <h2 className="mt-1 text-xl font-bold">Fast Emergency Matching</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-700/20 text-rose-400">
                <Droplets className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600/20 text-rose-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">District & Upazila Precision</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Filter active donors across all 64 districts and 490+ upazilas of Bangladesh.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Transparent Request Tracking</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Track donation progress from Pending to In Progress and Done in real time.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Volunteer & Community Support</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Dedicated volunteers coordinate urgent cases alongside secure community funding.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
