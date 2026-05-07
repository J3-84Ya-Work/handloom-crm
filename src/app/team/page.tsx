"use client";

import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Clock, Target, Crown, Medal } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { PageHeader } from "@/components/page-header";
import { AIInsightPanel } from "@/components/ai-insight-panel";
import { DataCard } from "@/components/data-card";
import { teamMembers } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return `₹${(amount / 1000).toFixed(0)}K`;
}

function getConversionRate(member: (typeof teamMembers)[0]): number {
  return Math.round((member.leadsConverted / member.leadsAssigned) * 100);
}

const avatarColors = [
  "bg-purple-100 text-purple-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
];

const barColors = ["#818CF8", "#7DD3C8", "#6EE7B7", "#FCD34D", "#F9A8D4"];

const sortedMembers = [...teamMembers].sort((a, b) => b.totalRevenue - a.totalRevenue);

const chartData = teamMembers.map((m) => ({
  name: m.name.split(" ")[0],
  revenue: m.totalRevenue,
}));

const teamStats = {
  totalLeads: teamMembers.reduce((s, m) => s + m.leadsAssigned, 0),
  totalConverted: teamMembers.reduce((s, m) => s + m.leadsConverted, 0),
  totalRevenue: teamMembers.reduce((s, m) => s + m.totalRevenue, 0),
};

const teamInsights = [
  {
    type: "critical" as const,
    title: "Rajesh has 32 leads assigned but only 6% conversion — needs coaching",
    description: "Other team members average 18% conversion. Consider redistributing high-value leads.",
  },
  {
    type: "opportunity" as const,
    title: "Priya has 31% conversion rate, highest in team — replicate her approach",
    description: "Have Priya share her script and timing strategy with the team.",
  },
  {
    type: "suggestion" as const,
    title: "Team avg response time 4.2h — set target of 1h for hot leads",
    description: "Enable mobile alerts for Hot score leads.",
    action: "Set alert",
  },
];

export default function TeamPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="space-y-5">
      <PageHeader title="Team Performance" subtitle="5 members · This month" />

      {/* AI Insights */}
      <AIInsightPanel insights={teamInsights} defaultOpen={false} />

      {/* Top Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Total Leads Assigned",
            value: String(teamStats.totalLeads),
            sub: "across all team",
            icon: <Target className="h-4 w-4 text-sky-600" />,
            iconBg: "bg-sky-50",
          },
          {
            label: "Total Converted",
            value: String(teamStats.totalConverted),
            sub: `${Math.round((teamStats.totalConverted / teamStats.totalLeads) * 100)}% conversion rate`,
            icon: <TrendingUp className="h-4 w-4 text-emerald-600" />,
            iconBg: "bg-emerald-50",
          },
          {
            label: "Team Revenue",
            value: formatCurrency(teamStats.totalRevenue),
            sub: "total this year",
            icon: <Trophy className="h-4 w-4 text-amber-600" />,
            iconBg: "bg-amber-50",
          },
          {
            label: "Avg Response Time",
            value: "14 min",
            sub: "across team",
            icon: <Clock className="h-4 w-4 text-indigo-600" />,
            iconBg: "bg-indigo-50",
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow p-4 flex items-start gap-3">
            <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", stat.iconBg)}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{stat.label}</p>
              <p className="text-lg font-extrabold text-[#0F1117] mt-0.5">{stat.value}</p>
              <p className="text-[10px] text-[#8B8FA8] mt-0.5">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Team Member Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {sortedMembers.map((member, idx) => {
          const convRate = getConversionRate(member);
          return (
            <div
              key={member.id}
              className={cn(
                "bg-white rounded-2xl border card-shadow p-5 flex flex-col items-center text-center",
                idx === 0 ? "border-amber-200 ring-1 ring-amber-200" : "border-[#E8EAF2]"
              )}
            >
              {/* Rank + Crown */}
              <div className="flex justify-end w-full mb-1 h-5">
                {idx === 0 && <Crown className="h-4 w-4 text-amber-500" />}
                {idx === 1 && <Medal className="h-4 w-4 text-slate-400" />}
                {idx === 2 && <Medal className="h-4 w-4 text-amber-700" />}
              </div>

              {/* Avatar */}
              <div className={cn("h-14 w-14 rounded-full flex items-center justify-center text-xl font-bold mb-3", avatarColors[idx])}>
                {member.avatar}
              </div>
              <p className="text-sm font-bold text-[#0F1117]">{member.name}</p>
              <p className="text-xs text-[#8B8FA8] mb-4">{member.role}</p>

              {/* Stats */}
              <div className="w-full space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B8FA8]">Leads Assigned</span>
                  <span className="font-bold text-[#0F1117]">{member.leadsAssigned}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B8FA8]">Converted</span>
                  <span className="font-bold text-emerald-600">{member.leadsConverted}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B8FA8]">Revenue</span>
                  <span className="font-bold text-[#0F1117]">{formatCurrency(member.totalRevenue)}</span>
                </div>
              </div>

              {/* Conversion Bar */}
              <div className="w-full mt-4">
                <div className="flex justify-between text-[10px] text-[#8B8FA8] mb-1">
                  <span>Conversion Rate</span>
                  <span className="font-bold text-[#0F1117]">{convRate}%</span>
                </div>
                <div className="h-2 bg-[#F5F6FA] rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      convRate >= 25 ? "bg-emerald-500" : convRate >= 15 ? "bg-amber-400" : "bg-rose-400"
                    )}
                    style={{ width: `${Math.min(convRate * 1.2, 100)}%` }}
                  />
                </div>
              </div>

              <button className="mt-4 w-full text-xs font-semibold text-indigo-600 border border-indigo-200 rounded-xl py-2 hover:bg-indigo-50 transition-colors">
                View Details
              </button>
            </div>
          );
        })}
      </div>

      {/* Charts + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue Chart — Horizontal-style BarChart */}
        <DataCard title="Revenue by Team Member" description="Individual sales contribution">
          {mounted && <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F8" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#8B8FA8" }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v: number) => `₹${(v / 100000).toFixed(0)}L`}
                tick={{ fontSize: 11, fill: "#8B8FA8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #E8EAF2", borderRadius: 12, fontSize: 12 }}
                formatter={(v) => [formatCurrency(Number(v ?? 0)), "Revenue"]}
              />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                {chartData.map((_, index) => (
                  <Cell key={index} fill={barColors[index % barColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>}
        </DataCard>

        {/* Leaderboard Table */}
        <DataCard title="Leaderboard" description="Ranked by revenue & conversion rate" noPadding>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8EAF2]">
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider w-12">Rank</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Member</th>
                <th className="text-center px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Won</th>
                <th className="text-center px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Conv%</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {sortedMembers.map((member, idx) => {
                const convRate = getConversionRate(member);
                return (
                  <tr key={member.id} className="hover:bg-[#F5F6FA] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center">
                        {idx === 0 ? <Crown className="h-4 w-4 text-amber-500" /> :
                         idx === 1 ? <Medal className="h-4 w-4 text-slate-400" /> :
                         idx === 2 ? <Medal className="h-4 w-4 text-amber-700" /> :
                         <span className="text-xs font-bold text-[#8B8FA8]">{idx + 1}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0", avatarColors[idx])}>
                          {member.avatar}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#0F1117]">{member.name}</p>
                          <p className="text-[10px] text-[#8B8FA8]">{member.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-semibold text-emerald-600">{member.leadsConverted}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={cn("text-xs font-bold",
                          convRate >= 25 ? "text-emerald-600" :
                          convRate >= 15 ? "text-amber-600" : "text-rose-600"
                        )}>
                          {convRate}%
                        </span>
                        <div className="h-1 w-12 bg-[#F5F6FA] rounded-full overflow-hidden">
                          <div
                            className={cn("h-full rounded-full",
                              convRate >= 25 ? "bg-emerald-500" : convRate >= 15 ? "bg-amber-400" : "bg-rose-400"
                            )}
                            style={{ width: `${Math.min(convRate * 1.2, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-xs font-bold text-[#0F1117]">{formatCurrency(member.totalRevenue)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DataCard>
      </div>
    </div>
  );
}
