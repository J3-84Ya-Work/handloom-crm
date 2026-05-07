"use client";

import { useState, useEffect } from "react";
import { IndianRupee, Package, TrendingUp, AlertTriangle } from "lucide-react";
import {
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { PageHeader } from "@/components/page-header";
import { MetricCard } from "@/components/metric-card";
import { AIInsightPanel } from "@/components/ai-insight-panel";
import { DataCard } from "@/components/data-card";
import { revenueData, categoryRevenue, orders, kpiData } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const categoryColors: Record<string, string> = {
  Blankets:  "#818CF8",
  Towels:    "#FCD34D",
  Bedsheets: "#6EE7B7",
  Curtains:  "#93C5FD",
  Kambal:    "#C4B5FD",
};

const statusPill: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-700 border-sky-200",
  Dispatched: "bg-sky-50 text-sky-700 border-sky-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const supplierData = [
  { name: "Bhilwara Textiles Pvt Ltd", product: "Blankets / Kambal", orders: 24, totalPurchase: 2840000, onTime: 96, status: "excellent" },
  { name: "Surat Cotton Mills", product: "Towels", orders: 18, totalPurchase: 1560000, onTime: 91, status: "good" },
  { name: "Panipat Weave House", product: "Bedsheets", orders: 15, totalPurchase: 1240000, onTime: 88, status: "good" },
  { name: "Karur Fabrics Co.", product: "Curtains", orders: 9, totalPurchase: 780000, onTime: 80, status: "average" },
  { name: "Vardhman Group", product: "Cotton Yarn", orders: 32, totalPurchase: 3200000, onTime: 98, status: "excellent" },
];

const topProducts = [
  { product: "Mink Blanket Double Bed", category: "Blankets", units: 1840, revenue: 3036000, pct: 22 },
  { product: "Bath Towel 500 GSM", category: "Towels", units: 6200, revenue: 1736000, pct: 13 },
  { product: "King Size Cotton Bedsheet", category: "Bedsheets", units: 980, revenue: 931000, pct: 7 },
  { product: "Door Curtains 7ft Pair", category: "Curtains", units: 620, revenue: 744000, pct: 5 },
  { product: "Woolen Kambal Heavy", category: "Kambal", units: 430, revenue: 946000, pct: 7 },
];

const DATE_RANGES = ["Last 30 Days", "Last 3 Months", "Last 6 Months", "This Year"];

const analyticsInsights = [
  {
    type: "opportunity" as const,
    title: "Towels revenue up 28% — highest growth product this quarter",
    description: "Meerut and Panipat buyers driving this. Stock up on cotton towels 400GSM.",
    action: "View customers",
    actionHref: "/customers",
  },
  {
    type: "critical" as const,
    title: "₹4.2L in payments overdue 30+ days from 6 customers",
    description: "Mehta Fabrics (₹1.8L), Sunrise Textiles (₹1.1L) are the largest.",
    action: "View customers",
    actionHref: "/customers",
  },
  {
    type: "suggestion" as const,
    title: "Tuesday–Thursday is peak order placement window",
    description: "Schedule sales calls Monday to close by Wednesday.",
  },
];

// Date range multipliers to simulate filtered data
const rangeMultipliers: Record<string, number> = {
  "Last 30 Days": 1,
  "Last 3 Months": 2.8,
  "Last 6 Months": 5.4,
  "This Year": 9.2,
};

const baseRevenue = 4820000;
const basePurchases = 3240000;

const revSpark = [{ v: 28 }, { v: 32 }, { v: 29 }, { v: 35 }, { v: 38 }, { v: 42 }, { v: 48 }];
const purchaseSpark = [{ v: 20 }, { v: 24 }, { v: 22 }, { v: 27 }, { v: 29 }, { v: 31 }, { v: 34 }];
const marginSpark = [{ v: 30 }, { v: 32 }, { v: 28 }, { v: 31 }, { v: 33 }, { v: 34 }, { v: 33 }];
const outstandingSpark = [{ v: 50 }, { v: 48 }, { v: 52 }, { v: 55 }, { v: 46 }, { v: 47 }, { v: 46 }];

const pendingSaleOrders = orders.filter((o) => o.status === "Pending" || o.status === "Confirmed" || o.status === "Dispatched");

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("Last 30 Days");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const multiplier = rangeMultipliers[dateRange] ?? 1;
  const totalRevenue = Math.round(baseRevenue * multiplier);
  const totalPurchases = Math.round(basePurchases * multiplier);
  const grossMargin = dateRange === "This Year" ? 34.1 : dateRange === "Last 6 Months" ? 33.2 : dateRange === "Last 3 Months" ? 31.8 : 32.7;
  const outstanding = Math.round(kpiData.pendingPayments * (multiplier > 1 ? multiplier * 0.6 : 1));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales & Analytics"
        subtitle="Live data from Busy ERP + all sources"
      >
        <select
          className="text-sm bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
        >
          {DATE_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </PageHeader>

      {/* AI Insights */}
      <AIInsightPanel insights={analyticsInsights} defaultOpen={false} />

      {/* Row 1: 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Monthly Revenue"
          value={formatCurrency(totalRevenue)}
          trend={18}
          trendLabel="vs last month"
          icon={<IndianRupee className="h-4 w-4 text-indigo-600" />}
          iconBg="bg-indigo-50"
          sparkData={revSpark}
          sparkColor="#6366F1"
        />
        <MetricCard
          title="Monthly Purchases"
          value={formatCurrency(totalPurchases)}
          trend={8}
          trendLabel="vs last month"
          icon={<Package className="h-4 w-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          sparkData={purchaseSpark}
          sparkColor="#10B981"
        />
        <MetricCard
          title="Gross Margin"
          value={`${grossMargin}%`}
          trend={1}
          trendLabel="vs last month"
          icon={<TrendingUp className="h-4 w-4 text-amber-600" />}
          iconBg="bg-amber-50"
          sparkData={marginSpark}
          sparkColor="#F59E0B"
        />
        <MetricCard
          title="Outstanding Payments"
          value={formatCurrency(outstanding)}
          trend={-5}
          trendLabel="from 8 customers"
          icon={<AlertTriangle className="h-4 w-4 text-rose-600" />}
          iconBg="bg-rose-50"
          sparkData={outstandingSpark}
          sparkColor="#EF4444"
        />
      </div>

      {/* Row 2: BarChart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LEFT 2/3: Revenue by Category */}
        <DataCard title="Revenue by Category" description="Sales breakdown by product type" className="lg:col-span-2">
          {mounted && <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryRevenue} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F8" vertical={false} />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#8B8FA8" }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v: number) => `₹${(v / 100000).toFixed(0)}L`}
                tick={{ fontSize: 11, fill: "#8B8FA8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #E8EAF2", borderRadius: 12, fontSize: 12 }}
                formatter={(v) => [formatCurrency(Number(v ?? 0))]}
              />
              <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}>
                {categoryRevenue.map((entry, index) => (
                  <Cell key={index} fill={categoryColors[entry.category] ?? "#818CF8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>}
        </DataCard>

        {/* RIGHT 1/3: Top Products Table */}
        <DataCard title="Top Products" description="By revenue contribution" noPadding>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8EAF2]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Product</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Rev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {topProducts.map((p) => (
                <tr key={p.product} className="hover:bg-[#F5F6FA] transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-[#0F1117] leading-tight">{p.product}</p>
                    <p className="text-[10px] text-[#8B8FA8]">{p.category} · {p.units.toLocaleString()} units</p>
                    <div className="mt-1.5 h-1 bg-[#F5F6FA] rounded-full overflow-hidden w-full max-w-[100px]">
                      <div className="h-full rounded-full bg-indigo-400" style={{ width: `${p.pct * 4}%` }} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-xs font-bold text-[#0F1117]">{formatCurrency(p.revenue)}</span>
                    <p className="text-[10px] text-[#8B8FA8]">{p.pct}%</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataCard>
      </div>

      {/* Row 3: Line Chart + Supplier Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Purchase vs Sales */}
        <DataCard title="Monthly Purchase vs Sales" description="Last 6 months comparison">
          {mounted && <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F8" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#8B8FA8" }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v: number) => `₹${(v / 100000).toFixed(0)}L`}
                tick={{ fontSize: 11, fill: "#8B8FA8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #E8EAF2", borderRadius: 12, fontSize: 12 }}
                formatter={(v) => [formatCurrency(Number(v ?? 0))]}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: "#8B8FA8" }} />
              <Line type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2.5} dot={{ fill: "#6366F1", r: 4 }} name="Sales" />
              <Line type="monotone" dataKey="purchases" stroke="#10B981" strokeWidth={2} dot={{ fill: "#10B981", r: 3 }} strokeDasharray="4 2" name="Purchases" />
            </LineChart>
          </ResponsiveContainer>}
        </DataCard>

        {/* Supplier Performance */}
        <DataCard title="Supplier Performance" description="Top suppliers by purchase volume" noPadding>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8EAF2]">
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Supplier</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Orders</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">On-Time%</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {supplierData.map((s) => (
                <tr key={s.name} className="hover:bg-[#F5F6FA] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full shrink-0",
                        s.status === "excellent" ? "bg-emerald-500" :
                        s.status === "good" ? "bg-amber-400" : "bg-rose-400"
                      )} />
                      <div>
                        <p className="text-xs font-semibold text-[#0F1117] leading-tight">{s.name}</p>
                        <p className="text-[10px] text-[#8B8FA8]">{s.product}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-[#6B7280]">{s.orders}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={cn("text-xs font-semibold",
                      s.onTime >= 95 ? "text-emerald-600" : s.onTime >= 85 ? "text-amber-600" : "text-rose-600"
                    )}>
                      {s.onTime}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-xs font-semibold text-[#0F1117]">{formatCurrency(s.totalPurchase)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataCard>
      </div>

      {/* Row 4: Pending Sale Orders */}
      <DataCard title="Pending Sale Orders" description={`${pendingSaleOrders.length} orders require attention`} noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Order ID</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Customer</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Items</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Date</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Status</th>
              <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Total</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Pending</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {pendingSaleOrders.map((order) => (
              <tr key={order.id} className="hover:bg-[#F5F6FA] transition-colors">
                <td className="px-5 py-3.5">
                  <span className="text-xs font-mono font-bold text-indigo-600">{order.id}</span>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#0F1117] font-semibold">{order.customerId}</td>
                <td className="px-4 py-3.5 text-xs text-[#6B7280]">
                  {order.items.map((i) => i.product).join(", ")}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#6B7280]">{formatDate(order.date)}</td>
                <td className="px-4 py-3.5">
                  <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", statusPill[order.status])}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <span className="text-xs font-semibold text-[#0F1117]">{formatCurrency(order.total)}</span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className={cn("text-xs font-semibold", order.total - order.amountPaid > 0 ? "text-rose-600" : "text-emerald-600")}>
                    {formatCurrency(order.total - order.amountPaid)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataCard>
    </div>
  );
}
