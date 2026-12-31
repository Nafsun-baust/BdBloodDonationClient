"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyticsOverview } from "@/types";
import { cn } from "@/lib/utils";

type Period = "daily" | "weekly" | "monthly";

export function AnalyticsCharts({ analytics }: { analytics: AnalyticsOverview }) {
  const [period, setPeriod] = useState<Period>("daily");

  const trendData =
    period === "daily"
      ? analytics.trends.daily
      : period === "weekly"
      ? analytics.trends.weekly
      : analytics.trends.monthly;

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Daily / Weekly / Monthly Requests Chart */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs xl:col-span-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Blood Donation Request Trends
            </h2>
            <p className="text-xs text-slate-500">
              MongoDB aggregation analytics across daily, weekly, and monthly timelines
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(["daily", "weekly", "monthly"] as Period[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPeriod(tab)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition cursor-pointer",
                  period === tab
                    ? "bg-rose-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="reqFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#be123c" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#be123c" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="doneFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="requests"
                name="Total Requests"
                stroke="#be123c"
                strokeWidth={2.5}
                fill="url(#reqFill)"
              />
              <Area
                type="monotone"
                dataKey="done"
                name="Completed"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#doneFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Blood Group Demand Bar Chart */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs xl:col-span-4">
        <h2 className="text-base font-bold text-slate-900">Requests by Blood Group</h2>
        <p className="text-xs text-slate-500">Distribution of requested blood types</p>

        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analytics.bloodGroupBreakdown}
              margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="bloodGroup" tick={{ fontSize: 11, fill: "#475569" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" name="Requests" fill="#e11d48" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
