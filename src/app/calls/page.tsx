"use client";

import { useState, useEffect } from "react";
import { Phone, PhoneOff, PhoneMissed, Clock, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import { getCalls, isAnswered, type ApiCallItem } from "@/lib/api";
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

function callerLabel(call: ApiCallItem): string {
  return call.customerName || call.handledByName || call.phone;
}


export default function CallsPage() {
  const [expandedCall, setExpandedCall] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState<string | null>(null);
  const [calls, setCalls] = useState<ApiCallItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCalls({ limit: 200 })
      .then((res) => setCalls(res.items))
      .catch(() => setError("Could not load calls. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayCalls = calls.filter((c) => c.calledAt?.startsWith(today));
  const answeredCalls = calls.filter((c) => isAnswered(c.callStatus));
  const missedCalls = calls.filter((c) => !isAnswered(c.callStatus));
  const avgDuration =
    answeredCalls.length > 0
      ? Math.round(answeredCalls.reduce((s, c) => s + (c.durationSeconds || 0), 0) / answeredCalls.length)
      : 0;
  const transcribedCount = answeredCalls.filter((c) => c.aPIMISTranscription).length;

  return (
    <div className="space-y-5">
      <PageHeader title="Call Intelligence" subtitle="Live from APIMIS call API + AI enrichment" />

      {error && (
        <div className="text-center py-6 text-rose-600 text-sm bg-rose-50 rounded-xl border border-rose-200">
          {error}
        </div>
      )}

      {/* Top Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Calls Today",
            value: loading ? "—" : String(todayCalls.length),
            sub: loading ? "" : `${todayCalls.filter((c) => isAnswered(c.callStatus)).length} answered`,
            icon: <Phone className="h-4 w-4 text-indigo-600" />,
            iconBg: "bg-indigo-50",
          },
          {
            label: "Avg Duration",
            value: loading ? "—" : formatDuration(avgDuration),
            sub: "per answered call",
            icon: <Clock className="h-4 w-4 text-emerald-600" />,
            iconBg: "bg-emerald-50",
          },
          {
            label: "Missed Calls",
            value: loading ? "—" : String(missedCalls.length),
            sub: "need callback",
            icon: <PhoneMissed className="h-4 w-4 text-rose-600" />,
            iconBg: "bg-rose-50",
          },
          {
            label: "Transcribed",
            value: loading ? "—" : String(transcribedCount),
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
        {loading ? (
          <div className="divide-y divide-[#F5F6FA]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-5 py-4 flex items-center gap-4">
                <div className="h-9 w-9 rounded-full bg-[#F0F1F8] animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-48 bg-[#F0F1F8] rounded animate-pulse" />
                  <div className="h-2.5 w-64 bg-[#F0F1F8] rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : calls.length === 0 ? (
          <p className="text-center py-16 text-[#8B8FA8] text-sm">No call records found.</p>
        ) : (
          <div className="divide-y divide-[#F5F6FA]">
            {calls.map((call) => {
              const answered = isAnswered(call.callStatus);
              const summary = call.aPIMISSummary;
              const transcription = call.aPIMISTranscription;
              const enquiryType = call.aIEnquiryType;
              const productInterest = call.aIProductInterest;
              const customerNeed = call.aIExplicitNeed;
              const nextAction = call.aINextAction;

              return (
                <div key={call.id}>
                  <div
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-[#F5F6FA] transition-colors"
                    onClick={() => setExpandedCall(expandedCall === call.id ? null : call.id)}
                  >
                    <div className={cn("h-9 w-9 rounded-full flex items-center justify-center shrink-0",
                      answered ? "bg-emerald-100" : "bg-rose-100"
                    )}>
                      {answered ? (
                        <Phone className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <PhoneOff className="h-4 w-4 text-rose-600" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-[#0F1117]">{callerLabel(call)}</p>
                        <span className="text-xs font-mono text-[#8B8FA8]">{call.phone}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                          {call.direction === "inbound" || call.direction === "INBOUND" ? "Inbound" : "Outbound"}
                        </span>
                        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                          answered
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        )}>
                          {answered ? "Answered" : "Missed"}
                        </span>
                      </div>
                      {summary && (
                        <p className="text-xs text-[#8B8FA8] mt-0.5 truncate">{summary}</p>
                      )}
                    </div>

                    <div className="hidden sm:flex items-center gap-1 text-[#6B7280] shrink-0">
                      <Clock className="h-3.5 w-3.5" />
                      <span className="text-sm font-semibold">
                        {answered && call.durationSeconds ? formatDuration(call.durationSeconds) : "—"}
                      </span>
                    </div>

                    <div className="hidden md:block text-xs text-[#8B8FA8] shrink-0">
                      {call.calledAt ? formatDateTime(call.calledAt) : "—"}
                    </div>

                    {expandedCall === call.id ? (
                      <ChevronUp className="h-4 w-4 text-[#8B8FA8] shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#8B8FA8] shrink-0" />
                    )}
                  </div>

                  {/* Expanded: Answered */}
                  {expandedCall === call.id && answered && (
                    <div className="bg-[#F5F6FA] border-t border-[#E8EAF2] px-5 py-4 space-y-4">
                      {(enquiryType || productInterest || customerNeed || nextAction) && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                          {[
                            { label: "Enquiry Type", value: enquiryType },
                            { label: "Product Interest", value: productInterest },
                            { label: "Customer Need", value: customerNeed },
                            { label: "Next Action", value: nextAction },
                          ].map((item) => item.value ? (
                            <div key={item.label} className="bg-white rounded-xl border border-[#E8EAF2] p-3">
                              <p className="text-[10px] font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">{item.label}</p>
                              <p className="text-xs font-semibold text-[#0F1117] leading-snug">{item.value}</p>
                            </div>
                          ) : null)}
                        </div>
                      )}

                      {summary && (
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
                          <div className="flex items-center gap-1.5 mb-2">
                            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                            <span className="text-xs font-bold text-indigo-700">AI Summary</span>
                          </div>
                          <p className="text-xs text-[#6B7280] leading-relaxed">{summary}</p>
                        </div>
                      )}

                      {transcription && (
                        <div>
                          <button
                            onClick={() => setShowTranscript(showTranscript === call.id ? null : call.id)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F1117] mb-2"
                          >
                            {showTranscript === call.id ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            Full Transcript
                          </button>
                          {showTranscript === call.id && (
                            <div className="bg-white border border-[#E8EAF2] rounded-xl p-4">
                              <pre className="text-xs text-[#6B7280] leading-relaxed whitespace-pre-wrap font-sans">{transcription}</pre>
                            </div>
                          )}
                        </div>
                      )}

                      {call.callRemark && (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-800">
                          <span className="font-semibold">Remark: </span>{call.callRemark}
                        </div>
                      )}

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
                  {expandedCall === call.id && !answered && (
                    <div className="bg-rose-50 border-t border-rose-100 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <PhoneOff className="h-4 w-4 text-rose-500" />
                        <div>
                          <p className="text-sm font-bold text-rose-800">Missed Call</p>
                          <p className="text-xs text-rose-600 mt-0.5">Immediate callback recommended.</p>
                        </div>
                        <button className="ml-auto flex items-center gap-1.5 text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 px-3 py-1.5 rounded-xl transition-colors">
                          <Phone className="h-3 w-3" />
                          Call Back Now
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </DataCard>
    </div>
  );
}
