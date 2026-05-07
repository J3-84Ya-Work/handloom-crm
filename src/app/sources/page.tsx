"use client";

import { useState, useMemo } from "react";
import {
  Globe, MessageCircle, Phone, Building2, ShoppingBag,
  RefreshCw, Search, ExternalLink, WifiOff, ArrowRight,
  Package, CreditCard, FileText, TrendingUp, Zap,
  AlertCircle, CheckCircle2, Activity,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { AIInsightPanel, AIInsight } from "@/components/ai-insight-panel";

/* ─── Types ─── */
type SyncStatus = "Connected" | "Active" | "Not Connected";

interface SourceDef {
  id: string; name: string; description: string;
  Icon: React.ElementType; iconColor: string; iconBg: string; accent: string;
  status: SyncStatus; records: number; recordLabel: string;
  lastSync: string; trend: string; trendColor: string; types: string[];
}

interface SourceRecord {
  id: string; sourceId: string; sourceName: string; type: string;
  title: string; subtitle: string; date: string;
  status: string; value?: string; href?: string;
}

/* ─── Data ─── */
const SOURCES: SourceDef[] = [
  {
    id: "busy-erp", name: "Busy ERP", description: "Sales, purchases & payments",
    Icon: Building2, iconColor: "text-indigo-600", iconBg: "bg-indigo-50", accent: "border-indigo-200",
    status: "Connected", records: 3241, recordLabel: "records", lastSync: "2 min ago",
    trend: "+12% this month", trendColor: "text-emerald-600",
    types: ["Orders", "Invoices", "Payments"],
  },
  {
    id: "indiamart", name: "IndiaMart", description: "Buyer enquiries & messages",
    Icon: Globe, iconColor: "text-orange-500", iconBg: "bg-orange-50", accent: "border-orange-200",
    status: "Connected", records: 847, recordLabel: "leads", lastSync: "5 min ago",
    trend: "+34 this week", trendColor: "text-emerald-600",
    types: ["Leads", "Enquiries"],
  },
  {
    id: "tradeindia", name: "TradeIndia", description: "Enquiries from TradeIndia",
    Icon: Globe, iconColor: "text-teal-600", iconBg: "bg-teal-50", accent: "border-teal-200",
    status: "Connected", records: 423, recordLabel: "leads", lastSync: "8 min ago",
    trend: "+18 this week", trendColor: "text-emerald-600",
    types: ["Leads", "Enquiries"],
  },
  {
    id: "whatsapp", name: "WhatsApp Business", description: "Two-way chat conversations",
    Icon: MessageCircle, iconColor: "text-emerald-600", iconBg: "bg-emerald-50", accent: "border-emerald-200",
    status: "Active", records: 12840, recordLabel: "messages", lastSync: "Real-time",
    trend: "48 active chats", trendColor: "text-emerald-600",
    types: ["Chats", "Messages"],
  },
  {
    id: "calls", name: "Call Recording & AI", description: "Transcribed call logs",
    Icon: Phone, iconColor: "text-sky-600", iconBg: "bg-sky-50", accent: "border-sky-200",
    status: "Active", records: 1205, recordLabel: "recordings", lastSync: "Real-time",
    trend: "12 calls today", trendColor: "text-emerald-600",
    types: ["Inbound", "Outbound", "Missed"],
  },
  {
    id: "quicksell", name: "QuickSell B2B", description: "B2B website order sync",
    Icon: ShoppingBag, iconColor: "text-[#8B8FA8]", iconBg: "bg-[#F5F6FA]", accent: "border-[#E8EAF2]",
    status: "Not Connected", records: 0, recordLabel: "records", lastSync: "—",
    trend: "Not connected", trendColor: "text-[#8B8FA8]",
    types: ["Orders"],
  },
];

const RECORDS: SourceRecord[] = [
  { id: "1",  sourceId: "indiamart",  sourceName: "IndiaMart",  type: "Lead",    title: "Ramesh Traders — Delhi",            subtitle: "500 pcs premium cotton towels",          date: "2026-05-06", status: "New",        value: "₹1,80,000", href: "/leads" },
  { id: "2",  sourceId: "indiamart",  sourceName: "IndiaMart",  type: "Lead",    title: "Mehta Exports — Mumbai",            subtitle: "Bedsheet bulk order enquiry",             date: "2026-05-05", status: "Hot",        value: "₹3,20,000", href: "/leads" },
  { id: "3",  sourceId: "indiamart",  sourceName: "IndiaMart",  type: "Lead",    title: "Sunrise Retailers — Pune",          subtitle: "Terry towels 200 GSM, sample request",   date: "2026-05-05", status: "Warm",       value: "₹95,000",   href: "/leads" },
  { id: "4",  sourceId: "indiamart",  sourceName: "IndiaMart",  type: "Lead",    title: "Kumar Wholesale — Surat",           subtitle: "Winter blanket collection bulk",          date: "2026-05-04", status: "New",        value: "₹2,10,000", href: "/leads" },
  { id: "5",  sourceId: "tradeindia", sourceName: "TradeIndia", type: "Lead",    title: "Patel Brothers — Ahmedabad",        subtitle: "Bath towels corporate gifting 2000 pcs", date: "2026-05-06", status: "Hot",        value: "₹4,50,000", href: "/leads" },
  { id: "6",  sourceId: "tradeindia", sourceName: "TradeIndia", type: "Lead",    title: "Verma Stores — Jaipur",             subtitle: "Curtain fabric sample request",           date: "2026-05-05", status: "Cold",       value: "₹45,000",   href: "/leads" },
  { id: "7",  sourceId: "tradeindia", sourceName: "TradeIndia", type: "Lead",    title: "National Distributors — Kolkata",   subtitle: "Hand towel OEM 5000 pcs inquiry",        date: "2026-05-04", status: "Warm",       value: "₹1,60,000", href: "/leads" },
  { id: "8",  sourceId: "busy-erp",   sourceName: "Busy ERP",   type: "Order",   title: "INV-2026-0421 — Sharma Textiles",   subtitle: "500 units premium bedsheets dispatched", date: "2026-05-05", status: "Delivered",  value: "₹2,75,000", href: "/customers" },
  { id: "9",  sourceId: "busy-erp",   sourceName: "Busy ERP",   type: "Payment", title: "PAY-2026-0318 — Mehta Exports",     subtitle: "Partial payment against INV-0415",       date: "2026-05-04", status: "Received",   value: "₹1,50,000", href: "/customers" },
  { id: "10", sourceId: "busy-erp",   sourceName: "Busy ERP",   type: "Order",   title: "INV-2026-0420 — Patel Retail",      subtitle: "200 pcs terry towels + 100 blankets",    date: "2026-05-03", status: "In Transit", value: "₹1,88,000", href: "/customers" },
  { id: "11", sourceId: "busy-erp",   sourceName: "Busy ERP",   type: "Invoice", title: "INV-2026-0419 — Kumar Wholesale",   subtitle: "Curtain fabric bulk — payment overdue",  date: "2026-05-02", status: "Overdue",    value: "₹3,40,000", href: "/customers" },
  { id: "12", sourceId: "busy-erp",   sourceName: "Busy ERP",   type: "Order",   title: "INV-2026-0418 — Ramesh Traders",    subtitle: "Cotton bath towels 400 GSM 300 pcs",     date: "2026-05-01", status: "Delivered",  value: "₹92,000",   href: "/customers" },
  { id: "13", sourceId: "whatsapp",   sourceName: "WhatsApp",   type: "Message", title: "Ramesh Traders — Pricing query",    subtitle: "Interested in bulk, asked for catalogue",date: "2026-05-06", status: "Unread",     href: "/conversations" },
  { id: "14", sourceId: "whatsapp",   sourceName: "WhatsApp",   type: "Message", title: "Mehta Exports — Sample request",    subtitle: "Need samples before confirming order",   date: "2026-05-05", status: "Replied",    href: "/conversations" },
  { id: "15", sourceId: "whatsapp",   sourceName: "WhatsApp",   type: "Message", title: "Patel Brothers — Delivery update",  subtitle: "Asked for shipment tracking number",     date: "2026-05-05", status: "Replied",    href: "/conversations" },
  { id: "16", sourceId: "calls",      sourceName: "Calls",      type: "Inbound", title: "+91 98765 43210 — Ramesh Traders",  subtitle: "Towel specs and pricing — 8m 32s",       date: "2026-05-06", status: "Completed",  value: "8m 32s",     href: "/calls" },
  { id: "17", sourceId: "calls",      sourceName: "Calls",      type: "Missed",  title: "+91 87654 32109 — Unknown",         subtitle: "Callback pending, no transcript",        date: "2026-05-05", status: "Missed",     href: "/calls" },
  { id: "18", sourceId: "calls",      sourceName: "Calls",      type: "Outbound",title: "+91 76543 21098 — Kumar Wholesale", subtitle: "Follow-up on pending quotation",         date: "2026-05-04", status: "Completed",  value: "4m 15s",     href: "/calls" },
];

const statusStyles: Record<string, string> = {
  New:         "bg-sky-50 text-sky-700 border-sky-200",
  Hot:         "bg-rose-50 text-rose-700 border-rose-200",
  Warm:        "bg-amber-50 text-amber-700 border-amber-200",
  Cold:        "bg-slate-100 text-slate-600 border-slate-200",
  Delivered:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  Received:    "bg-emerald-50 text-emerald-700 border-emerald-200",
  Completed:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  "In Transit":"bg-indigo-50 text-indigo-700 border-indigo-200",
  Overdue:     "bg-rose-50 text-rose-700 border-rose-200",
  Missed:      "bg-rose-50 text-rose-700 border-rose-200",
  Unread:      "bg-indigo-50 text-indigo-700 border-indigo-200",
  Replied:     "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending:     "bg-amber-50 text-amber-700 border-amber-200",
};

const sourceChipStyles: Record<string, string> = {
  IndiaMart:  "bg-orange-50 text-orange-600 border-orange-200",
  TradeIndia: "bg-teal-50 text-teal-600 border-teal-200",
  "Busy ERP": "bg-indigo-50 text-indigo-600 border-indigo-200",
  WhatsApp:   "bg-emerald-50 text-emerald-600 border-emerald-200",
  Calls:      "bg-sky-50 text-sky-600 border-sky-200",
};

const typeIcons: Record<string, React.ElementType> = {
  Lead:     TrendingUp,
  Order:    Package,
  Invoice:  FileText,
  Payment:  CreditCard,
  Message:  MessageCircle,
  Inbound:  Phone,
  Outbound: Phone,
  Missed:   Phone,
};

const syncBadge: Record<SyncStatus, { pill: string; dot: string; label: string }> = {
  Connected:       { pill: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500",         label: "Connected" },
  Active:          { pill: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500 animate-pulse", label: "Live" },
  "Not Connected": { pill: "bg-[#F5F6FA] text-[#8B8FA8] border-[#E8EAF2]",     dot: "bg-[#8B8FA8]",           label: "Not Connected" },
};

const insights: AIInsight[] = [
  { type: "critical",     title: "₹3.4L overdue — Kumar Wholesale",              description: "INV-2026-0419 is 4 days past due. Last WhatsApp contact was 6 days ago.", action: "View invoice", actionHref: "/customers" },
  { type: "opportunity",  title: "Mehta Exports ready to close",                  description: "Hot IndiaMart lead + sample request on WhatsApp + 2 call interactions this week.", action: "View lead", actionHref: "/leads" },
  { type: "suggestion",   title: "2 missed calls need callbacks",                  description: "Unanswered inbound calls in last 24 hours. Follow up before leads go cold.", action: "View calls", actionHref: "/calls" },
  { type: "opportunity",  title: "IndiaMart up 40% — 34 new leads this week",     description: "Highest volume week this month. Assign team members to prevent delayed responses.", action: "View leads", actionHref: "/leads" },
];

const SOURCE_TABS = [{ id: "all", label: "All" }, ...SOURCES.map(s => ({ id: s.id, label: s.name }))];
const TYPE_OPTIONS = ["All Types", "Lead", "Order", "Invoice", "Payment", "Message", "Inbound", "Outbound", "Missed"];
const DATE_OPTIONS = ["Last 7 Days", "Last 30 Days", "Last 3 Months", "All Time"];

export default function DataHubPage() {
  const [activeSource, setActiveSource] = useState("all");
  const [typeFilter,   setTypeFilter]   = useState("All Types");
  const [dateFilter,   setDateFilter]   = useState("Last 30 Days");
  const [search,       setSearch]        = useState("");
  const [syncing,      setSyncing]       = useState(false);

  function syncAll() {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  }

  const rows = useMemo(() =>
    RECORDS.filter(r => {
      if (activeSource !== "all" && r.sourceId !== activeSource) return false;
      if (typeFilter   !== "All Types" && r.type !== typeFilter) return false;
      const q = search.toLowerCase();
      if (q && !r.title.toLowerCase().includes(q) && !r.subtitle.toLowerCase().includes(q)) return false;
      return true;
    }),
  [activeSource, typeFilter, search]);

  const hasFilter = activeSource !== "all" || typeFilter !== "All Types" || search;

  return (
    <div className="space-y-6 min-w-0 w-full">
      <PageHeader title="Data Hub" subtitle="All your connected sources in one place">
        <span className="hidden sm:inline text-xs text-[#8B8FA8]">
          {SOURCES.filter(s => s.status !== "Not Connected").length} of {SOURCES.length} sources active
        </span>
        <button
          onClick={syncAll}
          className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing…" : "Sync All"}
        </button>
      </PageHeader>

      {/* Source cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {SOURCES.map((src) => {
          const badge = syncBadge[src.status];
          const isOff = src.status === "Not Connected";
          const isActive = activeSource === src.id;
          return (
            <button
              key={src.id}
              onClick={() => !isOff && setActiveSource(isActive ? "all" : src.id)}
              disabled={isOff}
              className={`text-left bg-white rounded-2xl border p-4 transition-all ${
                isActive
                  ? "border-indigo-300 ring-2 ring-indigo-100 shadow-sm"
                  : isOff
                  ? "border-[#E8EAF2] opacity-50 cursor-not-allowed"
                  : "border-[#E8EAF2] hover:border-indigo-200 hover:shadow-sm cursor-pointer"
              }`}
            >
              {/* Top row */}
              <div className="flex items-center justify-between mb-3">
                <div className={`h-9 w-9 rounded-xl ${src.iconBg} flex items-center justify-center`}>
                  {isOff
                    ? <WifiOff className="h-4 w-4 text-[#8B8FA8]" />
                    : <src.Icon className={`h-4 w-4 ${src.iconColor}`} />
                  }
                </div>
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.pill}`}>
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${badge.dot}`} />
                  {badge.label}
                </span>
              </div>

              {/* Name */}
              <p className="text-sm font-bold text-[#0F1117] leading-tight truncate">{src.name}</p>
              <p className="text-[11px] text-[#8B8FA8] mt-0.5 truncate">{src.description}</p>

              {/* Stats */}
              <div className="mt-3 pt-3 border-t border-[#F5F6FA] flex items-end justify-between">
                <div>
                  <p className="text-xl font-bold text-[#0F1117] leading-none">
                    {src.records > 0 ? src.records.toLocaleString() : "—"}
                  </p>
                  <p className="text-[10px] text-[#8B8FA8] mt-0.5">{src.recordLabel}</p>
                </div>
                <div className="text-right">
                  <p className={`text-[11px] font-semibold ${src.trendColor}`}>{src.trend}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-0.5">
                    {isOff ? (
                      <span className="text-indigo-500 font-semibold">Connect →</span>
                    ) : (
                      `Synced ${src.lastSync}`
                    )}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Activity,      bg: "bg-indigo-50",  color: "text-indigo-600",  label: "Total Records",   value: RECORDS.length.toLocaleString() + "+" },
          { icon: CheckCircle2,  bg: "bg-emerald-50", color: "text-emerald-600", label: "Active Sources",  value: "5 of 6" },
          { icon: Zap,           bg: "bg-amber-50",   color: "text-amber-600",   label: "New Today",       value: "78" },
          { icon: AlertCircle,   bg: "bg-rose-50",    color: "text-rose-600",    label: "Needs Attention", value: "3" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#E8EAF2] rounded-xl px-4 py-3 flex items-center gap-3">
            <div className={`h-8 w-8 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <div>
              <p className="text-base font-bold text-[#0F1117] leading-none">{s.value}</p>
              <p className="text-[11px] text-[#8B8FA8] mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Records + Insights */}
      <div className="flex flex-col xl:flex-row gap-5 min-w-0">
        {/* Table card */}
        <div className="flex-1 min-w-0 bg-white border border-[#E8EAF2] rounded-2xl overflow-hidden">
          {/* Card header */}
          <div className="px-5 py-4 border-b border-[#E8EAF2]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-[#0F1117]">All Records</p>
                <p className="text-xs text-[#8B8FA8]">{rows.length} records match your filters</p>
              </div>
              <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 transition-colors">
                Export CSV <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {/* Source tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
              {SOURCE_TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveSource(t.id)}
                  className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap transition-all ${
                    activeSource === t.id
                      ? "bg-indigo-600 text-white"
                      : "bg-[#F5F6FA] text-[#8B8FA8] hover:bg-[#E8EAF2] hover:text-[#0F1117]"
                  }`}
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
                onChange={e => setSearch(e.target.value)}
                placeholder="Search records…"
                className="w-full pl-7 pr-3 py-1.5 text-xs bg-white border border-[#E8EAF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="text-xs bg-white border border-[#E8EAF2] rounded-lg px-2.5 py-1.5 text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="text-xs bg-white border border-[#E8EAF2] rounded-lg px-2.5 py-1.5 text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {DATE_OPTIONS.map(o => <option key={o}>{o}</option>)}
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

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr className="border-b border-[#E8EAF2]">
                  {["Source", "Type", "Record", "Date", "Status", "Value", ""].map(h => (
                    <th key={h} className="text-left text-[10px] font-bold text-[#8B8FA8] uppercase tracking-wider px-4 py-2.5 first:pl-5 last:pr-5 bg-[#F5F6FA]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA]">
                {rows.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-sm text-[#8B8FA8]">No records match</td></tr>
                ) : rows.map(rec => {
                  const TypeIcon = typeIcons[rec.type] ?? FileText;
                  const statusCls = statusStyles[rec.status] ?? "bg-[#F5F6FA] text-[#8B8FA8] border-[#E8EAF2]";
                  const srcCls   = sourceChipStyles[rec.sourceName] ?? "bg-slate-100 text-slate-600 border-slate-200";
                  return (
                    <tr key={rec.id} className="group hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-4 py-3 pl-5">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${srcCls}`}>
                          {rec.sourceName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <TypeIcon className="h-3 w-3 text-[#8B8FA8] shrink-0" />
                          <span className="text-[11px] text-[#6B7280]">{rec.type}</span>
                        </div>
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
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${statusCls}`}>
                          {rec.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-xs font-bold text-[#0F1117]">{rec.value ?? "—"}</span>
                      </td>
                      <td className="px-4 py-3 pr-5">
                        {rec.href && (
                          <Link href={rec.href} className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <ExternalLink className="h-3.5 w-3.5 text-indigo-500 hover:text-indigo-700" />
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insights */}
        <div className="xl:w-[270px] shrink-0">
          <AIInsightPanel insights={insights} defaultOpen />
        </div>
      </div>
    </div>
  );
}
