"use client";

import { useEffect, useState } from "react";
import { IndianRupee, TrendingUp, ShoppingBag, Phone, PieChart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MetricCard } from "@/components/metric-card";
import { ActivityTimeline } from "@/components/activity-timeline";
import { SegmentBadge } from "@/components/segment-badge";
import { DataCard } from "@/components/data-card";
import { getLeads, getCalls, getCustomers, type ApiCustomer } from "@/lib/api";
import type { CustomerSegment } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [activeLeads, setActiveLeads] = useState<number | null>(null);
  const [totalCalls, setTotalCalls] = useState<number | null>(null);
  const [topCustomers, setTopCustomers] = useState<ApiCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getLeads({ limit: 1 }).then((r) => setActiveLeads(r.total)).catch(() => setActiveLeads(0)),
      getCalls({ limit: 1 }).then((r) => setTotalCalls(r.total)).catch(() => setTotalCalls(0)),
      getCustomers({ limit: 5 }).then((r) => setTopCustomers(r.items)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Row 1: Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Revenue"
          value="—"
          trendLabel="Busy ERP sync pending"
          icon={<IndianRupee className="h-4 w-4 text-indigo-600" />}
          iconBg="bg-indigo-50"
          href="/analytics"
        />
        <MetricCard
          title="Active Leads"
          value={activeLeads !== null ? String(activeLeads) : "…"}
          trendLabel="total in pipeline"
          icon={<TrendingUp className="h-4 w-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          href="/leads"
        />
        <MetricCard
          title="Orders"
          value="—"
          trendLabel="Busy ERP sync pending"
          icon={<ShoppingBag className="h-4 w-4 text-amber-600" />}
          iconBg="bg-amber-50"
          href="/customers"
        />
        <MetricCard
          title="Total Calls"
          value={totalCalls !== null ? String(totalCalls) : "…"}
          trendLabel="all time"
          icon={<Phone className="h-4 w-4 text-rose-600" />}
          iconBg="bg-rose-50"
          href="/calls"
        />
      </div>

      {/* Row 2: Charts placeholders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Link href="/analytics">
          <DataCard title="Revenue Trend" description="Busy ERP sync required" className="cursor-pointer hover:border-indigo-200 transition-colors">
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
              <TrendingUp className="h-8 w-8 text-[#E8EAF2]" />
              <p className="text-sm font-semibold text-[#8B8FA8]">Available after Busy ERP sync</p>
              <p className="text-xs text-[#C4C8D4]">Revenue and purchase trends will appear here once orders are synced</p>
            </div>
          </DataCard>
        </Link>

        <DataCard title="Lead Sources" description="Enquiry distribution by platform">
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
            <PieChart className="h-8 w-8 text-[#E8EAF2]" />
            <p className="text-sm font-semibold text-[#8B8FA8]">Populates as enquiries sync</p>
            <p className="text-xs text-[#C4C8D4]">TradeIndia and IndiaMart enquiries will appear here</p>
          </div>
        </DataCard>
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
                <th className="text-right px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-3 bg-[#F0F1F8] rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : topCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-xs text-[#8B8FA8]">
                    No customers yet — waiting for first sync
                  </td>
                </tr>
              ) : (
                topCustomers.map((c) => (
                  <tr key={c.id} onClick={() => router.push(`/customers/${c.id}`)} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer">
                    <td className="px-5 py-3.5 max-w-[160px]">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-bold text-indigo-700">
                            {(c.name ?? c.phone).split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0F1117] leading-tight truncate">{c.name ?? c.phone}</p>
                          <p className="text-[10px] text-[#8B8FA8]">{c.city ?? ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <SegmentBadge segment={c.segment as CustomerSegment} />
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280] whitespace-nowrap">{c.totalOrders}</td>
                    <td className="px-4 py-3.5 text-right text-xs font-semibold text-[#0F1117] whitespace-nowrap">
                      {c.lifetimeValue >= 100000
                        ? `₹${(c.lifetimeValue / 100000).toFixed(1)}L`
                        : c.lifetimeValue >= 1000
                        ? `₹${(c.lifetimeValue / 1000).toFixed(0)}K`
                        : `₹${c.lifetimeValue}`}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#8B8FA8] whitespace-nowrap">
                      {c.lastActivityDate
                        ? new Date(c.lastActivityDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </DataCard>

        {/* Recent Activity */}
        <DataCard title="Recent Activity" description="Latest events across all channels">
          <ActivityTimeline events={[]} maxItems={5} />
        </DataCard>
      </div>
    </div>
  );
}
