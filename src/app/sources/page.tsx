"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Globe, MessageCircle, Phone, Building2, ShoppingBag,
  RefreshCw, Search, ExternalLink, WifiOff,
  FileText, TrendingUp, Activity, CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import {
  getLeads, getCalls, getSyncStatus, isAnswered,
  type ApiLeadItem, type ApiCallItem, type SyncStatus,
} from "@/lib/api";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5041";

type ConnStatus = "Connected" | "Not Connected" | "Coming Soon";

interface SourceDef {
  id: string;
  name: string;
  description: string;
  Icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  comingSoon?: boolean;
}

const SOURCE_DEFS: SourceDef[] = [
  { id: "tradeindia", name: "TradeIndia",         description: "Enquiries from TradeIndia",   Icon: Globe,         iconColor: "text-teal-600",    iconBg: "bg-teal-50" },
  { id: "apimis",    name: "Call Recording & AI", description: "Transcribed call logs",        Icon: Phone,         iconColor: "text-sky-600",     iconBg: "bg-sky-50" },
  { id: "busy-erp",  name: "Busy ERP",            description: "Sales, purchases & payments",  Icon: Building2,     iconColor: "text-indigo-600",  iconBg: "bg-indigo-50",  comingSoon: true },
  { id: "indiamart", name: "IndiaMart",           description: "Buyer enquiries & messages",   Icon: Globe,         iconColor: "text-orange-500",  iconBg: "bg-orange-50" },
  { id: "whatsapp",  name: "WhatsApp Business",   description: "Two-way chat conversations",   Icon: MessageCircle, iconColor: "text-emerald-600", iconBg: "bg-emerald-50", comingSoon: true },
  { id: "quicksell", name: "QuickSell B2B",       description: "Digital catalog & products",   Icon: ShoppingBag,   iconColor: "text-violet-600",  iconBg: "bg-violet-50",  comingSoon: false },
];

interface UnifiedRecord {
  id: string;
  sourceId: string;
  sourceName: string;
  type: string;
  title: string;
  subtitle: string;
  date: string;
  status: string;
  value?: string;
  href: string;
}

function formatCurrency(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

function formatSyncTime(iso: string | null): string {
  if (!iso) return "Never synced";
  const ago = (Date.now() - new Date(iso).getTime()) / 1000;
  if (ago < 60) return "Just now";
  if (ago < 3600) return `${Math.floor(ago / 60)} min ago`;
  if (ago < 86400) return `${Math.floor(ago / 3600)} hr ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function leadsToRecords(leads: ApiLeadItem[]): UnifiedRecord[] {
  return leads.map((lead) => ({
    id: `lead-${lead.id}`,
    sourceId: "tradeindia",
    sourceName: "TradeIndia",
    type: "Lead",
    title: `${lead.name}${lead.city ? ` — ${lead.city}` : ""}`,
    subtitle: lead.companyName ?? `Stage: ${lead.stage}`,
    date: lead.lastActivityDate ?? lead.createdAt,
    status: lead.aIScore ?? lead.stage,
    value: lead.estimatedValue ? formatCurrency(lead.estimatedValue) : undefined,
    href: `/leads/${lead.id}`,
  }));
}

function callsToRecords(calls: ApiCallItem[]): UnifiedRecord[] {
  return calls.map((call) => {
    const answered = isAnswered(call.callStatus);
    const dir = (call.direction ?? "").toLowerCase();
    const type = !answered ? "Missed" : (dir === "incoming" || dir === "inbound") ? "Inbound" : "Outbound";
    const dur = answered && call.durationSeconds
      ? `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s`
      : undefined;
    return {
      id: `call-${call.id}`,
      sourceId: "apimis",
      sourceName: "Calls",
      type,
      title: `${call.customerName ?? call.phone}${call.handledByName ? ` — ${call.handledByName}` : ""}`,
      subtitle: call.aPIMISSummary ?? call.callRemark ?? (answered ? "Answered call" : "Missed call"),
      date: call.calledAt,
      status: answered ? "Answered" : "Missed",
      value: dur,
      href: "/calls",
    };
  });
}

const statusStyles: Record<string, string> = {
  Hot:             "bg-rose-50 text-rose-700 border-rose-200",
  Warm:            "bg-amber-50 text-amber-700 border-amber-200",
  Cold:            "bg-slate-100 text-slate-600 border-slate-200",
  Answered:        "bg-emerald-50 text-emerald-700 border-emerald-200",
  Missed:          "bg-rose-50 text-rose-700 border-rose-200",
  Inquiry:         "bg-sky-50 text-sky-700 border-sky-200",
  "Need Analysis": "bg-amber-50 text-amber-700 border-amber-200",
  "Demo/Sample":   "bg-violet-50 text-violet-700 border-violet-200",
  Negotiation:     "bg-orange-50 text-orange-700 border-orange-200",
  Closing:         "bg-emerald-50 text-emerald-700 border-emerald-200",
  Lost:            "bg-slate-100 text-slate-600 border-slate-200",
};

const sourceChipStyles: Record<string, string> = {
  TradeIndia: "bg-teal-50 text-teal-600 border-teal-200",
  IndiaMart:  "bg-orange-50 text-orange-600 border-orange-200",
  Calls:      "bg-sky-50 text-sky-600 border-sky-200",
};

const syncBadge: Record<ConnStatus, { pill: string; dot: string; label: string }> = {
  "Connected":     { pill: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500",       label: "Connected" },
  "Coming Soon":   { pill: "bg-amber-50 text-amber-700 border-amber-200",       dot: "bg-amber-400",         label: "Coming Soon" },
  "Not Connected": { pill: "bg-[#F5F6FA] text-[#8B8FA8] border-[#E8EAF2]",      dot: "bg-[#8B8FA8]",         label: "Not Connected" },
};

const SOURCE_TABS = [
  { id: "all",        label: "All" },
  { id: "tradeindia", label: "TradeIndia" },
  { id: "indiamart",  label: "IndiaMart" },
  { id: "apimis",    label: "Calls" },
];
const TYPE_OPTIONS = ["All Types", "Lead", "Inbound", "Outbound", "Missed"];

export default function DataHubPage() {
  const [activeSource, setActiveSource] = useState("all");
  const [typeFilter,   setTypeFilter]   = useState("All Types");
  const [search,       setSearch]       = useState("");
  const [syncing,      setSyncing]      = useState(false);

  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [leads,      setLeads]      = useState<ApiLeadItem[]>([]);
  const [calls,      setCalls]      = useState<ApiCallItem[]>([]);
  const [loading,    setLoading]    = useState(true);

  async function loadData() {
    try {
      const [st, lr, cr] = await Promise.all([
        getSyncStatus().catch(() => null),
        getLeads({ limit: 200 }).catch(() => ({ total: 0, page: 1, limit: 200, items: [] as ApiLeadItem[] })),
        getCalls({ limit: 200 }).catch(() => ({ total: 0, page: 1, limit: 200, items: [] as ApiCallItem[] })),
      ]);
      setSyncStatus(st);
      setLeads(lr.items);
      setCalls(cr.items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function syncAll() {
    setSyncing(true);
    try {
      await Promise.all([
        fetch(`${API_BASE}/api/sync/tradeindia`, { method: "POST" }),
        fetch(`${API_BASE}/api/sync/apimis`,     { method: "POST" }),
        fetch(`${API_BASE}/api/sync/indiamart`,  { method: "POST" }),
        fetch(`${API_BASE}/api/sync/quicksell`,  { method: "POST" }),
      ]);
      setLoading(true);
      await loadData();
    } catch { /* backend might not be running */ }
    setSyncing(false);
  }

  const allRecords = useMemo(() =>
    [...leadsToRecords(leads), ...callsToRecords(calls)]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
  [leads, calls]);

  const rows = useMemo(() => allRecords.filter((r) => {
    if (activeSource !== "all" && r.sourceId !== activeSource) return false;
    if (typeFilter !== "All Types" && r.type !== typeFilter) return false;
    const q = search.toLowerCase();
    return !q || r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q);
  }), [allRecords, activeSource, typeFilter, search]);

  const ti = syncStatus?.tradeindia;
  const ap = syncStatus?.apimis;
  const im = syncStatus?.indiamart;
  const qs = syncStatus?.quicksell;

  const sourceDisplay: Record<string, { status: ConnStatus; count: number; recordLabel: string; syncLabel: string; trend: string }> = {
    tradeindia: {
      status:      (ti?.lastSyncAt || (ti?.enquiryCount ?? 0) > 0) ? "Connected" : "Not Connected",
      count:       ti?.enquiryCount ?? 0,
      recordLabel: "enquiries",
      syncLabel:   ti?.lastSyncAt ? `Synced ${formatSyncTime(ti.lastSyncAt)}` : "Never synced",
      trend:       ti?.enquiryCount ? `${ti.enquiryCount} total enquiries` : "No data yet",
    },
    apimis: {
      status:      (ap?.lastSyncAt || (ap?.callCount ?? 0) > 0) ? "Connected" : "Not Connected",
      count:       ap?.callCount ?? 0,
      recordLabel: "calls",
      syncLabel:   ap?.lastSyncAt ? `Synced ${formatSyncTime(ap.lastSyncAt)}` : "Calls in DB",
      trend:       ap?.callCount ? `${ap.callCount} total calls` : "No data yet",
    },
    indiamart: {
      status:      (im?.lastSyncAt || (im?.enquiryCount ?? 0) > 0) ? "Connected" : "Not Connected",
      count:       im?.enquiryCount ?? 0,
      recordLabel: "enquiries",
      syncLabel:   im?.lastSyncAt ? `Synced ${formatSyncTime(im.lastSyncAt)}` : "Needs server deploy",
      trend:       im?.enquiryCount ? `${im.enquiryCount} total enquiries` : "API key ready",
    },
    quicksell: {
      status:      (qs?.lastSyncAt || (qs?.productCount ?? 0) > 0) ? "Connected" : "Not Connected",
      count:       qs?.productCount ?? 0,
      recordLabel: "products",
      syncLabel:   qs?.lastSyncAt ? `Synced ${formatSyncTime(qs.lastSyncAt)}` : "API key ready",
      trend:       qs?.productCount ? `${qs.productCount} products in catalog` : "Sync to import catalog",
    },
    "busy-erp": { status: "Coming Soon", count: 0, recordLabel: "records",  syncLabel: "Coming Soon", trend: "Integration planned" },
    whatsapp:   { status: "Coming Soon", count: 0, recordLabel: "messages", syncLabel: "Coming Soon", trend: "Integration planned" },
  };

  const activeSources = SOURCE_DEFS.filter((s) => sourceDisplay[s.id].status === "Connected").length;
  const totalRecords  = (ti?.enquiryCount ?? 0) + (ap?.callCount ?? 0) + (im?.enquiryCount ?? 0) + (qs?.productCount ?? 0);
  const hasFilter     = activeSource !== "all" || typeFilter !== "All Types" || !!search;

  return (
    <div className="space-y-6 min-w-0 w-full">
      <PageHeader title="Data Hub" subtitle="All your connected sources in one place">
        <span className="hidden sm:inline text-xs text-[#8B8FA8]">
          {loading ? "…" : `${activeSources} of ${SOURCE_DEFS.length} sources connected`}
        </span>
        <button
          onClick={syncAll}
          disabled={syncing || loading}
          className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
          {syncing ? "Syncing…" : "Sync All"}
        </button>
      </PageHeader>

      {/* Source cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {SOURCE_DEFS.map((src) => {
          const d      = sourceDisplay[src.id];
          const badge  = syncBadge[d.status];
          const isOff  = d.status !== "Connected";
          const isActive = activeSource === src.id;
          return (
            <button
              key={src.id}
              onClick={() => !isOff && !loading && setActiveSource(isActive ? "all" : src.id)}
              disabled={isOff}
              className={cn(
                "text-left bg-white rounded-2xl border p-4 transition-all",
                isActive
                  ? "border-indigo-300 ring-2 ring-indigo-100 shadow-sm"
                  : isOff
                  ? "border-[#E8EAF2] opacity-60 cursor-not-allowed"
                  : "border-[#E8EAF2] hover:border-indigo-200 hover:shadow-sm cursor-pointer"
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center", src.iconBg)}>
                  {d.status === "Not Connected" && !src.comingSoon
                    ? <WifiOff className="h-4 w-4 text-[#8B8FA8]" />
                    : <src.Icon className={cn("h-4 w-4", src.iconColor)} />
                  }
                </div>
                <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border", badge.pill)}>
                  <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", badge.dot)} />
                  {badge.label}
                </span>
              </div>
              <p className="text-sm font-bold text-[#0F1117] leading-tight truncate">{src.name}</p>
              <p className="text-[11px] text-[#8B8FA8] mt-0.5 truncate">{src.description}</p>
              <div className="mt-3 pt-3 border-t border-[#F5F6FA] flex items-end justify-between">
                <div>
                  <p className="text-xl font-bold text-[#0F1117] leading-none">
                    {loading && !isOff ? "…" : d.count > 0 ? d.count.toLocaleString() : "—"}
                  </p>
                  <p className="text-[10px] text-[#8B8FA8] mt-0.5">{d.recordLabel}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold text-[#8B8FA8] truncate max-w-[100px]">{d.trend}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-0.5">{d.syncLabel}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Activity,     bg: "bg-indigo-50",  color: "text-indigo-600",  label: "Total Records",     value: loading ? "…" : totalRecords.toLocaleString() },
          { icon: CheckCircle2, bg: "bg-emerald-50", color: "text-emerald-600", label: "Connected Sources",  value: loading ? "…" : `${activeSources} of ${SOURCE_DEFS.length}` },
          { icon: TrendingUp,   bg: "bg-amber-50",   color: "text-amber-600",   label: "Total Leads",        value: loading ? "…" : String(syncStatus?.totalLeads ?? "—") },
          { icon: FileText,     bg: "bg-sky-50",     color: "text-sky-600",     label: "Total Customers",    value: loading ? "…" : String(syncStatus?.totalCustomers ?? "—") },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#E8EAF2] rounded-xl px-4 py-3 flex items-center gap-3">
            <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", s.bg)}>
              <s.icon className={cn("h-4 w-4", s.color)} />
            </div>
            <div>
              <p className="text-base font-bold text-[#0F1117] leading-none">{s.value}</p>
              <p className="text-[11px] text-[#8B8FA8] mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Records table */}
      <div className="bg-white border border-[#E8EAF2] rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E8EAF2]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-bold text-[#0F1117]">All Records</p>
              <p className="text-xs text-[#8B8FA8]">
                {loading ? "Loading…" : `${rows.length} records match your filters`}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {SOURCE_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveSource(t.id)}
                className={cn(
                  "shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap transition-all",
                  activeSource === t.id
                    ? "bg-indigo-600 text-white"
                    : "bg-[#F5F6FA] text-[#8B8FA8] hover:bg-[#E8EAF2] hover:text-[#0F1117]"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-[#F5F6FA] flex flex-wrap gap-2 items-center bg-[#FAFBFC]">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#8B8FA8]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search records…"
              className="w-full pl-7 pr-3 py-1.5 text-xs bg-white border border-[#E8EAF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs bg-white border border-[#E8EAF2] rounded-lg px-2.5 py-1.5 text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {TYPE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
          {hasFilter && (
            <button
              onClick={() => { setActiveSource("all"); setTypeFilter("All Types"); setSearch(""); }}
              className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50"
            >
              Clear
            </button>
          )}
        </div>

        {/* Table body */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="divide-y divide-[#F5F6FA]">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-4">
                  <div className="h-5 w-16 bg-[#F0F1F8] rounded animate-pulse shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-44 bg-[#F0F1F8] rounded animate-pulse" />
                    <div className="h-2.5 w-60 bg-[#F0F1F8] rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <table className="w-full min-w-[560px]">
              <thead>
                <tr className="border-b border-[#E8EAF2]">
                  {["Source", "Type", "Record", "Date", "Status", "Value", ""].map((h) => (
                    <th key={h} className="text-left text-[10px] font-bold text-[#8B8FA8] uppercase tracking-wider px-4 py-2.5 first:pl-5 last:pr-5 bg-[#F5F6FA]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA]">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-14 text-sm text-[#8B8FA8]">
                      {allRecords.length === 0
                        ? "No records yet — run Sync All to fetch data from connected sources"
                        : "No records match your filters"}
                    </td>
                  </tr>
                ) : rows.map((rec) => {
                  const statusCls = statusStyles[rec.status] ?? "bg-[#F5F6FA] text-[#8B8FA8] border-[#E8EAF2]";
                  const srcCls   = sourceChipStyles[rec.sourceName] ?? "bg-slate-100 text-slate-600 border-slate-200";
                  return (
                    <tr key={rec.id} className="group hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-4 py-3 pl-5">
                        <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-md border", srcCls)}>
                          {rec.sourceName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[11px] text-[#6B7280]">{rec.type}</span>
                      </td>
                      <td className="px-4 py-3 max-w-[200px]">
                        <p className="text-xs font-semibold text-[#0F1117] truncate">{rec.title}</p>
                        <p className="text-[11px] text-[#8B8FA8] truncate mt-0.5">{rec.subtitle}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-[11px] text-[#8B8FA8]">
                          {new Date(rec.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-md border", statusCls)}>
                          {rec.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-xs font-bold text-[#0F1117]">{rec.value ?? "—"}</span>
                      </td>
                      <td className="px-4 py-3 pr-5">
                        <Link href={rec.href} className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <ExternalLink className="h-3.5 w-3.5 text-indigo-500 hover:text-indigo-700" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
