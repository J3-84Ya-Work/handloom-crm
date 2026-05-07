"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  MoreHorizontal,
  List,
  LayoutGrid,
  Download,
  Clock,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AIInsightPanel } from "@/components/ai-insight-panel";
import { SourceBadge } from "@/components/source-badge";
import { LeadScorePill } from "@/components/lead-score-pill";
import { DataCard } from "@/components/data-card";
import { leads } from "@/lib/mock-data";
import type { LeadStage, LeadSource, AIScore } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const STAGES: LeadStage[] = ["New", "Contacted", "Interested", "Negotiating", "Won", "Lost"];

const stageConfig: Record<LeadStage, { bg: string; dot: string; headerBg: string; textColor: string }> = {
  New:          { bg: "bg-sky-50",     dot: "bg-sky-500",     headerBg: "bg-sky-50 border-sky-200",     textColor: "text-sky-700" },
  Contacted:    { bg: "bg-indigo-50",  dot: "bg-indigo-500",  headerBg: "bg-indigo-50 border-indigo-200",  textColor: "text-indigo-700" },
  Interested:   { bg: "bg-amber-50",   dot: "bg-amber-500",   headerBg: "bg-amber-50 border-amber-200",   textColor: "text-amber-700" },
  Negotiating:  { bg: "bg-violet-50",  dot: "bg-violet-400",  headerBg: "bg-violet-50 border-violet-200",  textColor: "text-violet-700" },
  Won:          { bg: "bg-emerald-50", dot: "bg-emerald-500", headerBg: "bg-emerald-50 border-emerald-200", textColor: "text-emerald-700" },
  Lost:         { bg: "bg-rose-50",    dot: "bg-rose-500",    headerBg: "bg-rose-50 border-rose-200",    textColor: "text-rose-700" },
};

const stageListPill: Record<LeadStage, string> = {
  New:         "bg-sky-50 text-sky-700 border-sky-200",
  Contacted:   "bg-indigo-50 text-indigo-700 border-indigo-200",
  Interested:  "bg-amber-50 text-amber-700 border-amber-200",
  Negotiating: "bg-violet-50 text-violet-700 border-violet-200",
  Won:         "bg-emerald-50 text-emerald-700 border-emerald-200",
  Lost:        "bg-rose-50 text-rose-700 border-rose-200",
};

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

const leadsInsights = [
  {
    type: "critical" as const,
    title: "8 leads in Negotiating stage for 7+ days — risk of going cold",
    description: "Move to action or mark lost to keep pipeline clean.",
    action: "Review now",
    actionHref: "/leads",
  },
  {
    type: "opportunity" as const,
    title: "IndiaMart mink blanket leads have 34% conversion rate this month — highest of all products",
    description: "Assign best performers to these leads.",
    action: "View analytics",
    actionHref: "/analytics",
  },
  {
    type: "suggestion" as const,
    title: "Average lead response time is 4.2 hours — industry best is under 1 hour",
    description: "Enable instant WhatsApp auto-reply for new leads.",
    action: "Go to settings",
    actionHref: "/settings",
  },
];

const SOURCE_FILTERS: Array<LeadSource | "All"> = ["All", "IndiaMart", "TradeIndia", "WhatsApp", "Website", "Walk-in"];
const SCORE_FILTERS: Array<AIScore | "All"> = ["All", "Hot", "Warm", "Cold"];

export default function LeadsPage() {
  const router = useRouter();
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("All");
  const [scoreFilter, setScoreFilter] = useState<string>("All");
  const [showImportModal, setShowImportModal] = useState(false);

  const filteredLeads = leads.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch = !q || l.name.toLowerCase().includes(q) || l.phone.includes(q) || l.productInterest.toLowerCase().includes(q);
    const matchSource = sourceFilter === "All" || l.source === sourceFilter;
    const matchScore = scoreFilter === "All" || l.aiScore === scoreFilter;
    return matchSearch && matchSource && matchScore;
  });

  const totalValue = filteredLeads.filter((l) => l.stage !== "Lost").reduce((s, l) => s + l.value, 0);

  const toggleLead = (id: string) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5 min-w-0 w-full">
      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-2xl p-6 w-full max-w-sm slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#0F1117]">Import Leads</h2>
              <button onClick={() => setShowImportModal(false)}><X className="h-4 w-4 text-[#8B8FA8]" /></button>
            </div>
            <p className="text-sm text-[#6B7280] mb-4">Upload a CSV or Excel file with lead data from any source.</p>
            <div className="border-2 border-dashed border-[#E8EAF2] rounded-xl p-8 text-center mb-4">
              <Download className="h-8 w-8 text-[#8B8FA8] mx-auto mb-2" />
              <p className="text-xs font-semibold text-[#6B7280]">Drop your file here or click to browse</p>
              <p className="text-[10px] text-[#8B8FA8] mt-1">Supports CSV, XLS, XLSX</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowImportModal(false)} className="flex-1 py-2 text-sm font-semibold text-[#6B7280] border border-[#E8EAF2] rounded-xl hover:bg-[#F5F6FA]">Cancel</button>
              <button onClick={() => setShowImportModal(false)} className="flex-1 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700">Import</button>
            </div>
          </div>
        </div>
      )}

      <PageHeader
        title="Lead Pipeline"
        subtitle={`${filteredLeads.filter(l => l.stage !== "Lost").length} active leads · ${formatCurrency(totalValue)} potential value`}
      >
        <div className="flex gap-2">
          <div className="flex bg-white border border-[#E8EAF2] rounded-xl p-1 gap-1">
            <button
              onClick={() => setView("kanban")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                view === "kanban" ? "bg-indigo-600 text-white" : "text-[#6B7280] hover:text-[#0F1117]"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                view === "list" ? "bg-indigo-600 text-white" : "text-[#6B7280] hover:text-[#0F1117]"
              )}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 bg-white border border-[#E8EAF2] text-[#6B7280] text-xs font-semibold px-3 py-2 rounded-xl hover:bg-[#F5F6FA] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Import Leads
          </button>
        </div>
      </PageHeader>

      {/* AI Insight Panel */}
      <AIInsightPanel insights={leadsInsights} defaultOpen={false} />

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8B8FA8]" />
          <input
            type="text"
            placeholder="Search leads by name, phone, product…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E8EAF2] rounded-xl text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="text-xs bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          {SOURCE_FILTERS.map((s) => (
            <option key={s} value={s}>{s === "All" ? "All Sources" : s}</option>
          ))}
        </select>
        <select
          value={scoreFilter}
          onChange={(e) => setScoreFilter(e.target.value)}
          className="text-xs bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          {SCORE_FILTERS.map((s) => (
            <option key={s} value={s}>{s === "All" ? "All Scores" : `${s} Leads`}</option>
          ))}
        </select>
        {(search || sourceFilter !== "All" || scoreFilter !== "All") && (
          <button
            onClick={() => { setSearch(""); setSourceFilter("All"); setScoreFilter("All"); }}
            className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 px-2.5 py-2 bg-rose-50 border border-rose-200 rounded-xl"
          >
            <X className="h-3 w-3" /> Clear filters
          </button>
        )}
        <span className="text-xs text-[#8B8FA8] ml-auto">
          Showing <span className="font-semibold text-[#0F1117]">{filteredLeads.length}</span> leads
        </span>
      </div>

      {/* KANBAN VIEW */}
      {view === "kanban" && (
        <div className="w-full overflow-x-auto">
          <div className="flex gap-3 pb-4" style={{ minWidth: `${STAGES.length * 220}px` }}>
            {STAGES.map((stage) => {
              const stageLeads = filteredLeads.filter((l) => l.stage === stage);
              const stageValue = stageLeads.reduce((s, l) => s + l.value, 0);
              const cfg = stageConfig[stage];
              return (
                <div key={stage} className="flex flex-col" style={{ width: 210, minWidth: 210 }}>
                  {/* Column Header — sticky */}
                  <div className={cn("rounded-xl border px-3 py-2.5 mb-2 shrink-0", cfg.headerBg)}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cn("h-2 w-2 rounded-full shrink-0", cfg.dot)} />
                        <span className={cn("text-xs font-bold", cfg.textColor)}>{stage}</span>
                      </div>
                      <span className="bg-white/80 text-[#0F1117] text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        {stageLeads.length}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#8B8FA8] mt-0.5 truncate">{formatCurrency(stageValue)}</p>
                  </div>

                  {/* Cards — scrollable column */}
                  <div
                    className="flex flex-col gap-2 overflow-y-auto pr-0.5"
                    style={{ maxHeight: "calc(100vh - 380px)", minHeight: 80 }}
                  >
                    {stageLeads.length === 0 && (
                      <div className="rounded-xl border border-dashed border-[#E8EAF2] p-4 text-center">
                        <p className="text-[10px] text-[#8B8FA8]">No leads</p>
                      </div>
                    )}
                    {stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        onClick={() => router.push(`/leads/${lead.id}`)}
                        className="bg-white rounded-xl border border-[#E8EAF2] p-3 hover:border-indigo-200 hover:shadow-sm transition-all cursor-pointer shrink-0"
                        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
                      >
                        {/* Name + Score */}
                        <div className="flex items-start justify-between gap-1 mb-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0F1117] leading-tight truncate">{lead.name}</p>
                            <p className="text-[10px] text-[#8B8FA8] truncate">{lead.phone}</p>
                          </div>
                          <div className="shrink-0">
                            <LeadScorePill score={lead.aiScore} showPulse />
                          </div>
                        </div>

                        {/* Product */}
                        <div className="bg-[#F5F6FA] rounded-lg px-2 py-1 mb-2">
                          <p className="text-[10px] font-semibold text-[#6B7280] truncate">{lead.productInterest}</p>
                        </div>

                        {/* Source */}
                        <div className="flex items-center gap-1 mb-2 overflow-hidden">
                          <SourceBadge source={lead.source} size="sm" />
                          <span className="text-[10px] text-[#8B8FA8] truncate">{lead.city}</span>
                        </div>

                        {/* Value + Age */}
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-[#0F1117]">{formatCurrency(lead.value)}</span>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#8B8FA8] shrink-0" />
                            <span className={cn("text-[10px] font-semibold", lead.daysOld > 7 ? "text-amber-600" : "text-[#8B8FA8]")}>
                              {lead.daysOld}d
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-1 pt-2 border-t border-[#F5F6FA]" onClick={e => e.stopPropagation()}>
                          <Link href="/conversations" className="flex-1">
                            <button className="w-full flex items-center justify-center gap-1 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50 py-1 rounded-lg transition-colors">
                              <MessageCircle className="h-3 w-3" />
                              WA
                            </button>
                          </Link>
                          <Link href="/calls" className="flex-1">
                            <button className="w-full flex items-center justify-center gap-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-50 py-1 rounded-lg transition-colors">
                              <Phone className="h-3 w-3" />
                              Call
                            </button>
                          </Link>
                          {lead.customerId ? (
                            <Link href={`/customers/${lead.customerId}`} className="flex-1" onClick={e => e.stopPropagation()}>
                              <button className="w-full flex items-center justify-center py-1 rounded-lg text-[#6B7280] hover:bg-[#F5F6FA] transition-colors">
                                <MoreHorizontal className="h-3 w-3" />
                              </button>
                            </Link>
                          ) : (
                            <button className="flex-1 flex items-center justify-center py-1 rounded-lg text-[#6B7280] hover:bg-[#F5F6FA] transition-colors">
                              <MoreHorizontal className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {view === "list" && (
        <DataCard noPadding>
          {selectedLeads.size > 0 && (
            <div className="flex items-center gap-3 px-5 py-3 border-b border-[#E8EAF2] bg-indigo-50">
              <span className="text-xs font-semibold text-indigo-700">{selectedLeads.size} selected</span>
              <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-2.5 py-1 bg-white border border-indigo-200 rounded-lg">
                Assign
              </button>
              <button className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-2.5 py-1 bg-white border border-rose-200 rounded-lg">
                Mark Lost
              </button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E8EAF2]">
                  <th className="px-5 py-3.5 w-10">
                    <input type="checkbox" className="rounded" />
                  </th>
                  <th className="text-left px-2 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Lead</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Product</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Source</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Stage</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Score</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Assignee</th>
                  <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Value</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Age</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA]">
                {filteredLeads.length === 0 && (
                  <tr><td colSpan={9} className="text-center py-12 text-xs text-[#8B8FA8]">No leads match your filters.</td></tr>
                )}
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer" onClick={() => window.location.href = `/leads/${lead.id}`}>
                    <td className="px-5 py-3">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={selectedLeads.has(lead.id)}
                        onChange={() => toggleLead(lead.id)}
                      />
                    </td>
                    <td className="px-2 py-3">
                      <p className="text-xs font-bold text-[#0F1117]">{lead.name}</p>
                      <p className="text-[10px] text-[#8B8FA8] font-mono">{lead.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B7280]">{lead.productInterest}</td>
                    <td className="px-4 py-3">
                      <SourceBadge source={lead.source} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", stageListPill[lead.stage])}>
                        {lead.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <LeadScorePill score={lead.aiScore} showPulse />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B7280]">{lead.assignee}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-xs font-bold text-[#0F1117]">{formatCurrency(lead.value)}</span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Clock className={cn("h-3 w-3", lead.daysOld > 7 ? "text-amber-500" : "text-[#8B8FA8]")} />
                        <span className={cn("text-[10px] font-semibold", lead.daysOld > 7 ? "text-amber-600" : "text-[#8B8FA8]")}>
                          {lead.daysOld}d
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataCard>
      )}
    </div>
  );
}
