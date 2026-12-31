"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Calendar,
  Clock,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api-client";
import type { DonationRequest } from "@/types";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

const FEATURES = [
  {
    icon: HeartPulse,
    title: "One Donation Saves 3 Lives",
    description:
      "A single 450 ml unit of whole blood can be separated into red cells, plasma, and platelets to support multiple patients in critical care.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Community Network",
    description:
      "Role-based coordination between donors, volunteers, and admins keeps blood requests organized, accurate, and safe from spam.",
  },
  {
    icon: Activity,
    title: "Real-Time Request Status",
    description:
      "Follow every blood request from Pending to In Progress and Done so families always know when help is on the way.",
  },
  {
    icon: Sparkles,
    title: "AI Blood Donation Guide",
    description:
      "Not sure about donor eligibility, preparation, or aftercare? Ask our built-in RoktoAid AI assistant anytime.",
  },
];

const COMPATIBILITY = [
  { group: "O-", gives: "All Blood Groups", receives: "O-" },
  { group: "O+", gives: "O+, A+, B+, AB+", receives: "O+, O-" },
  { group: "A-", gives: "A-, A+, AB-, AB+", receives: "A-, O-" },
  { group: "A+", gives: "A+, AB+", receives: "A+, A-, O+, O-" },
  { group: "B-", gives: "B-, B+, AB-, AB+", receives: "B-, O-" },
  { group: "B+", gives: "B+, AB+", receives: "B+, B-, O+, O-" },
  { group: "AB-", gives: "AB-, AB+", receives: "AB-, A-, B-, O-" },
  { group: "AB+", gives: "AB+ Only", receives: "All Blood Groups" },
];

export function FeaturedSection() {
  const [recentPending, setRecentPending] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.donationRequests
      .listPublic({ limit: 3 })
      .then((res) => setRecentPending(res.data || []))
      .catch(() => setRecentPending([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Why RoktoBondhu Featured Cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
            Why Donate With Us
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Built for Fast, Reliable Blood Coordination
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every feature is designed to reduce the time between an emergency hospital request and a life-saving donation.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Urgent Pending Requests Preview */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
                Urgent Needs
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Recent Pending Blood Requests
              </h2>
            </div>
            <Link href="/donation-requests">
              <Button variant="outline" size="md">
                View All Requests
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : recentPending.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                No urgent pending blood donation requests right now.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {recentPending.map((req) => (
                <div
                  key={req._id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6 transition hover:border-rose-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Recipient
                        </p>
                        <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                          {req.recipientName}
                        </h3>
                      </div>
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-700 text-sm font-extrabold text-white shadow-xs">
                        {req.bloodGroup}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-rose-600" />
                        <span className="truncate">
                          {req.recipientUpazila}, {req.recipientDistrict}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                        <span>{formatDate(req.donationDate)}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                        <span>{req.donationTime}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200">
                    <Link href={`/donation-requests/${req._id}`} className="block">
                      <Button variant="primary" size="md" className="w-full">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Blood Group Compatibility Reference */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
            Quick Reference
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Blood Group Compatibility Guide
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {COMPATIBILITY.map((item) => (
            <div
              key={item.group}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-sm font-extrabold text-rose-700">
                {item.group}
              </span>
              <div className="mt-3 space-y-1.5 text-xs">
                <p className="text-slate-500">
                  <span className="font-semibold text-slate-800">Gives to:</span>{" "}
                  {item.gives}
                </p>
                <p className="text-slate-500">
                  <span className="font-semibold text-slate-800">Receives:</span>{" "}
                  {item.receives}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
