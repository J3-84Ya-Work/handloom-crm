"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Phone, MessageCircle, MapPin, User,
  Clock, Calendar, TrendingUp, Package, Sparkles,
  CheckCircle2, ArrowRight, Edit3, FileText, Tag,
  IndianRupee,
} from "lucide-react";
import { leads } from "@/lib/mock-data";
import { SourceBadge } from "@/components/source-badge";
import { LeadScorePill } from "@/components/lead-score-pill";
import { DataCard } from "@/components/data-card";
import { cn } from "@/lib/utils";
import type { LeadStage } from "@/lib/mock-data";

/* ─── helpers ─── */
function formatCurrency(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/* ─── Stage config (pastel only) ─── */
const stageConfig: Record<LeadStage, { bg: string; text: string; dot: string; border: string }> = {
  New:         { bg: "bg-sky-50",      text: "text-sky-700",     dot: "bg-sky-400",      border: "border-sky-200" },
  Contacted:   { bg: "bg-indigo-50",   text: "text-indigo-700",  dot: "bg-indigo-400",   border: "border-indigo-200" },
  Interested:  { bg: "bg-amber-50",    text: "text-amber-700",   dot: "bg-amber-400",    border: "border-amber-200" },
  Negotiating: { bg: "bg-violet-50",   text: "text-violet-700",  dot: "bg-violet-400",   border: "border-violet-200" },
  Won:         { bg: "bg-emerald-50",  text: "text-emerald-700", dot: "bg-emerald-400",  border: "border-emerald-200" },
  Lost:        { bg: "bg-rose-50",     text: "text-rose-700",    dot: "bg-rose-400",     border: "border-rose-200" },
};

const STAGES: LeadStage[] = ["New", "Contacted", "Interested", "Negotiating", "Won", "Lost"];

/* ─── AI recommendation per stage ─── */
const aiRecommendations: Record<LeadStage, { title: string; body: string; action: string }> = {
  New:         { title: "Call within 1 hour — first response is critical",                   body: "New leads contacted within 60 minutes are 7× more likely to convert. Assign immediately and make first call.",                                    action: "Schedule Call" },
  Contacted:   { title: "Send product catalogue on WhatsApp",                               body: "You have made first contact. Share the product catalogue and price list to keep momentum. Follow up in 24 hours.",                               action: "Send WhatsApp" },
  Interested:  { title: "Share customised quotation today",                                  body: "This lead has shown interest. Send a personalised quotation with volume discounts to move them to negotiation stage.",                             action: "Create Quotation" },
  Negotiating: { title: "Close within 48 hours — high drop-off risk after 3 days",          body: "Leads in negotiation for 3+ days have a 60% drop-off rate. Call today, address objections, and offer a small incentive to close.",               action: "Call Now" },
  Won:         { title: "Convert to customer and raise first order",                         body: "Lead is won! Create the customer profile, raise the first order in Busy ERP, and set a 30-day follow-up reminder for repeat purchase.",          action: "Create Order" },
  Lost:        { title: "Re-engage after 30 days with a seasonal offer",                    body: "Lost leads can be re-activated. Schedule a re-engagement message after 30 days with a new seasonal collection or price revision.",               action: "Schedule Follow-up" },
};

/* ─── Build activity timeline from lead data ─── */
function buildTimeline(lead: typeof leads[0]) {
  const events = [];

  // Lead created
  events.push({
    id: "ev-created",
    type: "enquiry" as const,
    icon: Tag,
    iconBg: "bg-sky-100",
    iconColor: "text-sky-600",
    title: `Lead received from ${lead.source}`,
    description: `Enquiry for ${lead.productInterest} — potential value ${formatCurrency(lead.value)}`,
    date: formatDate(lead.createdAt),
    badge: lead.source,
  });

  // Stage-based history
  const stageIndex = STAGES.indexOf(lead.stage);

  if (stageIndex >= 1) {
    events.push({
      id: "ev-contacted",
      type: "call" as const,
      icon: Phone,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      title: "First contact made — introduction call",
      description: `Introduced product range and pricing for ${lead.productInterest}. Customer showed ${lead.aiScore === "Hot" ? "strong" : lead.aiScore === "Warm" ? "moderate" : "mild"} interest.`,
      date: formatDate(new Date(new Date(lead.createdAt).getTime() + 86400000).toISOString().split("T")[0]),
      badge: null,
    });
  }

  if (stageIndex >= 1) {
    events.push({
      id: "ev-wa-catalog",
      type: "whatsapp" as const,
      icon: MessageCircle,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      title: "Product catalogue shared on WhatsApp",
      description: `Sent catalogue PDF and wholesale rate card for ${lead.productInterest}`,
      date: formatDate(new Date(new Date(lead.createdAt).getTime() + 2 * 86400000).toISOString().split("T")[0]),
      badge: null,
    });
  }

  if (stageIndex >= 2) {
    events.push({
      id: "ev-interested",
      type: "call" as const,
      icon: Phone,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      title: "Follow-up call — customer confirmed interest",
      description: `Customer confirmed requirement for ${lead.productInterest}. Requested detailed quotation with delivery timeline.`,
      date: formatDate(new Date(new Date(lead.createdAt).getTime() + 4 * 86400000).toISOString().split("T")[0]),
      badge: null,
    });
  }

  if (stageIndex >= 3) {
    events.push({
      id: "ev-quotation",
      type: "note" as const,
      icon: FileText,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      title: "Quotation sent",
      description: `Quotation of ${formatCurrency(lead.value)} sent for ${lead.productInterest}. Customer requested 5% discount on bulk.`,
      date: formatDate(lead.lastFollowUp ?? lead.createdAt),
      badge: null,
    });
  }

  if (stageIndex >= 4) {
    events.push({
      id: "ev-won",
      type: "order" as const,
      icon: CheckCircle2,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      title: "Lead WON — order confirmed",
      description: `${formatCurrency(lead.value)} order confirmed for ${lead.productInterest}. Forwarded to Busy ERP for invoicing.`,
      date: formatDate(lead.lastFollowUp ?? lead.createdAt),
      badge: null,
    });
  }

  if (lead.stage === "Lost") {
    events.push({
      id: "ev-lost",
      type: "note" as const,
      icon: ArrowLeft,
      iconBg: "bg-rose-100",
      iconColor: "text-rose-500",
      title: "Lead marked as Lost",
      description: `Reason: ${lead.notes ?? "No response after multiple follow-ups. Customer may have gone to competitor."}`,
      date: formatDate(lead.lastFollowUp ?? lead.createdAt),
      badge: null,
    });
  }

  if (lead.lastFollowUp && lead.stage !== "Won" && lead.stage !== "Lost") {
    events.push({
      id: "ev-lastfollowup",
      type: "whatsapp" as const,
      icon: MessageCircle,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      title: "Last follow-up message sent",
      description: "Sent follow-up message to check on decision status and address any queries.",
      date: formatDate(lead.lastFollowUp),
      badge: null,
    });
  }

  return events.reverse();
}

const TABS = ["Activity", "Details", "Notes"] as const;
type Tab = typeof TABS[number];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const lead = leads.find((l) => l.id === id) ?? leads[0];
  const [activeTab, setActiveTab] = useState<Tab>("Activity");
  const [note, setNote] = useState("");
  const [savedNotes, setSavedNotes] = useState<string[]>(
    lead.notes ? [lead.notes] : []
  );

  const stage = stageConfig[lead.stage];
  const rec   = aiRecommendations[lead.stage];
  const timeline = buildTimeline(lead);
  const stageIndex = STAGES.indexOf(lead.stage);

  return (
    <div className="space-y-5 min-w-0 w-full max-w-5xl">
      {/* Back */}
      <Link
        href="/leads"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Leads
      </Link>

      {/* Hero card */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] p-5 card-shadow">
        <div className="flex flex-wrap gap-5">
          {/* Avatar + core info */}
          <div className="flex items-start gap-4 flex-1 min-w-[220px]">
            <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center shrink-0">
              <span className="text-lg font-bold text-white">
                {lead.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0F1117]">{lead.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                  <Phone className="h-3 w-3" />{lead.phone}
                </span>
                <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                  <MapPin className="h-3 w-3" />{lead.city}
                </span>
                <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                  <User className="h-3 w-3" />Assigned: {lead.assignee}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border", stage.bg, stage.text, stage.border)}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", stage.dot)} />
                  {lead.stage}
                </span>
                <LeadScorePill score={lead.aiScore} showPulse />
                <SourceBadge source={lead.source} size="sm" />
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Deal Value",    value: formatCurrency(lead.value), icon: IndianRupee, bg: "bg-indigo-50",  text: "text-indigo-600" },
              { label: "Days in Pipeline", value: `${lead.daysOld}d`,      icon: Clock,       bg: "bg-amber-50",   text: "text-amber-600" },
              { label: "Product",       value: lead.productInterest,       icon: Package,     bg: "bg-sky-50",     text: "text-sky-600" },
              { label: "Created",       value: formatDate(lead.createdAt), icon: Calendar,    bg: "bg-slate-100",  text: "text-slate-600" },
            ].map(s => (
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
              const isPast   = i < stageIndex;
              const isCurrent = i === stageIndex;
              return (
                <div key={s} className="flex-1 flex flex-col items-center gap-1">
                  <div className={cn(
                    "h-2 w-full rounded-full transition-all",
                    isCurrent ? cfg.dot : isPast ? "bg-indigo-200" : "bg-[#E8EAF2]"
                  )} />
                  <span className={cn("text-[9px] font-semibold hidden sm:block truncate w-full text-center",
                    isCurrent ? cfg.text : isPast ? "text-indigo-400" : "text-[#C4C8D4]"
                  )}>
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
          {lead.customerId && (
            <Link href={`/customers/${lead.customerId}`}>
              <button className="flex items-center gap-1.5 bg-white border border-[#E8EAF2] text-[#6B7280] text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-[#F5F6FA] transition-colors">
                <User className="h-3.5 w-3.5" />View Customer
              </button>
            </Link>
          )}
          <button className="flex items-center gap-1.5 bg-white border border-[#E8EAF2] text-[#6B7280] text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-[#F5F6FA] transition-colors">
            <Edit3 className="h-3.5 w-3.5" />Edit Lead
          </button>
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
          {TABS.map(tab => (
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
            </button>
          ))}
        </div>

        {/* ── Activity Tab ── */}
        {activeTab === "Activity" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Timeline */}
            <div className="lg:col-span-2">
              <DataCard title="Activity Timeline" description="Full history of this lead">
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-[#E8EAF2]" />
                  <div className="space-y-5 pl-10">
                    {timeline.map((ev) => (
                      <div key={ev.id} className="relative">
                        <div className={cn("absolute -left-10 h-7 w-7 rounded-full flex items-center justify-center border-2 border-white", ev.iconBg)}>
                          <ev.icon className={cn("h-3.5 w-3.5", ev.iconColor)} />
                        </div>
                        <div className="bg-[#F5F6FA] rounded-xl p-3 border border-[#E8EAF2]">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#0F1117] leading-snug">{ev.title}</p>
                            <span className="text-[10px] text-[#8B8FA8] shrink-0 mt-0.5">{ev.date}</span>
                          </div>
                          <p className="text-[11px] text-[#6B7280] mt-1 leading-relaxed">{ev.description}</p>
                          {ev.badge && (
                            <div className="mt-1.5">
                              <SourceBadge source={ev.badge as Parameters<typeof SourceBadge>[0]["source"]} size="sm" />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </DataCard>
            </div>

            {/* Quick stats sidebar */}
            <div className="space-y-4">
              <DataCard title="Lead Score Breakdown">
                <div className="space-y-3">
                  {[
                    { label: "Response Speed",  score: lead.daysOld <= 1 ? 95 : lead.daysOld <= 3 ? 70 : 40, color: "bg-emerald-400" },
                    { label: "Engagement Level",score: lead.aiScore === "Hot" ? 90 : lead.aiScore === "Warm" ? 60 : 30, color: "bg-indigo-400" },
                    { label: "Deal Size",        score: lead.value >= 100000 ? 85 : lead.value >= 50000 ? 60 : 40,       color: "bg-amber-400" },
                    { label: "Stage Progress",   score: Math.round((stageIndex / (STAGES.length - 1)) * 100),            color: "bg-sky-400" },
                  ].map(item => (
                    <div key={item.label}>
                      <div className="flex justify-between mb-1">
                        <span className="text-[11px] text-[#6B7280]">{item.label}</span>
                        <span className="text-[11px] font-semibold text-[#0F1117]">{item.score}%</span>
                      </div>
                      <div className="h-1.5 bg-[#E8EAF2] rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all", item.color)} style={{ width: `${item.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>

              <DataCard title="Follow-up Summary">
                <div className="space-y-2.5">
                  {[
                    { label: "Days in pipeline",  value: `${lead.daysOld} days`,                                            warn: lead.daysOld > 10 },
                    { label: "Last follow-up",    value: lead.lastFollowUp ? formatDate(lead.lastFollowUp) : "Not yet",      warn: !lead.lastFollowUp },
                    { label: "Assigned to",       value: lead.assignee,                                                     warn: false },
                    { label: "Potential value",   value: formatCurrency(lead.value),                                        warn: false },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center">
                      <span className="text-xs text-[#8B8FA8]">{item.label}</span>
                      <span className={cn("text-xs font-semibold", item.warn ? "text-rose-600" : "text-[#0F1117]")}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        )}

        {/* ── Details Tab ── */}
        {activeTab === "Details" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DataCard title="Contact Information">
              <div className="space-y-3">
                {[
                  { label: "Full Name",       value: lead.name },
                  { label: "Phone",           value: lead.phone },
                  { label: "City",            value: lead.city },
                  { label: "Source",          value: lead.source },
                  { label: "Lead ID",         value: lead.id },
                  ...(lead.email ? [{ label: "Email", value: lead.email }] : []),
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-[#F5F6FA] last:border-0">
                    <span className="text-xs text-[#8B8FA8]">{row.label}</span>
                    <span className="text-xs font-semibold text-[#0F1117]">{row.value}</span>
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Lead Information">
              <div className="space-y-3">
                {[
                  { label: "Product Interest", value: lead.productInterest },
                  { label: "Stage",            value: lead.stage },
                  { label: "AI Score",         value: lead.aiScore },
                  { label: "Estimated Value",  value: formatCurrency(lead.value) },
                  { label: "Assignee",         value: lead.assignee },
                  { label: "Created On",       value: formatDate(lead.createdAt) },
                  ...(lead.lastFollowUp ? [{ label: "Last Follow-up", value: formatDate(lead.lastFollowUp) }] : []),
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-[#F5F6FA] last:border-0">
                    <span className="text-xs text-[#8B8FA8]">{row.label}</span>
                    <span className="text-xs font-semibold text-[#0F1117]">{row.value}</span>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        )}

        {/* ── Notes Tab ── */}
        {activeTab === "Notes" && (
          <DataCard title="Notes" description="Internal notes for this lead">
            <div className="space-y-3">
              {savedNotes.length === 0 && (
                <p className="text-xs text-[#8B8FA8] italic">No notes yet. Add a note below.</p>
              )}
              {savedNotes.map((n, i) => (
                <div key={i} className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  <p className="text-xs text-[#6B7280] leading-relaxed">{n}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-1.5">Added today</p>
                </div>
              ))}
              <div className="pt-2 border-t border-[#E8EAF2]">
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Type a note about this lead…"
                  rows={3}
                  className="w-full text-xs bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2.5 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"
                />
                <button
                  onClick={() => { if (note.trim()) { setSavedNotes(prev => [...prev, note.trim()]); setNote(""); } }}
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
