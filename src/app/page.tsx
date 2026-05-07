"use client";

import { useEffect, useState } from "react";
import { IndianRupee, TrendingUp, ShoppingBag, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { MetricCard } from "@/components/metric-card";
import { AIInsightPanel } from "@/components/ai-insight-panel";
import { ActivityTimeline } from "@/components/activity-timeline";
import { SegmentBadge } from "@/components/segment-badge";
import { DataCard } from "@/components/data-card";
import { topCustomers, revenueData, recentActivity } from "@/lib/mock-data";

const revenueMetricSpark = [
  { v: 28 }, { v: 32 }, { v: 29 }, { v: 35 }, { v: 38 }, { v: 42 }, { v: 48 },
];
const leadsSpark = [
  { v: 180 }, { v: 195 }, { v: 210 }, { v: 198 }, { v: 220 }, { v: 235 }, { v: 247 },
];
const ordersSpark = [
  { v: 45 }, { v: 52 }, { v: 48 }, { v: 55 }, { v: 58 }, { v: 61 }, { v: 64 },
];
const callsSpark = [
  { v: 42 }, { v: 38 }, { v: 45 }, { v: 40 }, { v: 35 }, { v: 41 }, { v: 38 },
];

const dashboardInsights = [
  {
    type: "critical" as const,
    title: "14 hot leads haven't been contacted in 48+ hours",
    description:
      "Priya Fabrics, Mehta Exports and 12 others need immediate follow-up. Risk of losing ₹8.4L in potential orders.",
    action: "View overdue leads",
    actionHref: "/leads",
  },
  {
    type: "opportunity" as const,
    title: "Mink Blanket demand surge detected",
    description:
      "23 IndiaMart enquiries for mink blanket in last 7 days — 3× above average. Consider a targeted bulk-offer campaign.",
    action: "View leads",
    actionHref: "/leads",
  },
  {
    type: "opportunity" as const,
    title: "3 dormant high-value customers can be reactivated",
    description:
      "Suresh Enterprises (₹3.2L LTV), Kavita Textiles (₹2.8L LTV) haven't ordered in 45+ days.",
    action: "View dormant customers",
    actionHref: "/customers",
  },
  {
    type: "suggestion" as const,
    title: "Wednesday 10–12am is your peak enquiry window",
    description:
      "68% of your converted leads contacted on Wednesday mornings. Schedule follow-up calls in this window.",
    action: "View analytics",
    actionHref: "/analytics",
  },
];

const recentActivityEvents = recentActivity.slice(0, 6).map((a) => ({
  id: a.id,
  type: a.type as "call" | "whatsapp" | "order" | "lead" | "note" | "enquiry",
  title: a.customerName,
  description: a.description,
  time: a.time,
}));

const leadSourceChartData = [
  { name: "IndiaMart", value: 42, color: "#f97316" },
  { name: "TradeIndia", value: 18, color: "#14b8a6" },
  { name: "WhatsApp", value: 28, color: "#22c55e" },
  { name: "Website", value: 12, color: "#3b82f6" },
];

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  useEffect(() => setMounted(true), []);

  return (
    <div className="space-y-6">
      {/* Row 1: Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Revenue"
          value="₹48.2L"
          trend={18}
          trendLabel="vs last month"
          icon={<IndianRupee className="h-4 w-4 text-indigo-600" />}
          iconBg="bg-indigo-50"
          sparkData={revenueMetricSpark}
          sparkColor="#6366F1"
          href="/analytics"
        />
        <MetricCard
          title="Active Leads"
          value="247"
          trend={12}
          trendLabel="this week"
          icon={<TrendingUp className="h-4 w-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          sparkData={leadsSpark}
          sparkColor="#10B981"
          href="/leads"
        />
        <MetricCard
          title="Orders (Month)"
          value="64"
          trend={8}
          trendLabel="vs last month"
          icon={<ShoppingBag className="h-4 w-4 text-amber-600" />}
          iconBg="bg-amber-50"
          sparkData={ordersSpark}
          sparkColor="#F59E0B"
          href="/customers"
        />
        <MetricCard
          title="Calls Today"
          value="38"
          trend={-3}
          trendLabel="vs yesterday"
          icon={<Phone className="h-4 w-4 text-rose-600" />}
          iconBg="bg-rose-50"
          sparkData={callsSpark}
          sparkColor="#EF4444"
          href="/calls"
        />
      </div>

      {/* Row 2: Charts + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2/3: Charts */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Revenue Trend AreaChart */}
          <Link href="/analytics">
          <DataCard title="Revenue Trend" description="Dec 2025 – May 2026" className="cursor-pointer hover:border-indigo-200 transition-colors">
            {mounted && (<ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPurchases" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F8" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#8B8FA8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#8B8FA8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `₹${(v / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  contentStyle={{
                    background: "#fff",
                    border: "1px solid #E8EAF2",
                    borderRadius: 12,
                    fontSize: 12,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                  }}
                  formatter={(val) => [`₹${(Number(val ?? 0) / 100000).toFixed(2)}L`]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                  name="Revenue"
                />
                <Area
                  type="monotone"
                  dataKey="purchases"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#colorPurchases)"
                  name="Purchases"
                />
              </AreaChart>
            </ResponsiveContainer>)}
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-indigo-500 inline-block" />
                <span className="text-xs text-[#6B7280]">Revenue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-emerald-500 inline-block" />
                <span className="text-xs text-[#6B7280]">Purchases</span>
              </div>
            </div>
          </DataCard>
          </Link>

          {/* Lead Sources Donut */}
          <Link href="/sources">
          <DataCard title="Lead Sources" description="Enquiry distribution by platform" className="cursor-pointer hover:border-indigo-200 transition-colors">
            <div className="flex items-center gap-8">
              {mounted && (<div style={{ width: 180, height: 180, flexShrink: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadSourceChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {leadSourceChartData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid #E8EAF2",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                      formatter={(val) => [`${val ?? 0}%`]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>)}
              <div className="flex flex-col gap-3 flex-1">
                {leadSourceChartData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ background: entry.color }}
                    />
                    <span className="text-sm text-[#6B7280] flex-1">{entry.name}</span>
                    <span className="text-sm font-semibold text-[#0F1117]">{entry.value}%</span>
                    <div className="w-20 h-1.5 bg-[#F5F6FA] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${entry.value}%`, background: entry.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </DataCard>
          </Link>
        </div>

        {/* Right 1/3: AI Insights */}
        <div className="lg:col-span-1">
          <AIInsightPanel insights={dashboardInsights} defaultOpen={true} />
        </div>
      </div>

      {/* Row 3: Top Customers + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top 5 Customers */}
        <DataCard title="Top Customers" description="By lifetime value" noPadding>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8EAF2]">
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Segment</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Orders</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Value</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {topCustomers.map((c) => (
                <tr key={c.id} onClick={() => router.push(`/customers/${c.id}`)} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer">
                  <td className="px-5 py-3.5 max-w-[160px]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <span className="text-[11px] font-bold text-indigo-700">
                          {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F1117] leading-tight truncate">{c.name}</p>
                        <p className="text-[10px] text-[#8B8FA8]">{c.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <SegmentBadge segment={c.segment} />
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs text-[#6B7280] whitespace-nowrap">{c.totalOrders}</td>
                  <td className="px-4 py-3.5 text-right text-xs font-semibold text-[#0F1117] whitespace-nowrap">
                    ₹{(c.totalValue / 100000).toFixed(1)}L
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-[#8B8FA8] whitespace-nowrap">{c.lastContact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataCard>

        {/* Recent Activity */}
        <DataCard title="Recent Activity" description="Latest events across all channels">
          <ActivityTimeline events={recentActivityEvents} maxItems={5} />
        </DataCard>
      </div>
    </div>
  );
}
