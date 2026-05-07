"use client";

import { useState } from "react";
import { Phone, PhoneOff, PhoneMissed, Clock, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AIInsightPanel } from "@/components/ai-insight-panel";
import { DataCard } from "@/components/data-card";
import { callLogs, kpiData } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDateTime(ts: string): string {
  const date = new Date(ts);
  return (
    date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) +
    " " +
    date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  );
}

const callsInsights = [
  {
    type: "critical" as const,
    title: "7 missed calls from known leads not called back",
    description: "Suresh Patel, Ramesh Gupta + 5 others. Average missed-call-to-lost-lead rate is 60%.",
    action: "Call back now",
  },
  {
    type: "opportunity" as const,
    title: "Average call duration 4.8 min — leads with calls >5 min convert 3× more",
    description: "Train team to keep calls above 5 min with structured talking points.",
  },
  {
    type: "suggestion" as const,
    title: "AI summaries show 'price is too high' sentiment in 40% of lost calls",
    description: "Consider introducing tiered pricing or MOQ discounts.",
    action: "View pricing strategy",
  },
];

const totalCallsToday = callLogs.filter((c) => c.date.startsWith("2026-05-06")).length;
const missedToday = callLogs.filter((c) => c.date.startsWith("2026-05-06") && c.status === "Missed").length;
const answeredCalls = callLogs.filter((c) => c.status === "Answered");
const avgDuration =
  answeredCalls.length > 0
    ? Math.round(answeredCalls.reduce((s, c) => s + c.duration, 0) / answeredCalls.length)
    : 0;

export default function CallsPage() {
  const [expandedCall, setExpandedCall] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <PageHeader title="Call Intelligence" subtitle="Live from call API + AI transcription" />

      {/* AI Insights */}
      <AIInsightPanel insights={callsInsights} defaultOpen={false} />

      {/* Top Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Calls Today",
            value: String(totalCallsToday),
            sub: `${totalCallsToday - missedToday} answered`,
            icon: <Phone className="h-4 w-4 text-indigo-600" />,
            iconBg: "bg-indigo-50",
          },
          {
            label: "Avg Duration",
            value: formatDuration(avgDuration),
            sub: "per answered call",
            icon: <Clock className="h-4 w-4 text-emerald-600" />,
            iconBg: "bg-emerald-50",
          },
          {
            label: "Missed Calls",
            value: String(kpiData.missedCalls),
            sub: "need callback",
            icon: <PhoneMissed className="h-4 w-4 text-rose-600" />,
            iconBg: "bg-rose-50",
          },
          {
            label: "Transcribed",
            value: String(answeredCalls.length),
            sub: "AI summaries ready",
            icon: <Sparkles className="h-4 w-4 text-amber-600" />,
            iconBg: "bg-amber-50",
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow p-4 flex items-start gap-3">
            <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", stat.iconBg)}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-extrabold text-[#0F1117] mt-0.5">{stat.value}</p>
              <p className="text-[10px] text-[#8B8FA8] mt-0.5">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Calls Table */}
      <DataCard title="All Calls" description="Click a call to expand AI summary and transcript" noPadding>
        <div className="divide-y divide-[#F5F6FA]">
          {callLogs.map((call) => (
            <div key={call.id}>
              {/* Table Row */}
              <div
                className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-[#F5F6FA] transition-colors"
                onClick={() => setExpandedCall(expandedCall === call.id ? null : call.id)}
              >
                {/* Status Icon */}
                <div className={cn("h-9 w-9 rounded-full flex items-center justify-center shrink-0",
                  call.status === "Answered" ? "bg-emerald-100" : "bg-rose-100"
                )}>
                  {call.status === "Answered" ? (
                    <Phone className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <PhoneOff className="h-4 w-4 text-rose-600" />
                  )}
                </div>

                {/* Caller Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-[#0F1117]">{call.callerName}</p>
                    <span className="text-xs font-mono text-[#8B8FA8]">{call.phone}</span>
                    {/* Direction badge */}
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                      Inbound
                    </span>
                    {/* Status badge */}
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                      call.status === "Answered"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    )}>
                      {call.status}
                    </span>
                  </div>
                  {call.status === "Answered" && (
                    <p className="text-xs text-[#8B8FA8] mt-0.5 truncate">{call.aiSummary}</p>
                  )}
                </div>

                {/* Duration */}
                <div className="hidden sm:flex items-center gap-1 text-[#6B7280] shrink-0">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="text-sm font-semibold">
                    {call.status === "Answered" ? formatDuration(call.duration) : "—"}
                  </span>
                </div>

                {/* Date */}
                <div className="hidden md:block text-xs text-[#8B8FA8] shrink-0">
                  {formatDateTime(call.date)}
                </div>

                {/* Expand Toggle */}
                {expandedCall === call.id ? (
                  <ChevronUp className="h-4 w-4 text-[#8B8FA8] shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#8B8FA8] shrink-0" />
                )}
              </div>

              {/* Expanded: Answered */}
              {expandedCall === call.id && call.status === "Answered" && (
                <div className="bg-[#F5F6FA] border-t border-[#E8EAF2] px-5 py-4 space-y-4">
                  {/* 4 Fields */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { label: "Enquiry Type", value: call.enquiryType },
                      { label: "Product Interest", value: call.productInterest },
                      { label: "Customer Need", value: call.customerNeed },
                      { label: "Next Action", value: call.nextAction },
                    ].map((item) => (
                      <div key={item.label} className="bg-white rounded-xl border border-[#E8EAF2] p-3">
                        <p className="text-[10px] font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">{item.label}</p>
                        <p className="text-xs font-semibold text-[#0F1117] leading-snug">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* AI Summary */}
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                      <span className="text-xs font-bold text-indigo-700">AI Summary</span>
                    </div>
                    <p className="text-xs text-[#6B7280] leading-relaxed">{call.aiSummary}</p>
                  </div>

                  {/* Transcript Accordion */}
                  {call.transcript.length > 0 && (
                    <div>
                      <button
                        onClick={() => setShowTranscript(showTranscript === call.id ? null : call.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F1117] mb-2"
                      >
                        {showTranscript === call.id ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        Transcript ({call.transcript.length} lines)
                      </button>
                      {showTranscript === call.id && (
                        <div className="bg-white border border-[#E8EAF2] rounded-xl divide-y divide-[#F5F6FA]">
                          {call.transcript.map((line, i) => (
                            <div
                              key={i}
                              className={cn("flex gap-3 px-4 py-2.5 text-xs", line.speaker === "Agent" ? "bg-indigo-50/40" : "")}
                            >
                              <div className={cn("font-bold shrink-0 w-24", line.speaker === "Agent" ? "text-indigo-600" : "text-[#6B7280]")}>
                                <span className="text-[10px]">[{line.time}]</span>
                                <br />
                                {line.speaker}
                              </div>
                              <p className="text-[#6B7280] leading-relaxed">{line.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    <button className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-xl transition-colors">
                      <Phone className="h-3 w-3" />
                      Callback
                    </button>
                    <button className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 border border-indigo-200 bg-white hover:bg-indigo-50 px-3 py-1.5 rounded-xl transition-colors">
                      Add Note
                    </button>
                    <button className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] border border-[#E8EAF2] bg-white hover:bg-[#F5F6FA] px-3 py-1.5 rounded-xl transition-colors">
                      Create Lead
                    </button>
                  </div>
                </div>
              )}

              {/* Expanded: Missed */}
              {expandedCall === call.id && call.status === "Missed" && (
                <div className="bg-rose-50 border-t border-rose-100 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <PhoneOff className="h-4 w-4 text-rose-500" />
                    <div>
                      <p className="text-sm font-bold text-rose-800">Missed Call</p>
                      <p className="text-xs text-rose-600 mt-0.5">No voicemail. Immediate callback recommended.</p>
                    </div>
                    <button className="ml-auto flex items-center gap-1.5 text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 px-3 py-1.5 rounded-xl transition-colors">
                      <Phone className="h-3 w-3" />
                      Call Back Now
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}
