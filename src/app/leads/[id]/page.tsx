"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Phone, MessageCircle, MapPin, User,
  Clock, Calendar, Package, Sparkles,
  CheckCircle2, ArrowRight, FileText, IndianRupee,
} from "lucide-react";
import { getLeadById, convertLead, type ApiLeadFull, isAnswered } from "@/lib/api";
import { LeadScorePill } from "@/components/lead-score-pill";
import { DataCard } from "@/components/data-card";
import { cn } from "@/lib/utils";
import type { AIScore, LeadStage } from "@/lib/types";

function formatCurrency(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

function formatDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function daysAgo(d: string | null): number {
  if (!d) return 0;
  return Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
}

const stageConfig: Record<string, { bg: string; text: string; dot: string; border: string }> = {
  "Inquiry":       { bg: "bg-sky-50",     text: "text-sky-700",     dot: "bg-sky-400",     border: "border-sky-200"     },
  "Need Analysis": { bg: "bg-amber-50",   text: "text-amber-700",   dot: "bg-amber-400",   border: "border-amber-200"   },
  "Demo/Sample":   { bg: "bg-violet-50",  text: "text-violet-700",  dot: "bg-violet-400",  border: "border-violet-200"  },
  "Negotiation":   { bg: "bg-orange-50",  text: "text-orange-700",  dot: "bg-orange-400",  border: "border-orange-200"  },
  "Closing":       { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400", border: "border-emerald-200" },
  "Lost":          { bg: "bg-rose-50",    text: "text-rose-700",    dot: "bg-rose-400",    border: "border-rose-200"    },
};

const STAGES: LeadStage[] = ["Inquiry", "Need Analysis", "Demo/Sample", "Negotiation", "Closing", "Lost"];

const aiRecommendations: Record<string, { title: string; body: string; action: string }> = {
  "Inquiry":       { title: "Claim this lead and call within 1 hour", body: "Personal follow-up call within 60 minutes increases conversion 7×. Claim now and dial.", action: "Call Now" },
  "Need Analysis": { title: "Schedule need analysis call", body: "Send catalogue, photos and company info on WhatsApp first. Then call to understand exact product, quantity and delivery timeline.", action: "Send WhatsApp" },
  "Demo/Sample":   { title: "Arrange video call demo and dispatch sample", body: "Customer has confirmed interest. Schedule a video call and dispatch a small trial shipment for quality approval.", action: "Schedule Video Call" },
  "Negotiation":   { title: "Share final quotation — close within 48 hours", body: "Leads in negotiation for 3+ days have 60% drop-off. Share volume-price quotation with GST breakup today.", action: "Send Quotation" },
  "Closing":       { title: "Order confirmed — create in Busy ERP", body: "Create the sale order in Busy ERP, arrange dispatch, and share tracking details on WhatsApp.", action: "Create in Busy ERP" },
  "Lost":          { title: "Re-engage after 30 days with a seasonal offer", body: "Schedule a WhatsApp re-engagement with a new seasonal collection or limited-time offer.", action: "Schedule Follow-up" },
};

const TABS = ["Activity", "Enquiries", "Details", "Notes"] as const;
type Tab = typeof TABS[number];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [data, setData] = useState<ApiLeadFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("Activity");
  const [note, setNote] = useState("");
  const [localNotes, setLocalNotes] = useState<string[]>([]);
  const [converting, setConverting] = useState(false);
  const [convertDone, setConvertDone] = useState(false);

  useEffect(() => {
    getLeadById(id)
      .then((d) => { setData(d); setLocalNotes([]); })
      .catch(() => setError("Could not load lead. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleConvert() {
    if (!data || converting) return;
    setConverting(true);
    try {
      const res = await convertLead(id, "Frequent");
      setConvertDone(true);
      setData((prev) => prev ? { ...prev, lead: { ...prev.lead, stage: "Closing" } } : prev);
      setTimeout(() => router.push(`/customers/${res.customerId}`), 1500);
    } catch {
      alert("Failed to convert lead. Please try again.");
    } finally {
      setConverting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 w-24 bg-[#F0F1F8] rounded animate-pulse" />
        <div className="bg-white rounded-2xl border border-[#E8EAF2] p-5 h-48 animate-pulse" />
        <div className="bg-white rounded-2xl border border-[#E8EAF2] p-5 h-24 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link href="/leads" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117]">
          <ArrowLeft className="h-3.5 w-3.5" />Back to Leads
        </Link>
        <div className="text-center py-12 text-rose-600 text-sm bg-rose-50 rounded-2xl border border-rose-200">
          {error ?? "Lead not found."}
        </div>
      </div>
    );
  }

  const { lead, enquiries, notes, calls } = data;
  const stageCfg = stageConfig[lead.stage] ?? stageConfig["Inquiry"];
  const rec = aiRecommendations[lead.stage] ?? aiRecommendations["Inquiry"];
  const stageIndex = STAGES.indexOf(lead.stage as LeadStage);
  const daysOld = daysAgo(lead.createdAt);
  const canConvert = lead.stage !== "Closing" && lead.stage !== "Lost" && !convertDone;

  return (
    <div className="space-y-5 min-w-0 w-full max-w-5xl">
      <Link href="/leads" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117] transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Leads
      </Link>

      {/* Hero card */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] p-5 card-shadow">
        <div className="flex flex-wrap gap-5">
          <div className="flex items-start gap-4 flex-1 min-w-[220px]">
            <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center shrink-0">
              <span className="text-lg font-bold text-white">
                {lead.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0F1117]">{lead.name}</h1>
              {lead.companyName && <p className="text-xs text-[#8B8FA8] mt-0.5">{lead.companyName}</p>}
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                  <Phone className="h-3 w-3" />{lead.phone}
                </span>
                {lead.city && (
                  <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                    <MapPin className="h-3 w-3" />{lead.city}
                  </span>
                )}
                {lead.assignedToName && (
                  <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                    <User className="h-3 w-3" />Assigned: {lead.assignedToName}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border", stageCfg.bg, stageCfg.text, stageCfg.border)}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", stageCfg.dot)} />
                  {lead.stage}
                </span>
                {lead.aIScore && <LeadScorePill score={lead.aIScore as AIScore} showPulse />}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Deal Value",       value: lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "—",    icon: IndianRupee, bg: "bg-indigo-50", text: "text-indigo-600" },
              { label: "Days in Pipeline", value: `${daysOld}d`,                                                       icon: Clock,       bg: "bg-amber-50",  text: "text-amber-600" },
              { label: "Enquiries",        value: String(lead.enquiryCount),                                           icon: Package,     bg: "bg-sky-50",    text: "text-sky-600" },
              { label: "Created",          value: formatDate(lead.createdAt),                                          icon: Calendar,    bg: "bg-slate-100", text: "text-slate-600" },
            ].map((s) => (
              <div key={s.label} className="bg-[#F5F6FA] rounded-xl p-3 min-w-[100px]">
                <div className={cn("h-7 w-7 rounded-lg flex items-center justify-center mb-2", s.bg)}>
                  <s.icon className={cn("h-3.5 w-3.5", s.text)} />
                </div>
                <p className="text-[10px] font-semibold text-[#8B8FA8] uppercase tracking-wider">{s.label}</p>
                <p className="text-sm font-bold text-[#0F1117] mt-0.5 truncate">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stage progress bar */}
        <div className="mt-5 pt-4 border-t border-[#E8EAF2]">
          <p className="text-[10px] font-bold text-[#8B8FA8] uppercase tracking-wider mb-2">Pipeline Progress</p>
          <div className="flex items-center gap-1">
            {STAGES.map((s, i) => {
              const cfg = stageConfig[s];
              const isPast    = i < stageIndex;
              const isCurrent = i === stageIndex;
              return (
                <div key={s} className="flex-1 flex flex-col items-center gap-1">
                  <div className={cn("h-2 w-full rounded-full transition-all", isCurrent ? cfg.dot : isPast ? "bg-indigo-200" : "bg-[#E8EAF2]")} />
                  <span className={cn("text-[9px] font-semibold hidden sm:block truncate w-full text-center", isCurrent ? cfg.text : isPast ? "text-indigo-400" : "text-[#C4C8D4]")}>
                    {s}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mt-4">
          <Link href="/conversations">
            <button className="flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-emerald-600 transition-colors">
              <MessageCircle className="h-3.5 w-3.5" />WhatsApp
            </button>
          </Link>
          <Link href="/calls">
            <button className="flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-indigo-700 transition-colors">
              <Phone className="h-3.5 w-3.5" />Call
            </button>
          </Link>
          <Link href={`/customers/${lead.customerId}`}>
            <button className="flex items-center gap-1.5 bg-white border border-[#E8EAF2] text-[#6B7280] text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-[#F5F6FA] transition-colors">
              <User className="h-3.5 w-3.5" />View Customer
            </button>
          </Link>
          {canConvert && (
            <button
              onClick={handleConvert}
              disabled={converting}
              className="flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {converting ? "Converting…" : "Convert to Customer"}
            </button>
          )}
          {convertDone && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
              <CheckCircle2 className="h-3.5 w-3.5" />Converted — redirecting…
            </span>
          )}
        </div>
      </div>

      {/* AI recommendation banner */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-0.5">AI Recommendation</p>
            <p className="text-sm font-bold text-indigo-800">{rec.title}</p>
            <p className="text-xs text-indigo-600 mt-1 leading-relaxed">{rec.body}</p>
          </div>
          <button className="shrink-0 flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap">
            {rec.action} <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div>
        <div className="flex gap-1 bg-white border border-[#E8EAF2] rounded-xl p-1 w-fit mb-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-semibold transition-all",
                activeTab === tab
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-[#6B7280] hover:text-[#0F1117] hover:bg-[#F5F6FA]"
              )}
            >
              {tab}
              {tab === "Enquiries" && enquiries.length > 0 && (
                <span className="ml-1.5 text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">
                  {enquiries.length}
                </span>
              )}
              {tab === "Notes" && (notes.length + localNotes.length) > 0 && (
                <span className="ml-1.5 text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                  {notes.length + localNotes.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Activity Tab */}
        {activeTab === "Activity" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <DataCard title="Recent Calls" description="Calls linked to this customer">
                {calls.length === 0 ? (
                  <p className="text-xs text-[#8B8FA8] italic">No calls recorded yet.</p>
                ) : (
                  <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-[#E8EAF2]" />
                    <div className="space-y-4 pl-10">
                      {calls.map((call) => {
                        const answered = isAnswered(call.callStatus);
                        return (
                          <div key={call.id} className="relative">
                            <div className={cn("absolute -left-10 h-7 w-7 rounded-full flex items-center justify-center border-2 border-white", answered ? "bg-emerald-100" : "bg-rose-100")}>
                              <Phone className={cn("h-3.5 w-3.5", answered ? "text-emerald-600" : "text-rose-500")} />
                            </div>
                            <div className="bg-[#F5F6FA] rounded-xl p-3 border border-[#E8EAF2]">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-[#0F1117]">
                                  {answered ? "Answered" : "Missed"} · {call.direction === "inbound" || call.direction === "INBOUND" ? "Inbound" : "Outbound"}
                                  {answered && call.durationSeconds ? ` · ${Math.floor(call.durationSeconds / 60)}:${String(call.durationSeconds % 60).padStart(2, "0")}` : ""}
                                </p>
                                <span className="text-[10px] text-[#8B8FA8] shrink-0">
                                  {call.calledAt ? new Date(call.calledAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—"}
                                </span>
                              </div>
                              {call.aPIMISSummary && (
                                <p className="text-[11px] text-[#6B7280] mt-1 leading-relaxed">{call.aPIMISSummary}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </DataCard>
            </div>

            <div className="space-y-4">
              <DataCard title="Lead Summary">
                <div className="space-y-2.5">
                  {[
                    { label: "Days in pipeline",  value: `${daysOld} days`,                       warn: daysOld > 10 },
                    { label: "Last activity",      value: formatDate(lead.lastActivityDate),        warn: daysAgo(lead.lastActivityDate) > 7 },
                    { label: "Assigned to",        value: lead.assignedToName ?? "Unassigned",      warn: !lead.assignedToName },
                    { label: "Est. value",         value: lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "—", warn: false },
                    { label: "AI score reason",    value: lead.aIScoreReason ?? "—",               warn: false },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-start gap-2">
                      <span className="text-xs text-[#8B8FA8] shrink-0">{item.label}</span>
                      <span className={cn("text-xs font-semibold text-right", item.warn ? "text-rose-600" : "text-[#0F1117]")}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        )}

        {/* Enquiries Tab */}
        {activeTab === "Enquiries" && (
          <DataCard title="Enquiries" description="All enquiries linked to this lead" noPadding>
            {enquiries.length === 0 ? (
              <p className="text-center py-12 text-[#8B8FA8] text-sm">No enquiries recorded yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E8EAF2]">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Source</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Product</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">City</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Details</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F6FA]">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-[#F5F6FA] transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold text-[#6B7280] bg-[#F5F6FA] border border-[#E8EAF2] px-2 py-0.5 rounded-full">
                          {enq.source}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#0F1117]">{enq.productName ?? "—"}</td>
                      <td className="px-4 py-3 text-xs text-[#6B7280]">{enq.buyerCity ?? "—"}</td>
                      <td className="px-4 py-3 text-xs text-[#6B7280] max-w-[200px] truncate">{enq.rawText ?? "—"}</td>
                      <td className="px-4 py-3 text-right text-[11px] text-[#8B8FA8]">{formatDate(enq.enquiryDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </DataCard>
        )}

        {/* Details Tab */}
        {activeTab === "Details" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DataCard title="Contact Information">
              <div className="space-y-0">
                {[
                  { label: "Full Name",     value: lead.name },
                  { label: "Phone",         value: lead.phone },
                  { label: "Company",       value: lead.companyName ?? "—" },
                  { label: "City",          value: lead.city ?? "—" },
                  { label: "Segment",       value: lead.segment },
                  { label: "Customer ID",   value: lead.customerId },
                  { label: "Lead ID",       value: lead.id },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center py-2.5 border-b border-[#F5F6FA] last:border-0 gap-3">
                    <span className="text-xs text-[#8B8FA8] shrink-0">{row.label}</span>
                    <span className="text-xs font-semibold text-[#0F1117] text-right truncate max-w-[200px]">{row.value}</span>
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Lead Information">
              <div className="space-y-0">
                {[
                  { label: "Stage",          value: lead.stage },
                  { label: "AI Score",       value: lead.aIScore ?? "—" },
                  { label: "Score Reason",   value: lead.aIScoreReason ?? "—" },
                  { label: "Est. Value",     value: lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "—" },
                  { label: "Assigned To",    value: lead.assignedToName ?? "Unassigned" },
                  { label: "Enquiries",      value: String(lead.enquiryCount) },
                  { label: "Created On",     value: formatDate(lead.createdAt) },
                  { label: "Last Activity",  value: formatDate(lead.lastActivityDate) },
                  ...(lead.lostAt ? [{ label: "Lost On", value: formatDate(lead.lostAt) }] : []),
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center py-2.5 border-b border-[#F5F6FA] last:border-0 gap-3">
                    <span className="text-xs text-[#8B8FA8] shrink-0">{row.label}</span>
                    <span className="text-xs font-semibold text-[#0F1117] text-right">{row.value}</span>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === "Notes" && (
          <DataCard title="Notes" description="Internal notes for this lead">
            <div className="space-y-3">
              {notes.length === 0 && localNotes.length === 0 && (
                <p className="text-xs text-[#8B8FA8] italic">No notes yet. Add a note below.</p>
              )}
              {notes.map((n) => (
                <div key={n.id} className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  <p className="text-xs text-[#6B7280] leading-relaxed">{n.body}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-1.5">
                    {n.createdByName ?? "Team"} · {formatDate(n.createdAt)}
                  </p>
                </div>
              ))}
              {localNotes.map((n, i) => (
                <div key={`local-${i}`} className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  <p className="text-xs text-[#6B7280] leading-relaxed">{n}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-1.5">Added just now</p>
                </div>
              ))}
              <div className="pt-2 border-t border-[#E8EAF2]">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Type a note about this lead…"
                  rows={3}
                  className="w-full text-xs bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2.5 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"
                />
                <button
                  onClick={() => { if (note.trim()) { setLocalNotes((prev) => [...prev, note.trim()]); setNote(""); } }}
                  className="mt-2 flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  <FileText className="h-3.5 w-3.5" />Save Note
                </button>
              </div>
            </div>
          </DataCard>
        )}
      </div>
    </div>
  );
}
