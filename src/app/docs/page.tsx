"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import { cn } from "@/lib/utils";
import {
  ArrowRight, CheckCircle2, AlertTriangle, Clock, Users,
  Database, Phone, TrendingUp, Globe, RefreshCw,
  Target, BarChart2, AlertCircle, Info, Zap, Star,
  Layers, Bell, Lock, ChevronRight,
} from "lucide-react";

// ── TABS ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview",     label: "Overview" },
  { id: "lifecycle",    label: "Lead Lifecycle" },
  { id: "architecture", label: "Architecture" },
  { id: "rules",        label: "Business Rules" },
  { id: "datamodel",    label: "Data Model" },
  { id: "openq",        label: "Open Questions" },
];

// ── STAGE DATA ────────────────────────────────────────────────────────────────
const STAGES = [
  {
    num: 1,
    name: "Inquiry",
    bg: "bg-sky-50", border: "border-sky-300", text: "text-sky-700", dot: "bg-sky-500",
    trigger: "Lead received from source platform",
    activities: ["Auto-posted to team WhatsApp group", "IVR rings all 7 members simultaneously", "First to click Claim in CRM wins ownership"],
    exit: "Team member claims and makes first call",
  },
  {
    num: 2,
    name: "Need Analysis",
    bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-700", dot: "bg-amber-500",
    trigger: "Lead claimed by team member",
    activities: ["First call made (recorded + transcribed)", "WhatsApp: catalogue, photos, rate card sent", "Need analysis call — product, qty, GSM, delivery"],
    exit: "Exact requirement documented, demo arranged",
  },
  {
    num: 3,
    name: "Demo / Sample",
    bg: "bg-violet-50", border: "border-violet-300", text: "text-violet-700", dot: "bg-violet-500",
    trigger: "Customer confirms product interest",
    activities: ["Video call product demo scheduled", "Mixed trial shipment dispatched", "Customer evaluates sample quality"],
    exit: "Sample approved by customer",
  },
  {
    num: 4,
    name: "Negotiation",
    bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-700", dot: "bg-orange-500",
    trigger: "Sample approved by customer",
    activities: ["Quotation with GST breakup sent", "Volume discount offered on call", "Objections addressed, terms finalized"],
    exit: "Customer agrees to price and terms",
  },
  {
    num: 5,
    name: "Closing",
    bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-700", dot: "bg-emerald-500",
    trigger: "Price and terms agreed",
    activities: ["Order confirmed verbally or on WhatsApp", "Sale order created in Busy ERP", "Dispatch arranged, tracking shared"],
    exit: "Sale order created in Busy ERP",
  },
];

// ── BUSINESS RULES ────────────────────────────────────────────────────────────
const BUSINESS_RULES = [
  { id: "BR-01", icon: Phone,        color: "indigo", rule: "Phone number is the universal customer identifier across all platforms" },
  { id: "BR-02", icon: Users,        color: "sky",    rule: "One lead record per company — multiple enquiries grouped under one record" },
  { id: "BR-03", icon: Zap,          color: "amber",  rule: "Lead claim is first-come-first-served — only one member can own a lead" },
  { id: "BR-04", icon: Bell,         color: "orange", rule: "If a lead is unclaimed for 2 hours, escalate to manager" },
  { id: "BR-05", icon: Clock,        color: "rose",   rule: "Lead auto-marked Lost if no activity for 90 days" },
  { id: "BR-06", icon: RefreshCw,    color: "teal",   rule: "Lost leads scheduled for re-engagement exactly 30 days after being marked Lost" },
  { id: "BR-07", icon: Phone,        color: "sky",    rule: "Calls to existing customers are logged as follow-up, not new leads" },
  { id: "BR-08", icon: Globe,        color: "violet", rule: "Calls to unknown phone numbers are treated as new leads" },
  { id: "BR-09", icon: Database,     color: "emerald",rule: "Busy ERP is the master source for all order, payment, and stock data" },
  { id: "BR-10", icon: Layers,       color: "slate",  rule: "All platforms feed CRM; Busy ERP is the financial counter — no duplication" },
  { id: "BR-11", icon: CheckCircle2, color: "green",  rule: "A lead becomes a customer only after a sale order is created in Busy ERP" },
  { id: "BR-12", icon: Target,       color: "indigo", rule: "Product matching uses 12–15 keyword categories, not exact SKU name match" },
  { id: "BR-13", icon: BarChart2,    color: "amber",  rule: "Cost per lead per source is configurable by owner (e.g. ₹100/lead)" },
  { id: "BR-14", icon: Star,         color: "amber",  rule: "Seasonal customers buy only in specific months (e.g. blanket buyers Oct–Jan)" },
  { id: "BR-15", icon: TrendingUp,   color: "emerald",rule: "Frequent customers = 3+ orders in last 12 months" },
  { id: "BR-16", icon: Star,         color: "violet", rule: "High Value customers = lifetime purchase above ₹2,00,000 (threshold TBC)" },
];

// ── OPEN QUESTIONS ─────────────────────────────────────────────────────────────
const OPEN_QUESTIONS = [
  { id: "OQ-01", q: "What is the URL of the WhatsApp panel you use?",                              why: "Determines BSP vendor, webhook format, API capabilities",    critical: true  },
  { id: "OQ-02", q: "Can the Busy plugin write data back to Busy ERP, or is it read-only?",        why: "Determines if CRM can auto-create sale orders",               critical: true  },
  { id: "OQ-03", q: "Is Busy ERP installed on a local machine or a cloud/hosted server?",          why: "Determines connection architecture",                           critical: true  },
  { id: "OQ-04", q: "What is the name and documentation link for the Busy ERP plugin?",            why: "Required for integration scoping",                             critical: true  },
  { id: "OQ-05", q: "Which vendor provides the IVR parallel calling system?",                      why: "Determines call recording and webhook format",                 critical: true  },
  { id: "OQ-06", q: "Which vendor provides the call transcription service?",                        why: "Determines transcript format and webhook",                     critical: false },
  { id: "OQ-07", q: "What is the project budget?",                                                 why: "Determines scope, timeline, and team size",                    critical: true  },
  { id: "OQ-08", q: "What is the target go-live date?",                                            why: "Determines phase planning",                                    critical: false },
  { id: "OQ-09", q: "Is phased delivery acceptable (Phase 1 in 6 weeks)?",                         why: "Determines planning approach",                                 critical: false },
  { id: "OQ-10", q: "Should historical 24,000 leads be fully migrated, or only last 12 months?",   why: "Determines migration effort and cost",                         critical: false },
  { id: "OQ-11", q: "What is the rupee threshold for 'High Value' customer segment?",              why: "Required for segmentation engine",                             critical: false },
  { id: "OQ-12", q: "Should a salesperson see other team members' leads and revenue?",             why: "Determines access control rules",                              critical: false },
  { id: "OQ-13", q: "Is the team primarily using mobile phones or desktops?",                      why: "Determines UI priority (mobile vs desktop)",                   critical: false },
  { id: "OQ-14", q: "Please share the list of 12–15 product keyword categories",                   why: "Required for product master setup",                            critical: true  },
];

// ── COLOR MAP ─────────────────────────────────────────────────────────────────
type ColorKey = "indigo"|"sky"|"amber"|"orange"|"rose"|"teal"|"emerald"|"violet"|"green"|"slate";
const colorMap: Record<ColorKey, { bg: string; text: string; border: string; dot: string }> = {
  indigo:  { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-200",  dot: "bg-indigo-500"  },
  sky:     { bg: "bg-sky-50",     text: "text-sky-700",     border: "border-sky-200",     dot: "bg-sky-500"     },
  amber:   { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200",   dot: "bg-amber-500"   },
  orange:  { bg: "bg-orange-50",  text: "text-orange-700",  border: "border-orange-200",  dot: "bg-orange-500"  },
  rose:    { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200",    dot: "bg-rose-500"    },
  teal:    { bg: "bg-teal-50",    text: "text-teal-700",    border: "border-teal-200",    dot: "bg-teal-500"    },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
  violet:  { bg: "bg-violet-50",  text: "text-violet-700",  border: "border-violet-200",  dot: "bg-violet-500"  },
  green:   { bg: "bg-green-50",   text: "text-green-700",   border: "border-green-200",   dot: "bg-green-500"   },
  slate:   { bg: "bg-slate-100",  text: "text-slate-700",   border: "border-slate-200",   dot: "bg-slate-400"   },
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB: OVERVIEW
// ─────────────────────────────────────────────────────────────────────────────
function OverviewTab() {
  return (
    <div className="space-y-5">
      {/* Document metadata */}
      <div className="bg-white border border-[#E8EAF2] rounded-xl p-5">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F1117]">Business Requirements Document</h2>
            <p className="text-sm text-[#8B8FA8] mt-0.5">Handloom CRM — Unified Sales & Operations Platform · Prepared by TechGenia</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Draft — Pending Client Sign-off
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-[#E8EAF2]">
          {[
            { label: "Version",      value: "1.1" },
            { label: "Last Updated", value: "12-May-2026" },
            { label: "Meeting 1",    value: "Discovery Call" },
            { label: "Meeting 2",    value: "Process Deep-Dive" },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] font-semibold text-[#8B8FA8] uppercase tracking-wider">{label}</p>
              <p className="text-sm font-semibold text-[#0F1117] mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Sales Staff",  value: "7",     sub: "+ owner & support", color: "indigo" as ColorKey },
          { label: "SKUs",         value: "700",   sub: "12–15 categories",  color: "sky"    as ColorKey },
          { label: "Leads",        value: "24K+",  sub: "accumulated 3–4 yrs",color: "amber" as ColorKey },
          { label: "Sources",      value: "9",     sub: "platforms to unify", color: "violet" as ColorKey },
          { label: "Lead Stages",  value: "5",     sub: "buyer journey steps",color: "emerald"as ColorKey },
          { label: "ERP Sync",     value: "10min", sub: "Busy ERP refresh",  color: "teal"   as ColorKey },
        ].map((stat) => {
          const c = colorMap[stat.color];
          return (
            <div key={stat.label} className={cn("rounded-xl border p-4 text-center", c.bg, c.border)}>
              <p className={cn("text-2xl font-black", c.text)}>{stat.value}</p>
              <p className={cn("text-xs font-bold mt-0.5", c.text)}>{stat.label}</p>
              <p className="text-[10px] text-[#8B8FA8] mt-0.5">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Problem + Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DataCard title="Core Problem (AS-IS)" description="Pain points identified in discovery meetings">
          <div className="space-y-2.5 mt-3">
            {[
              { id: "P1", text: "Same customer in IndiaMart, Busy ERP, WhatsApp as 3 separate records — no unification", sev: "critical" },
              { id: "P2", text: "Leads distributed via WhatsApp group manually — no tracking of claim or follow-up",       sev: "critical" },
              { id: "P3", text: "Call recordings exist but no structured transcript or AI summary",                        sev: "high"     },
              { id: "P4", text: "Analytics done by exporting CSV to ChatGPT — not real-time or scalable",                 sev: "high"     },
              { id: "P5", text: "No formal stage tracking — cannot see where leads are stuck in buyer journey",            sev: "high"     },
              { id: "P6", text: "700 SKUs with no consistent naming across platforms",                                     sev: "medium"   },
              { id: "P7", text: "No customer segment tagging — cannot identify seasonal vs frequent vs lost buyers",       sev: "medium"   },
            ].map(({ id, text, sev }) => (
              <div key={id} className="flex items-start gap-2.5">
                <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5",
                  sev === "critical" ? "bg-rose-100 text-rose-700" :
                  sev === "high"     ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
                )}>{id}</span>
                <p className="text-xs text-[#6B7280] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard title="Business Goals (TO-BE)" description="Target outcomes for this CRM project">
          <div className="space-y-2.5 mt-3">
            {[
              { text: "Unify all data under one phone number identifier",                        pri: "Must Have" },
              { text: "Automate lead capture from all 9 sources — zero manual entry",            pri: "Must Have" },
              { text: "Real-time lead stage tracking (5-stage buyer journey)",                   pri: "Must Have" },
              { text: "AI call summarization: enquiry → need → next action → stage",            pri: "Must Have" },
              { text: "Busy ERP sync: orders, payments, stock visible in CRM",                   pri: "Must Have" },
              { text: "Owner MIS dashboard: conversion by source, cost per lead",               pri: "Must Have" },
              { text: "AI lead scoring and follow-up prioritization",                            pri: "High"      },
              { text: "WhatsApp conversation management from CRM",                               pri: "High"      },
              { text: "Customer segmentation and re-engagement campaigns",                       pri: "Medium"    },
            ].map(({ text, pri }) => (
              <div key={text} className="flex items-start gap-2.5">
                <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 whitespace-nowrap",
                  pri === "Must Have" ? "bg-indigo-100 text-indigo-700" :
                  pri === "High"      ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-600"
                )}>{pri}</span>
                <p className="text-xs text-[#6B7280] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </DataCard>
      </div>

      {/* Stakeholders */}
      <DataCard title="Stakeholders" description="Everyone involved in this project" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Stakeholder</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Role</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Involvement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {[
              { name: "Business Owner",       role: "Decision maker, primary user",          inv: "Defines requirements, approves decisions, reviews MIS daily",        badge: "Client"   },
              { name: "Sales Team (7 people)", role: "Lead handling, calling, WhatsApp",      inv: "Daily CRM users — claim leads, update stages, log notes",            badge: "Client"   },
              { name: "Marketing Person",      role: "Photography, content, campaigns",       inv: "Needs lead source analytics to measure campaign performance",         badge: "Client"   },
              { name: "Kajal",                 role: "Operations / Data support",             inv: "Provides OTPs, shares API credentials, manages data access",          badge: "Client"   },
              { name: "Rishi (TechGenia)",     role: "Business Analyst",                      inv: "Requirements gathering, documentation, mockup design",                badge: "TechGenia"},
              { name: "Jatin (TechGenia)",     role: "Developer / Project Lead",              inv: "Technical architecture, frontend, backend development",              badge: "TechGenia"},
            ].map(({ name, role, inv, badge }) => (
              <tr key={name} className="hover:bg-[#F5F6FA] transition-colors">
                <td className="px-5 py-3">
                  <p className="text-xs font-semibold text-[#0F1117]">{name}</p>
                  <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 inline-block",
                    badge === "Client" ? "bg-sky-50 text-sky-700" : "bg-indigo-50 text-indigo-700"
                  )}>{badge}</span>
                </td>
                <td className="px-4 py-3 text-xs text-[#6B7280]">{role}</td>
                <td className="px-4 py-3 text-xs text-[#6B7280]">{inv}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB: LEAD LIFECYCLE
// ─────────────────────────────────────────────────────────────────────────────
function LeadLifecycleTab() {
  return (
    <div className="space-y-5">
      {/* Visual flow */}
      <DataCard title="5-Stage Buyer Journey" description="Exact lead lifecycle defined by client in Meeting 2 (12-May-2026)">
        <div className="mt-5 overflow-x-auto pb-3">
          <div className="flex items-start gap-0 min-w-max">
            {STAGES.map((stage, i) => (
              <div key={stage.name} className="flex items-center">
                {/* Stage card */}
                <div className={cn("bg-white border-2 rounded-xl p-4 w-44", stage.border)}>
                  <div className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-2.5", stage.bg, stage.text)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", stage.dot)} />
                    STAGE {stage.num}
                  </div>
                  <p className={cn("text-sm font-bold mb-3", stage.text)}>{stage.name}</p>
                  <div className="space-y-1.5">
                    {stage.activities.map((a) => (
                      <p key={a} className="text-[10px] text-[#6B7280] leading-tight flex items-start gap-1">
                        <ChevronRight className="h-3 w-3 text-[#C0C4D6] shrink-0 mt-0.5" />
                        {a}
                      </p>
                    ))}
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-dashed border-[#E8EAF2]">
                    <p className="text-[9px] text-[#8B8FA8] font-semibold uppercase tracking-wider mb-1">Exit Criteria</p>
                    <p className="text-[10px] text-[#0F1117] font-medium leading-tight">{stage.exit}</p>
                  </div>
                </div>
                {/* Arrow connector */}
                {i < STAGES.length - 1 && (
                  <div className="flex items-center px-2 shrink-0">
                    <ArrowRight className="h-5 w-5 text-[#C0C4D6]" />
                  </div>
                )}
              </div>
            ))}

            {/* Lost branch */}
            <div className="flex items-center gap-2 ml-4">
              <div className="flex flex-col items-center gap-1 self-stretch justify-center">
                <div className="text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                  90 days no activity
                </div>
                <div className="w-[2px] h-4 bg-rose-300" />
                <ArrowRight className="h-4 w-4 text-rose-400" />
              </div>
              <div className="bg-white border-2 border-rose-300 rounded-xl p-4 w-44">
                <div className="text-[9px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-2.5 bg-rose-50 text-rose-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                  LOST
                </div>
                <p className="text-sm font-bold mb-3 text-rose-700">Lost</p>
                <div className="space-y-1.5">
                  {["Auto-triggered after 90-day inactivity", "Manual mark by team member", "Re-engage after 30 days"].map((a) => (
                    <p key={a} className="text-[10px] text-[#6B7280] leading-tight flex items-start gap-1">
                      <ChevronRight className="h-3 w-3 text-[#C0C4D6] shrink-0 mt-0.5" />
                      {a}
                    </p>
                  ))}
                </div>
                <div className="mt-3 pt-2.5 border-t border-dashed border-rose-100">
                  <p className="text-[9px] text-rose-500 font-semibold uppercase tracking-wider mb-1">Re-Engage</p>
                  <p className="text-[10px] text-rose-700 font-medium leading-tight">+30 days after Lost mark</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DataCard>

      {/* IVR + Claim + 90-day rule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* IVR flow */}
        <DataCard title="IVR Parallel Calling" description="How inbound calls are handled">
          <div className="mt-4 space-y-0">
            {[
              { n: "01", title: "Customer calls IVR number",       desc: "Single company number",                       color: "sky"    as ColorKey },
              { n: "02", title: "All 7 phones ring simultaneously", desc: "Parallel ring — not sequential",              color: "sky"    as ColorKey },
              { n: "03", title: "First to answer gets the call",    desc: "Assigned to that team member",                color: "indigo" as ColorKey },
              { n: "04", title: "Call auto-recorded by IVR",        desc: "Sent to transcription service",               color: "violet" as ColorKey },
              { n: "05", title: "Transcript → AI Summary",          desc: "Enquiry, need, next action, stage",           color: "emerald"as ColorKey },
              { n: "06", title: "Linked to customer record",        desc: "Matched by phone number in CRM",              color: "teal"   as ColorKey },
            ].map(({ n, title, desc, color }, i) => {
              const c = colorMap[color];
              return (
                <div key={n} className="flex items-start gap-3">
                  <div className="flex flex-col items-center shrink-0">
                    <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-black border-2", c.bg, c.text, c.border)}>
                      {n}
                    </div>
                    {i < 5 && <div className="w-[2px] h-5 bg-[#E8EAF2]" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-xs font-bold text-[#0F1117] leading-tight">{title}</p>
                    <p className="text-[11px] text-[#8B8FA8] mt-0.5">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </DataCard>

        {/* Lead claim */}
        <DataCard title="Lead Claim Logic" description="First-come-first-served system">
          <div className="mt-4 space-y-3">
            {[
              { icon: Bell,          text: "New lead auto-posted to team WhatsApp group",         color: "sky"    as ColorKey },
              { icon: Users,         text: "All 7 members receive notification simultaneously",    color: "indigo" as ColorKey },
              { icon: Zap,           text: "First to click 'Claim' in CRM gets ownership",        color: "amber"  as ColorKey },
              { icon: Lock,          text: "Lead cannot be claimed by more than one member",      color: "rose"   as ColorKey },
              { icon: AlertTriangle, text: "Unclaimed for 2 hours → escalation to manager",      color: "orange" as ColorKey },
            ].map(({ icon: Icon, text, color }) => {
              const c = colorMap[color];
              return (
                <div key={text} className="flex items-center gap-3">
                  <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", c.bg)}>
                    <Icon className={cn("h-4 w-4", c.text)} />
                  </div>
                  <p className="text-xs text-[#6B7280] leading-snug">{text}</p>
                </div>
              );
            })}
          </div>
        </DataCard>

        {/* 90-day rule */}
        <DataCard title="90-Day Lost Rule" description="Automatic lead status management">
          <div className="mt-4 bg-rose-50 border border-rose-200 rounded-xl p-4">
            <p className="text-[11px] font-mono text-rose-800 leading-loose">
              <span className="font-black">IF</span> last_activity_date<br />
              <span className="ml-4 font-black">&lt;</span> TODAY − 90 days<br />
              <span className="font-black">AND</span> stage ≠ &apos;Closing&apos;<br />
              <span className="font-black">THEN</span> stage = &apos;Lost&apos;<br />
              <span className="font-black">AND</span> schedule<br />
              <span className="ml-4">re_engage = +30 days</span>
            </p>
          </div>

          {/* Timeline bar */}
          <div className="mt-4">
            <div className="relative h-3 rounded-full bg-[#F5F6FA] overflow-hidden border border-[#E8EAF2]">
              <div className="absolute left-0 h-full rounded-full bg-gradient-to-r from-sky-300 via-amber-300 to-rose-400" style={{ width: "75%" }} />
              <div className="absolute top-0 h-full w-0.5 bg-rose-600" style={{ left: "75%" }} />
            </div>
            <div className="flex justify-between text-[9px] font-semibold mt-1.5">
              <span className="text-[#8B8FA8]">Last activity</span>
              <span className="text-rose-600">90d → Lost</span>
              <span className="text-amber-600">+30d → Re-engage</span>
            </div>
          </div>
        </DataCard>
      </div>

      {/* Stage reference table */}
      <DataCard title="Stage Reference Table" description="Full definition of each buyer journey stage" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Stage</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Trigger</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Key Activities</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Exit Criteria</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {STAGES.map((stage) => (
              <tr key={stage.name} className="hover:bg-[#F5F6FA] transition-colors">
                <td className="px-5 py-3">
                  <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border", stage.bg, stage.text, stage.border)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", stage.dot)} />
                    {stage.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[#6B7280] max-w-[140px]">{stage.trigger}</td>
                <td className="px-4 py-3 text-xs text-[#6B7280]">
                  <ul className="space-y-0.5">{stage.activities.map((a) => <li key={a}>· {a}</li>)}</ul>
                </td>
                <td className="px-4 py-3 text-xs text-[#0F1117] font-medium max-w-[200px]">{stage.exit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB: SYSTEM ARCHITECTURE
// ─────────────────────────────────────────────────────────────────────────────
function ArchitectureTab() {
  return (
    <div className="space-y-5">
      {/* TO-BE */}
      <DataCard title="Target System Architecture (TO-BE)" description="NestJS + MSSQL + Next.js — replaces 11 Google Sheets">
        <div className="mt-5 flex items-start gap-4 flex-wrap lg:flex-nowrap">
          {/* Sources */}
          <div className="flex flex-col gap-2 min-w-[148px]">
            <p className="text-[10px] font-black text-[#8B8FA8] uppercase tracking-widest mb-1">Data Sources</p>
            {[
              { name: "IndiaMart",          cls: "bg-orange-100 text-orange-700 border-orange-200" },
              { name: "TradeIndia",          cls: "bg-teal-100 text-teal-700 border-teal-200"       },
              { name: "WhatsApp BSP",        cls: "bg-green-100 text-green-700 border-green-200"     },
              { name: "IVR / Calls",         cls: "bg-sky-100 text-sky-700 border-sky-200"           },
              { name: "Busy ERP",            cls: "bg-cyan-100 text-cyan-700 border-cyan-200"        },
              { name: "FB / Instagram",      cls: "bg-pink-100 text-pink-700 border-pink-200"        },
              { name: "Google Ads",          cls: "bg-violet-100 text-violet-700 border-violet-200"  },
              { name: "QuickSell (Website)", cls: "bg-slate-100 text-slate-700 border-slate-200"     },
            ].map(({ name, cls }) => (
              <div key={name} className={cn("text-[11px] font-semibold px-3 py-1.5 rounded-lg border text-center", cls)}>
                {name}
              </div>
            ))}
          </div>

          {/* Arrow 1 */}
          <div className="flex items-center self-center shrink-0">
            <div className="flex flex-col items-center gap-1">
              <p className="text-[9px] font-bold text-[#8B8FA8] uppercase tracking-wider">API / Webhook</p>
              <div className="flex items-center gap-0.5">
                <div className="h-[2px] w-10 bg-indigo-300" />
                <ArrowRight className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="text-[9px] text-[#8B8FA8]">Real-time</p>
            </div>
          </div>

          {/* Backend */}
          <div className="flex flex-col gap-2 flex-1 min-w-[180px]">
            <p className="text-[10px] font-black text-[#8B8FA8] uppercase tracking-widest mb-1">Backend Layer</p>
            <div className="bg-indigo-600 rounded-xl p-4 text-white">
              <p className="text-sm font-bold mb-0.5">NestJS API</p>
              <p className="text-[10px] text-indigo-200 mb-4">Core business logic · TypeScript</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: "AI Module",    sub: "Claude API" },
                  { label: "Socket.io",    sub: "Real-time WA" },
                  { label: "Redis Cache",  sub: "10-min sync" },
                  { label: "Phone Norm",   sub: "Dedup engine" },
                  { label: "Job Scheduler",sub: "Nightly jobs" },
                  { label: "JWT Auth",     sub: "Role-based" },
                ].map(({ label, sub }) => (
                  <div key={label} className="bg-white/10 rounded-lg p-2">
                    <p className="text-[10px] font-bold text-white">{label}</p>
                    <p className="text-[9px] text-indigo-200">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl p-3">
              <p className="text-[11px] font-bold text-[#0F1117]">MSSQL Database</p>
              <p className="text-[10px] text-[#8B8FA8]">Prisma ORM · 7 core entities</p>
            </div>
          </div>

          {/* Arrow 2 */}
          <div className="flex items-center self-center shrink-0">
            <div className="flex flex-col items-center gap-1">
              <p className="text-[9px] font-bold text-[#8B8FA8] uppercase tracking-wider">REST / WS</p>
              <div className="flex items-center gap-0.5">
                <div className="h-[2px] w-10 bg-emerald-300" />
                <ArrowRight className="h-4 w-4 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Frontend */}
          <div className="flex flex-col gap-2 min-w-[148px]">
            <p className="text-[10px] font-black text-[#8B8FA8] uppercase tracking-widest mb-1">CRM Frontend</p>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <p className="text-sm font-bold text-emerald-700 mb-0.5">Next.js CRM</p>
              <p className="text-[10px] text-[#8B8FA8] mb-3">This mockup · TypeScript</p>
              <div className="space-y-1">
                {["Dashboard / MIS", "Leads Kanban", "Customer 360", "Analytics", "WhatsApp", "Calls", "Team Performance"].map((p) => (
                  <p key={p} className="text-[10px] text-[#6B7280] flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-emerald-400 shrink-0" />
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DataCard>

      {/* AS-IS */}
      <DataCard title="Current State Architecture (AS-IS)" description="What exists today — being replaced">
        <div className="mt-4 bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl p-4">
          <pre className="font-mono text-[11px] text-[#6B7280] leading-relaxed whitespace-pre-wrap overflow-x-auto">{`Instagram/Facebook Ads ─────┐
Google Ads (Retargeting) ────┤
IndiaMart API ───────────────┼──► Google Sheets (11 sheets) ──► WhatsApp Group ──► Team
TradeIndia API ──────────────┤                                         ↓
QuickSell Website ───────────┤                               First 👍 = Claimed
WhatsApp Business API ───────┘

Busy ERP ─────────────────────► Google Sheets (separate) ──► Pivot/MIS Dashboards

Call IVR System ──────────────► Google Sheets ──► Transcription Service ──► ChatGPT (manual)`}</pre>
        </div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: "11 Google Sheets",     desc: "No single source of truth",          icon: AlertTriangle, color: "rose"   as ColorKey },
            { label: "Manual ChatGPT export", desc: "1,000 rows per session — not scalable",icon: AlertCircle, color: "amber"  as ColorKey },
            { label: "Zero stage tracking",   desc: "Cannot see buyer journey",           icon: Info,          color: "orange" as ColorKey },
          ].map(({ label, desc, icon: Icon, color }) => {
            const c = colorMap[color];
            return (
              <div key={label} className={cn("flex items-start gap-2.5 p-3 rounded-xl border", c.bg, c.border)}>
                <Icon className={cn("h-4 w-4 shrink-0 mt-0.5", c.text)} />
                <div>
                  <p className={cn("text-xs font-bold", c.text)}>{label}</p>
                  <p className="text-[11px] text-[#8B8FA8]">{desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </DataCard>

      {/* Phone normalization + dedup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DataCard title="Phone Number Normalization" description="Critical rule — all sources normalize before matching">
          <div className="mt-3 space-y-1.5">
            {[
              { input: "+91-98765-43210", output: "9876543210" },
              { input: "+919876543210",   output: "9876543210" },
              { input: "091-9876543210",  output: "9876543210" },
              { input: "09876543210",     output: "9876543210" },
              { input: "98765 43210",     output: "9876543210" },
            ].map(({ input, output }) => (
              <div key={input} className="flex items-center gap-3 bg-[#F5F6FA] rounded-lg px-3 py-2">
                <code className="text-xs text-rose-700 font-mono flex-1">{input}</code>
                <ArrowRight className="h-3 w-3 text-[#8B8FA8] shrink-0" />
                <code className="text-xs text-emerald-700 font-mono font-bold">{output}</code>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#8B8FA8] mt-2.5">
            Rule: Strip non-digits → remove leading 91 or 0 → keep last 10 digits
          </p>
        </DataCard>

        <DataCard title="Cross-Source Deduplication" description="How duplicate customers are prevented on every new lead">
          <div className="mt-3">
            {[
              { n: "1", text: "Normalize phone number from incoming lead",                       color: "sky"     as ColorKey },
              { n: "2", text: "Look up existing customer record by normalized phone",            color: "indigo"  as ColorKey },
              { n: "3", text: "If found → link enquiry to existing customer (no duplicate)",     color: "emerald" as ColorKey },
              { n: "4", text: "If not found → create new customer record",                      color: "violet"  as ColorKey },
              { n: "5", text: "Match product text against 12–15 keyword master categories",     color: "amber"   as ColorKey },
              { n: "6", text: "Auto-tag lead: source, product category, AI score (Hot/Cold)",   color: "teal"    as ColorKey },
            ].map(({ n, text, color }, i) => {
              const c = colorMap[color];
              return (
                <div key={n} className="flex items-start gap-3">
                  <div className="flex flex-col items-center shrink-0">
                    <div className={cn("h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black border", c.bg, c.text, c.border)}>
                      {n}
                    </div>
                    {i < 5 && <div className="w-[2px] h-4 bg-[#E8EAF2]" />}
                  </div>
                  <p className="text-xs text-[#6B7280] pb-3 pt-0.5 leading-relaxed">{text}</p>
                </div>
              );
            })}
          </div>
        </DataCard>
      </div>

      {/* Integration source table */}
      <DataCard title="Integration Source Inventory" description="All 9 data sources, sync method, and status" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Source</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Data Provided</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Sync Method</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Frequency</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Phase</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {[
              { name:"Busy ERP",       data:"Sale orders, payments, stock, clients",  method:"Plugin → Sheet → API",         freq:"Every 10 min",     phase:"Phase 1", status:"pending" },
              { name:"IndiaMart",      data:"Lead name, phone, product, enquiry",     method:"REST API (API key)",            freq:"Real-time + 5 min", phase:"Phase 1", status:"pending" },
              { name:"TradeIndia",     data:"Same as IndiaMart",                      method:"API",                          freq:"5-min poll",        phase:"Phase 1", status:"pending" },
              { name:"WhatsApp BSP",   data:"Messages, media, message status",        method:"Webhook (BSP → our endpoint)", freq:"Real-time",         phase:"Phase 1", status:"tbd"     },
              { name:"IVR / Calling",  data:"Call recordings, duration, agent",       method:"Webhook or Sheet export",      freq:"Post-call",         phase:"Phase 1", status:"tbd"     },
              { name:"Transcription",  data:"Transcript text (speaker-labelled)",     method:"Webhook (transcript-ready)",   freq:"Post-transcript",   phase:"Phase 1", status:"tbd"     },
              { name:"QuickSell",      data:"Product enquiries, small orders",        method:"API + Webhook",                freq:"Real-time",         phase:"Phase 2", status:"pending" },
              { name:"Facebook/Instagram",data:"Lead form submissions",              method:"Meta Graph API",               freq:"Real-time",         phase:"Phase 3", status:"future"  },
              { name:"Google Ads",     data:"Lead form submissions",                  method:"Google Ads API",               freq:"Real-time",         phase:"Phase 3", status:"future"  },
            ].map(({ name, data, method, freq, phase, status }) => (
              <tr key={name} className="hover:bg-[#F5F6FA] transition-colors">
                <td className="px-5 py-3 text-xs font-semibold text-[#0F1117]">{name}</td>
                <td className="px-4 py-3 text-xs text-[#6B7280] max-w-[160px]">{data}</td>
                <td className="px-4 py-3 text-xs text-[#6B7280]">{method}</td>
                <td className="px-4 py-3 text-xs text-[#6B7280]">{freq}</td>
                <td className="px-4 py-3">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                    phase === "Phase 1" ? "bg-indigo-50 text-indigo-700" :
                    phase === "Phase 2" ? "bg-sky-50 text-sky-700" : "bg-slate-100 text-slate-500"
                  )}>{phase}</span>
                </td>
                <td className="px-5 py-3">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                    status === "pending" ? "bg-amber-50 text-amber-700" :
                    status === "tbd"     ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-400"
                  )}>
                    {status === "pending" ? "⚠ Access pending" : status === "tbd" ? "⚠ Vendor TBD" : "Future phase"}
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

// ─────────────────────────────────────────────────────────────────────────────
// TAB: BUSINESS RULES
// ─────────────────────────────────────────────────────────────────────────────
function BusinessRulesTab() {
  return (
    <div className="space-y-5">
      {/* 16 rule cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {BUSINESS_RULES.map(({ id, icon: Icon, color, rule }) => {
          const c = colorMap[color as ColorKey];
          return (
            <div key={id} className={cn("bg-white border rounded-xl p-4", c.border)}>
              <div className="flex items-start gap-3">
                <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", c.bg)}>
                  <Icon className={cn("h-4 w-4", c.text)} />
                </div>
                <div>
                  <span className={cn("text-[9px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded", c.bg, c.text)}>
                    {id}
                  </span>
                  <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">{rule}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer segmentation model */}
      <DataCard title="Customer Segmentation Model" description="How customers are automatically classified — recalculated nightly">
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { seg: "New",        def: "First interaction — no previous orders in Busy ERP",                trigger: "Auto on first enquiry",                color: "sky"     as ColorKey },
            { seg: "Frequent",   def: "3 or more orders in last 12 months",                               trigger: "Auto recalculated nightly",             color: "emerald" as ColorKey },
            { seg: "Seasonal",   def: "Has ordered but only in specific months (pattern over 2+ years)",  trigger: "AI pattern detection nightly",          color: "amber"   as ColorKey },
            { seg: "High Value", def: "Lifetime purchase value above ₹2,00,000 (threshold TBC)",          trigger: "Auto on Busy ERP order sync",           color: "indigo"  as ColorKey },
            { seg: "Lost",       def: "No call, WhatsApp, enquiry, or order for 90+ days",               trigger: "Auto after 90 days inactivity",         color: "rose"    as ColorKey },
          ].map(({ seg, def, trigger, color }) => {
            const c = colorMap[color];
            return (
              <div key={seg} className={cn("rounded-xl border p-3", c.bg, c.border)}>
                <p className={cn("text-sm font-black", c.text)}>{seg}</p>
                <p className="text-[11px] text-[#6B7280] mt-1.5 leading-relaxed">{def}</p>
                <div className={cn("mt-2 pt-2 border-t", c.border)}>
                  <p className={cn("text-[9px] font-black uppercase tracking-wider", c.text)}>Trigger</p>
                  <p className="text-[10px] text-[#6B7280] mt-0.5">{trigger}</p>
                </div>
              </div>
            );
          })}
        </div>
      </DataCard>

      {/* Access control */}
      <DataCard title="User Roles & Access Control" description="Data visibility matrix by role" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Data</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Owner</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Manager</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Sales Member</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {[
              { data: "All leads (all members)",     owner: true, mgr: true, sales: false, note: "Own only"       },
              { data: "All customer records",         owner: true, mgr: true, sales: true,  note: "Own only"       },
              { data: "Other members' revenue",       owner: true, mgr: true, sales: false, note: ""               },
              { data: "Busy ERP financial data",      owner: true, mgr: true, sales: false, note: ""               },
              { data: "Call recordings",              owner: true, mgr: true, sales: false, note: "Own calls only"  },
              { data: "WhatsApp conversations",       owner: true, mgr: true, sales: false, note: "Own chats only"  },
              { data: "System settings / API keys",   owner: true, mgr: false,sales: false, note: ""               },
            ].map(({ data, owner, mgr, sales, note }) => (
              <tr key={data} className="hover:bg-[#F5F6FA] transition-colors">
                <td className="px-5 py-3 text-xs font-medium text-[#0F1117]">{data}</td>
                <td className="px-4 py-3 text-center">
                  {owner ? <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" /> : <span className="text-[#D1D5DB]">—</span>}
                </td>
                <td className="px-4 py-3 text-center">
                  {mgr ? <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" /> : <span className="text-[#D1D5DB]">—</span>}
                </td>
                <td className="px-5 py-3 text-center">
                  {sales ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                  ) : note ? (
                    <span className="text-[11px] font-semibold text-amber-600">{note}</span>
                  ) : (
                    <span className="text-[#D1D5DB]">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB: DATA MODEL
// ─────────────────────────────────────────────────────────────────────────────
function DataModelTab() {
  return (
    <div className="space-y-5">
      {/* ER Overview */}
      <DataCard title="Entity Relationship Overview" description="5 core entities — all linked by phone number (Universal ID)">
        <div className="mt-5 overflow-x-auto pb-2">
          <div className="flex items-start gap-4 min-w-max">
            {/* Customer */}
            <div className="flex flex-col items-center gap-1">
              <div className="bg-indigo-600 text-white rounded-xl p-4 w-48 shadow-lg">
                <p className="text-[9px] font-black uppercase tracking-widest text-indigo-300 mb-2">Customer</p>
                {[
                  { f: "phone (PK · Universal ID)", bold: true },
                  { f: "name" },
                  { f: "company_name" },
                  { f: "city / state" },
                  { f: "segment" },
                  { f: "lifetime_value ← Busy ERP" },
                  { f: "total_orders ← Busy ERP" },
                  { f: "last_activity_date" },
                ].map(({ f, bold }) => (
                  <p key={f} className={cn("text-[10px] py-0.5 border-b border-indigo-500/50", bold ? "text-white font-bold" : "text-indigo-200")}>
                    {f}
                  </p>
                ))}
              </div>
              <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wider">MASTER RECORD</span>
            </div>

            {/* 1:N → Lead */}
            <div className="flex flex-col gap-8 pt-4">
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-center text-[9px] font-bold text-[#8B8FA8]">
                  <span>1</span><span>:</span><span>N</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <div className="h-[2px] w-6 bg-[#C0C4D6]" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#C0C4D6]" />
                </div>
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 w-48">
                  <p className="text-[9px] font-black uppercase tracking-widest text-amber-500 mb-2">Lead</p>
                  {[
                    { f: "id (PK)", bold: true },
                    { f: "customer_id (FK)", bold: true },
                    { f: "sources[]" },
                    { f: "enquiries[]" },
                    { f: "tags[]" },
                    { f: "stage" },
                    { f: "ai_score" },
                    { f: "assigned_to" },
                    { f: "claimed_at" },
                  ].map(({ f, bold }) => (
                    <p key={f} className={cn("text-[10px] py-0.5 border-b border-amber-100", bold ? "font-bold text-amber-800" : "text-[#6B7280]")}>
                      {f}
                    </p>
                  ))}
                </div>
              </div>

              {/* 1:N → Enquiry (from Lead) */}
              <div className="flex items-center gap-2 ml-8">
                <div className="flex flex-col items-center text-[9px] font-bold text-[#8B8FA8]">
                  <span>1</span><span>:</span><span>N</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <div className="h-[2px] w-6 bg-[#C0C4D6]" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#C0C4D6]" />
                </div>
                <div className="bg-violet-50 border-2 border-violet-200 rounded-xl p-4 w-48">
                  <p className="text-[9px] font-black uppercase tracking-widest text-violet-500 mb-2">Enquiry</p>
                  {[
                    { f: "id (PK)", bold: true },
                    { f: "lead_id (FK)", bold: true },
                    { f: "source" },
                    { f: "product" },
                    { f: "product_category" },
                    { f: "quantity" },
                    { f: "value" },
                    { f: "raw_text" },
                    { f: "enquiry_date" },
                  ].map(({ f, bold }) => (
                    <p key={f} className={cn("text-[10px] py-0.5 border-b border-violet-100", bold ? "font-bold text-violet-800" : "text-[#6B7280]")}>
                      {f}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* 1:N → Call Log + Busy ERP */}
            <div className="flex flex-col gap-6 pt-4">
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-center text-[9px] font-bold text-[#8B8FA8]">
                  <span>1</span><span>:</span><span>N</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <div className="h-[2px] w-6 bg-[#C0C4D6]" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#C0C4D6]" />
                </div>
                <div className="bg-sky-50 border-2 border-sky-200 rounded-xl p-4 w-48">
                  <p className="text-[9px] font-black uppercase tracking-widest text-sky-500 mb-2">Call Log</p>
                  {[
                    { f: "id (PK)", bold: true },
                    { f: "customer_id (FK)", bold: true },
                    { f: "phone" },
                    { f: "direction (in/out)" },
                    { f: "duration_seconds" },
                    { f: "recording_url" },
                    { f: "transcript" },
                    { f: "ai_enquiry_type" },
                    { f: "ai_next_action" },
                    { f: "handled_by" },
                    { f: "called_at" },
                  ].map(({ f, bold }) => (
                    <p key={f} className={cn("text-[10px] py-0.5 border-b border-sky-100", bold ? "font-bold text-sky-800" : "text-[#6B7280]")}>
                      {f}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex flex-col items-center text-[9px] font-bold text-[#8B8FA8]">
                  <span>1</span><span>:</span><span>N</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <div className="h-[2px] w-6 bg-[#C0C4D6]" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#C0C4D6]" />
                </div>
                <div className="bg-cyan-50 border-2 border-cyan-200 rounded-xl p-4 w-48">
                  <p className="text-[9px] font-black uppercase tracking-widest text-cyan-600 mb-2">Busy ERP Sync</p>
                  {[
                    { f: "busy_id (PK)", bold: true },
                    { f: "customer_id (FK)", bold: true },
                    { f: "sale_orders" },
                    { f: "purchase_orders" },
                    { f: "pending_orders" },
                    { f: "payments" },
                    { f: "stock" },
                    { f: "synced_at" },
                  ].map(({ f, bold }) => (
                    <p key={f} className={cn("text-[10px] py-0.5 border-b border-cyan-100", bold ? "font-bold text-cyan-800" : "text-[#6B7280]")}>
                      {f}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DataCard>

      {/* AI schemas + nightly jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DataCard title="AI Call Summary Output Schema" description="JSON from Claude API for every call transcript">
          <div className="mt-3 bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl p-4 overflow-x-auto">
            <pre className="font-mono text-[11px] text-[#6B7280] leading-relaxed">{`{
  "enquiry_type":        "bulk order | price check |
                          catalog request | reorder",
  "product_interest":    ["mink blanket", "bath towel"],
  "quantity_mentioned":  200,
  "explicit_need":       "500 GSM hotel bath towels
                          for new property launch",
  "next_action":         "Send catalogue + samples
                          within 24 hours",
  "suggested_stage":     "Need Analysis",
  "sentiment":           "positive | neutral | negative",
  "follow_up_date":      "2026-05-14"
}`}</pre>
          </div>
        </DataCard>

        <DataCard title="AI Lead Scoring Logic" description="Hot / Warm / Cold assigned on every new lead creation">
          <div className="mt-3 space-y-3">
            {[
              {
                label: "Hot Signals", color: "rose" as ColorKey,
                items: [
                  "Specific quantity mentioned (e.g. 200 pieces)",
                  "Repeat enquirer with past Busy ERP orders",
                  "Hotel / bulk buyer keyword detected",
                  '"Urgent" or "Season stock" mentioned',
                ],
              },
              {
                label: "Cold Signals", color: "slate" as ColorKey,
                items: [
                  'Asking for "rate" or "catalogue" with no quantity',
                  "No past Busy ERP purchase history",
                  "Low-value product category keyword",
                ],
              },
            ].map(({ label, color, items }) => {
              const c = colorMap[color];
              return (
                <div key={label} className={cn("rounded-xl border p-3", c.bg, c.border)}>
                  <p className={cn("text-xs font-black mb-2", c.text)}>{label}</p>
                  {items.map((s) => (
                    <p key={s} className="text-[11px] text-[#6B7280] flex items-start gap-1.5 mb-1">
                      <span className={cn("mt-0.5 shrink-0 h-1.5 w-1.5 rounded-full", c.dot)} />
                      {s}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        </DataCard>
      </div>

      {/* Nightly jobs */}
      <DataCard title="Nightly Automated Jobs" description="Background processes that run every night" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Job</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Frequency</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {[
              { job: "Customer Re-segmentation",  freq: "Nightly", action: "Re-evaluate all segments based on latest Busy ERP orders",                   color: "indigo" as ColorKey },
              { job: "Lost Lead Detection",        freq: "Nightly", action: "Find 90+ day inactive leads → mark Lost → schedule re-engagement at +30d",  color: "rose"   as ColorKey },
              { job: "High-Value At-Risk Alert",   freq: "Nightly", action: "Alert manager if High Value customer has no contact in 30+ days",            color: "amber"  as ColorKey },
              { job: "Remarketing Queue",          freq: "Daily",   action: "Add customers due for re-engagement to the outreach queue",                  color: "teal"   as ColorKey },
            ].map(({ job, freq, action, color }) => {
              const c = colorMap[color];
              return (
                <tr key={job} className="hover:bg-[#F5F6FA] transition-colors">
                  <td className="px-5 py-3">
                    <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-lg", c.bg, c.text)}>{job}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B7280]">{freq}</td>
                  <td className="px-4 py-3 text-xs text-[#6B7280]">{action}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </DataCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB: OPEN QUESTIONS
// ─────────────────────────────────────────────────────────────────────────────
function OpenQuestionsTab() {
  const critical = OPEN_QUESTIONS.filter((q) => q.critical);
  const normal   = OPEN_QUESTIONS.filter((q) => !q.critical);

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold text-amber-800">14 Open Questions — Must resolve before backend development begins</p>
          <p className="text-[11px] text-amber-700 mt-0.5">Owner to respond within 5 business days. Share via WhatsApp group or in next meeting.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Critical */}
        <div className="space-y-3">
          <p className="text-xs font-black text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Critical — Blocks Backend Development
          </p>
          {critical.map(({ id, q, why }) => (
            <div key={id} className="bg-white border border-rose-200 rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <span className="text-[9px] font-black bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded shrink-0 mt-0.5">{id}</span>
                <div>
                  <p className="text-xs font-semibold text-[#0F1117] leading-relaxed">{q}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-1">Why critical: {why}</p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="text-[10px] font-semibold text-amber-700">Pending Client Response</span>
              </div>
            </div>
          ))}
        </div>

        {/* Important */}
        <div className="space-y-3">
          <p className="text-xs font-black text-[#8B8FA8] uppercase tracking-wider flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5" />
            Important — Needed for Full Scope
          </p>
          {normal.map(({ id, q, why }) => (
            <div key={id} className="bg-white border border-[#E8EAF2] rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <span className="text-[9px] font-black bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0 mt-0.5">{id}</span>
                <div>
                  <p className="text-xs font-semibold text-[#0F1117] leading-relaxed">{q}</p>
                  <p className="text-[10px] text-[#8B8FA8] mt-1">Why: {why}</p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="text-[10px] font-semibold text-amber-700">Pending Client Response</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FR summary table */}
      <DataCard title="Functional Requirements — All 31 Items" description="Full requirements list by phase and priority" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8EAF2]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">ID</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Requirement</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Phase</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Priority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F6FA]">
            {[
              { id:"FR-01", req:"Pull leads from IndiaMart API automatically",                                     phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-02", req:"Pull leads from TradeIndia API automatically",                                     phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-03", req:"Post new leads to team WhatsApp / in-app notification for claiming",               phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-04", req:"First-come-first-served lead claim — only one team member can own a lead",         phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-05", req:"Phone number as universal identifier across all sources",                          phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-06", req:"Phone number normalization to 10-digit before matching",                           phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-07", req:"Busy ERP sync every 10 minutes (orders, payments, stock)",                        phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-08", req:"Customer 360 view: all enquiries, calls, WhatsApp, Busy orders on one page",      phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-09", req:"Lead stage tracking: Inquiry → Need Analysis → Demo/Sample → Negotiation → Closing",phase:"Phase 1",pri:"Must Have"   },
              { id:"FR-10", req:"90-day rule: auto-mark lead as Lost if no activity",                              phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-11", req:"Call transcripts stored and displayed per lead/customer",                          phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-12", req:"AI summary per call: enquiry type, need, next action, suggested stage",           phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-13", req:"MIS dashboard: conversion rate per source with cost per lead",                    phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-14", req:"Product master with 700 SKUs under 12–15 keyword categories",                    phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-15", req:"Source-wise lead analytics by platform",                                          phase:"Phase 1", pri:"Must Have"   },
              { id:"FR-16", req:"WhatsApp conversation management from CRM",                                       phase:"Phase 2", pri:"Must Have"   },
              { id:"FR-17", req:"IVR call log with recording playback in CRM",                                    phase:"Phase 2", pri:"Must Have"   },
              { id:"FR-18", req:"AI lead scoring: Hot / Warm / Cold per lead",                                     phase:"Phase 2", pri:"High"        },
              { id:"FR-19", req:"Customer segmentation: New / Frequent / Seasonal / High Value / Lost",            phase:"Phase 2", pri:"High"        },
              { id:"FR-20", req:"Follow-up reminders auto-generated from AI call summary next_action field",       phase:"Phase 2", pri:"High"        },
              { id:"FR-21", req:"QuickSell website order data sync",                                               phase:"Phase 2", pri:"High"        },
              { id:"FR-22", req:"Re-engagement scheduler: auto-message 30 days after Lost",                        phase:"Phase 2", pri:"High"        },
              { id:"FR-23", req:"Team performance dashboard: calls, claims, conversion, revenue per member",       phase:"Phase 2", pri:"High"        },
              { id:"FR-24", req:"Facebook/Instagram lead form integration",                                        phase:"Phase 3", pri:"Should Have" },
              { id:"FR-25", req:"Google Ads lead capture integration",                                             phase:"Phase 3", pri:"Should Have" },
              { id:"FR-26", req:"Bulk WhatsApp broadcast by customer segment",                                     phase:"Phase 3", pri:"Should Have" },
              { id:"FR-27", req:"Remarketing cycle manager",                                                       phase:"Phase 3", pri:"Should Have" },
              { id:"FR-28", req:"Product category conversion analytics",                                           phase:"Phase 3", pri:"Should Have" },
              { id:"FR-29", req:"Mobile PWA for sales team",                                                       phase:"Future",  pri:"Nice to Have"},
              { id:"FR-30", req:"Quotation generation and PDF export from CRM",                                    phase:"Future",  pri:"Nice to Have"},
              { id:"FR-31", req:"Sale order creation in Busy ERP directly from CRM",                               phase:"Future",  pri:"Nice to Have"},
            ].map(({ id, req, phase, pri }) => (
              <tr key={id} className="hover:bg-[#F5F6FA] transition-colors">
                <td className="px-5 py-2.5">
                  <span className="text-[10px] font-mono font-bold text-indigo-600">{id}</span>
                </td>
                <td className="px-4 py-2.5 text-xs text-[#6B7280]">{req}</td>
                <td className="px-4 py-2.5">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                    phase === "Phase 1" ? "bg-indigo-50 text-indigo-700" :
                    phase === "Phase 2" ? "bg-sky-50 text-sky-700"       :
                    phase === "Phase 3" ? "bg-violet-50 text-violet-700" : "bg-slate-100 text-slate-500"
                  )}>{phase}</span>
                </td>
                <td className="px-5 py-2.5">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                    pri === "Must Have"   ? "bg-emerald-50 text-emerald-700" :
                    pri === "High"        ? "bg-amber-50 text-amber-700"     :
                    pri === "Should Have" ? "bg-sky-50 text-sky-700"         : "bg-slate-100 text-slate-400"
                  )}>{pri}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function DocsPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Documentation"
        subtitle="BRD v1.1 · Handloom CRM · Prepared by TechGenia"
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Draft · Pending Sign-off
          </span>
          <span className="text-xs text-[#8B8FA8]">12-May-2026</span>
        </div>
      </PageHeader>

      {/* Tab bar */}
      <div className="flex gap-1 bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl p-1 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "text-xs font-semibold px-4 py-2 rounded-lg whitespace-nowrap transition-all",
              activeTab === tab.id
                ? "bg-white text-indigo-700 shadow-sm border border-[#E8EAF2]"
                : "text-[#6B7280] hover:text-[#0F1117] hover:bg-white/60"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "overview"     && <OverviewTab />}
      {activeTab === "lifecycle"    && <LeadLifecycleTab />}
      {activeTab === "architecture" && <ArchitectureTab />}
      {activeTab === "rules"        && <BusinessRulesTab />}
      {activeTab === "datamodel"    && <DataModelTab />}
      {activeTab === "openq"        && <OpenQuestionsTab />}
    </div>
  );
}
