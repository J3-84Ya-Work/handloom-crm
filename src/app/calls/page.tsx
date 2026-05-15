"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Phone, PhoneMissed, Clock, ArrowDownLeft, ArrowUpRight,
  CheckCircle2, XCircle, BarChart2, ChevronLeft, ChevronRight,
  Play, Pause, Sparkles, ChevronDown, ChevronUp, FileText,
  NotebookPen,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import {
  getCalls, getCallAnalytics, isAnswered,
  type ApiCallItem, type CallAnalytics,
} from "@/lib/api";
import { cn } from "@/lib/utils";

type Tab = "calls" | "overview";

/* ─── helpers ─── */
function fmt(s: number) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
function hhmmss(s: number) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}
function fmtDate(ts: string) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
    "  " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
function initials(name: string | null | undefined) {
  if (!name) return "?";
  return name.trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
}
function avatarColor(name: string | null | undefined) {
  const colors = [
    "bg-indigo-100 text-indigo-700", "bg-violet-100 text-violet-700",
    "bg-sky-100 text-sky-700",       "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",   "bg-rose-100 text-rose-700",
    "bg-teal-100 text-teal-700",
  ];
  const n = (name ?? "").charCodeAt(0) || 0;
  return colors[n % colors.length];
}
function buildDailyChart(raw: CallAnalytics["daily"]) {
  const map = Object.fromEntries(raw.map(d => [d.date, d]));
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - i));
    const key = dt.toISOString().slice(0, 10);
    const r = map[key];
    return {
      label:     dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      Incoming:  r?.incoming  ?? 0,
      Outgoing:  r?.outgoing  ?? 0,
      Connected: r?.connected ?? 0,
      Missed:    r?.missed    ?? 0,
    };
  });
}

/* ─── audio player ─── */
function AudioPlayer({ src }: { src: string }) {
  const [playing,  setPlaying]  = useState(false);
  const [current,  setCurrent]  = useState(0);
  const [duration, setDuration] = useState(0);
  const ref = useRef<HTMLAudioElement>(null);

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    const el = ref.current; if (!el) return;
    playing ? el.pause() : el.play();
    setPlaying(!playing);
  }
  function onMeta()       { setDuration(ref.current?.duration || 0); }
  function onTime()       { setCurrent(ref.current?.currentTime || 0); }
  function onEnded()      { setPlaying(false); setCurrent(0); }
  function seek(e: React.ChangeEvent<HTMLInputElement>) {
    const t = Number(e.target.value);
    if (ref.current) ref.current.currentTime = t;
    setCurrent(t);
  }

  const pct = duration > 0 ? (current / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-2 w-[200px]" onClick={e => e.stopPropagation()}>
      <audio ref={ref} src={src} preload="metadata"
        onLoadedMetadata={onMeta} onTimeUpdate={onTime} onEnded={onEnded} />
      <button onClick={toggle}
        className="h-7 w-7 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center shrink-0 shadow-sm transition-colors">
        {playing
          ? <Pause className="h-3 w-3 text-white" />
          : <Play  className="h-3 w-3 text-white ml-0.5" />}
      </button>
      <div className="flex-1 space-y-0.5">
        {/* custom track */}
        <div className="relative h-1.5 bg-[#E8EAF2] rounded-full overflow-hidden cursor-pointer">
          <div className="absolute inset-y-0 left-0 bg-indigo-500 rounded-full transition-all"
            style={{ width: `${pct}%` }} />
          <input type="range" min={0} max={duration || 1} step={0.1} value={current}
            onChange={seek}
            className="absolute inset-0 w-full opacity-0 cursor-pointer h-full" />
        </div>
        <div className="flex justify-between text-[9px] font-mono text-[#8B8FA8]">
          <span>{hhmmss(Math.floor(current))}</span>
          <span>{duration > 0 ? hhmmss(Math.floor(duration)) : "--:--"}</span>
        </div>
      </div>
    </div>
  );
}

/* ─── mini stat tile ─── */
function Tile({ label, value, color, loading }: {
  label: string; value: string; color: string; loading: boolean;
}) {
  return (
    <div className={cn("rounded-2xl px-4 py-3 flex flex-col gap-1 border", color)}>
      <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">{label}</p>
      {loading
        ? <div className="h-7 w-12 bg-white/40 rounded animate-pulse" />
        : <p className="text-2xl font-black">{value}</p>}
    </div>
  );
}

/* ─── direction badge ─── */
function DirBadge({ dir }: { dir: string }) {
  const isIn = dir === "Incoming";
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg border whitespace-nowrap",
      isIn
        ? "bg-sky-50 text-sky-700 border-sky-200"
        : "bg-violet-50 text-violet-700 border-violet-200"
    )}>
      {isIn ? <ArrowDownLeft className="h-2.5 w-2.5" /> : <ArrowUpRight className="h-2.5 w-2.5" />}
      {isIn ? "INCOMING" : "OUTGOING"}
    </span>
  );
}

/* ─── status badge ─── */
function StatusBadge({ status, answered }: { status: string | null; answered: boolean }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-lg border whitespace-nowrap",
      answered
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : "bg-rose-50 text-rose-700 border-rose-200"
    )}>
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0",
        answered ? "bg-emerald-500" : "bg-rose-500")} />
      {status ?? (answered ? "Connected" : "Missed")}
    </span>
  );
}

const PAGE = 30;

export default function CallsPage() {
  const [tab, setTab] = useState<Tab>("calls");

  /* analytics */
  const [analytics, setAnalytics]         = useState<CallAnalytics | null>(null);
  const [aLoading, setALoading]           = useState(true);

  /* call log */
  const [calls, setCalls]                 = useState<ApiCallItem[]>([]);
  const [total, setTotal]                 = useState(0);
  const [page, setPage]                   = useState(1);
  const [cLoading, setCLoading]           = useState(true);
  const [cError, setCError]               = useState<string | null>(null);
  const [expanded, setExpanded]           = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState<string | null>(null);

  useEffect(() => {
    getCallAnalytics().then(setAnalytics).catch(() => {}).finally(() => setALoading(false));
  }, []);

  useEffect(() => {
    setCLoading(true);
    getCalls({ page, limit: PAGE })
      .then(r => { setCalls(r.items); setTotal(r.total); })
      .catch(() => setCError("Could not load calls — is the backend running?"))
      .finally(() => setCLoading(false));
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE));
  const at = analytics?.allTime;
  const td = analytics?.today;

  return (
    <div className="space-y-5">
      <PageHeader title="Call Intelligence" subtitle="Live from APIMIS · synced every 10 minutes" />

      {/* tab bar */}
      <div className="flex gap-1 bg-[#F5F6FA] p-1 rounded-xl w-fit">
        {([ ["calls","Call Log"], ["overview","Analytics"] ] as [Tab,string][]).map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={cn("text-sm font-semibold px-4 py-1.5 rounded-lg transition-all",
              tab === k ? "bg-white text-[#0F1117] shadow-sm" : "text-[#8B8FA8] hover:text-[#0F1117]")}>
            {l}
          </button>
        ))}
      </div>

      {/* ══════════════ CALL LOG ══════════════ */}
      {tab === "calls" && (
        <div className="space-y-4">

          {/* Stats strip */}
          <div className="grid grid-cols-4 lg:grid-cols-8 gap-3">
            <Tile label="Total Calls"    value={String(at?.totalCalls   ?? 0)} color="bg-indigo-600  text-white border-indigo-600"   loading={aLoading} />
            <Tile label="Total Clients"  value={String(at?.totalClients ?? 0)} color="bg-sky-500     text-white border-sky-500"       loading={aLoading} />
            <Tile label="Incoming"       value={String(at?.incoming     ?? 0)} color="bg-white text-[#0F1117] border-[#E8EAF2]"       loading={aLoading} />
            <Tile label="Outgoing"       value={String(at?.outgoing     ?? 0)} color="bg-white text-[#0F1117] border-[#E8EAF2]"       loading={aLoading} />
            <Tile label="Connected"      value={String(at?.connected    ?? 0)} color="bg-emerald-50  text-emerald-800 border-emerald-200" loading={aLoading} />
            <Tile label="Missed"         value={String(at?.missed       ?? 0)} color="bg-rose-50     text-rose-800 border-rose-200"   loading={aLoading} />
            <Tile label="Rejected"       value={String(at?.rejected     ?? 0)} color="bg-amber-50    text-amber-800 border-amber-200" loading={aLoading} />
            <Tile label="Avg Handle"     value={hhmmss(at?.avgDurationSeconds ?? 0)} color="bg-white text-[#0F1117] border-[#E8EAF2]" loading={aLoading} />
          </div>

          {cError && (
            <div className="text-center py-4 text-sm text-rose-700 bg-rose-50 rounded-xl border border-rose-200">{cError}</div>
          )}

          {/* Table card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[860px]">
                <thead>
                  <tr className="border-b border-[#E8EAF2]">
                    {["","#","Date","Audio","Call By","Direction","Status","Caller Name","Mobile","Duration"]
                      .map(h => (
                        <th key={h} className="text-left px-4 py-3.5 text-[10px] font-extrabold text-[#8B8FA8] uppercase tracking-widest bg-[#F9FAFB] whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {cLoading ? (
                    Array.from({ length: 10 }).map((_, i) => (
                      <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-[#FAFAFA]"}>
                        {Array.from({ length: 10 }).map((__, j) => (
                          <td key={j} className="px-4 py-3.5">
                            <div className="h-4 bg-[#F0F1F8] rounded-lg animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : calls.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-20 text-[#8B8FA8] text-sm">
                        No calls yet — trigger a sync from Data Hub
                      </td>
                    </tr>
                  ) : (
                    calls.map((call, idx) => {
                      const answered    = isAnswered(call.callStatus);
                      const rowNum      = (page - 1) * PAGE + idx + 1;
                      const agent       = call.handledByName;
                      const isOpen      = expanded === call.id;
                      const hasAI       = !!(call.aPIMISSummary || call.aPIMISTranscription);
                      const hasDetails  = hasAI || !!call.callRemark || !!call.aIEnquiryType;

                      return (
                        <React.Fragment key={call.id}>
                          {/* ── main row ── */}
                          <tr
                            onClick={() => setExpanded(isOpen ? null : call.id)}
                            className={cn(
                              "border-b border-[#F5F6FA] transition-colors cursor-pointer group",
                              isOpen
                                ? "bg-indigo-50/60 border-indigo-100"
                                : idx % 2 === 1
                                ? "bg-[#FAFAFA] hover:bg-indigo-50/30"
                                : "hover:bg-indigo-50/30"
                            )}
                          >
                            {/* chevron */}
                            <td className="pl-4 pr-1 py-3.5 w-6">
                              {isOpen
                                ? <ChevronUp   className="h-3.5 w-3.5 text-indigo-400" />
                                : <ChevronDown className="h-3.5 w-3.5 text-[#D1D5DB] group-hover:text-indigo-300" />}
                            </td>

                            {/* # */}
                            <td className="px-3 py-3.5">
                              <span className="text-xs text-[#C4C8D4] font-mono tabular-nums">{rowNum}</span>
                            </td>

                            {/* Date */}
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span className="text-xs font-medium text-[#374151]">
                                {call.calledAt ? fmtDate(call.calledAt) : "—"}
                              </span>
                            </td>

                            {/* Audio */}
                            <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
                              {call.recordingUrl
                                ? <AudioPlayer src={call.recordingUrl} />
                                : (
                                  <span className="inline-flex items-center gap-1.5 text-[10px] text-[#C4C8D4] font-medium">
                                    <span className="h-5 w-5 rounded-full bg-[#F0F1F8] flex items-center justify-center">
                                      <Phone className="h-2.5 w-2.5" />
                                    </span>
                                    No recording
                                  </span>
                                )}
                            </td>

                            {/* Call By */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2">
                                <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0", avatarColor(agent))}>
                                  {initials(agent)}
                                </div>
                                <span className="text-xs font-semibold text-[#111827] whitespace-nowrap">{agent ?? "—"}</span>
                              </div>
                            </td>

                            {/* Direction */}
                            <td className="px-4 py-3.5"><DirBadge dir={call.direction} /></td>

                            {/* Status */}
                            <td className="px-4 py-3.5"><StatusBadge status={call.callStatus} answered={answered} /></td>

                            {/* Caller Name */}
                            <td className="px-4 py-3.5 max-w-[180px]">
                              {call.customerName ? (
                                <div>
                                  <p className="text-xs font-semibold text-[#111827] truncate">{call.customerName}</p>
                                  {call.companyName && (
                                    <p className="text-[10px] text-[#9CA3AF] truncate">{call.companyName}</p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-[#D1D5DB]">Unknown</span>
                              )}
                            </td>

                            {/* Mobile */}
                            <td className="px-4 py-3.5">
                              <span className="text-xs font-mono text-[#6B7280] tabular-nums">{call.phone}</span>
                            </td>

                            {/* Duration */}
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {call.durationSeconds > 0 ? (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-[#9CA3AF]" />
                                  <span className="text-xs font-bold text-[#111827]">{fmt(call.durationSeconds)}</span>
                                </div>
                              ) : (
                                <span className="text-[10px] text-[#D1D5DB]">0 Sec</span>
                              )}
                            </td>
                          </tr>

                          {/* ── expanded panel ── */}
                          {isOpen && (
                            <tr className="bg-gradient-to-b from-indigo-50/60 to-white border-b border-indigo-100">
                              <td colSpan={10} className="px-6 py-4">
                                <div className="space-y-3">

                                  {/* AI chips row */}
                                  {(call.aIEnquiryType || call.aIProductInterest || call.aIExplicitNeed || call.aINextAction || call.aISentiment) && (
                                    <div className="flex flex-wrap gap-2">
                                      {[
                                        { label: "Enquiry Type",     val: call.aIEnquiryType },
                                        { label: "Product Interest", val: call.aIProductInterest },
                                        { label: "Customer Need",    val: call.aIExplicitNeed },
                                        { label: "Next Action",      val: call.aINextAction },
                                        { label: "Sentiment",        val: call.aISentiment },
                                      ].filter(c => c.val).map(c => (
                                        <div key={c.label} className="bg-white border border-indigo-100 rounded-xl px-3 py-2 shadow-sm">
                                          <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">{c.label}</p>
                                          <p className="text-xs font-semibold text-[#111827] mt-0.5">{c.val}</p>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* AI Summary */}
                                  {call.aPIMISSummary ? (
                                    <div className="bg-white border border-indigo-200 rounded-xl px-4 py-3 shadow-sm">
                                      <div className="flex items-center gap-1.5 mb-1.5">
                                        <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                                        <span className="text-xs font-bold text-indigo-700">AI Summary</span>
                                        {call.aPIMISTranscription && (
                                          <span className="ml-auto text-[10px] text-indigo-400 font-medium">Transcription available ↓</span>
                                        )}
                                      </div>
                                      <p className="text-xs text-[#374151] leading-relaxed">{call.aPIMISSummary}</p>
                                    </div>
                                  ) : (
                                    <div className="bg-[#F9FAFB] border border-dashed border-[#E8EAF2] rounded-xl px-4 py-3 flex items-center gap-2">
                                      <Sparkles className="h-3.5 w-3.5 text-[#C4C8D4]" />
                                      <span className="text-xs text-[#9CA3AF]">
                                        No AI summary yet — APIMIS generates summaries for calls over ~2 minutes
                                      </span>
                                    </div>
                                  )}

                                  {/* AI Transcription (collapsible) */}
                                  {call.aPIMISTranscription && (
                                    <div>
                                      <button
                                        onClick={e => { e.stopPropagation(); setShowTranscript(showTranscript === call.id ? null : call.id); }}
                                        className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors mb-2"
                                      >
                                        <FileText className="h-3.5 w-3.5" />
                                        {showTranscript === call.id ? "Hide transcript" : "View full transcript"}
                                        {showTranscript === call.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                      </button>
                                      {showTranscript === call.id && (
                                        <div className="bg-[#0F1117] rounded-xl p-4 max-h-64 overflow-y-auto">
                                          <pre className="text-xs text-[#E5E7EB] leading-relaxed whitespace-pre-wrap font-mono">{call.aPIMISTranscription}</pre>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Remark */}
                                  {call.callRemark && (
                                    <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5 flex items-start gap-2">
                                      <NotebookPen className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
                                      <p className="text-xs text-amber-800">{call.callRemark}</p>
                                    </div>
                                  )}

                                  {!hasDetails && (
                                    <p className="text-[10px] text-[#C4C8D4] flex items-center gap-1.5 pt-0.5">
                                      <NotebookPen className="h-3 w-3" /> No AI data for this call
                                    </p>
                                  )}

                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#E8EAF2] bg-[#F9FAFB]">
              <p className="text-xs text-[#9CA3AF]">
                Showing{" "}
                <span className="font-semibold text-[#374151]">
                  {total === 0 ? 0 : (page - 1) * PAGE + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-[#374151]">{Math.min(page * PAGE, total)}</span>{" "}
                of{" "}
                <span className="font-bold text-[#111827]">{total}</span> entries
              </p>

              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="flex items-center gap-1 text-xs font-semibold text-[#6B7280] border border-[#E8EAF2] bg-white hover:bg-[#F5F6FA] disabled:opacity-40 px-2.5 py-1.5 rounded-lg transition-colors">
                  <ChevronLeft className="h-3.5 w-3.5" /> Previous
                </button>

                <div className="flex items-center gap-1 mx-1">
                  {(() => {
                    const pages: number[] = [];
                    const win = 2;
                    for (let p = 1; p <= totalPages; p++) {
                      if (p === 1 || p === totalPages || (p >= page - win && p <= page + win))
                        pages.push(p);
                    }
                    const result: React.ReactNode[] = [];
                    pages.forEach((p, i) => {
                      if (i > 0 && p - pages[i - 1] > 1)
                        result.push(<span key={`e${p}`} className="text-xs text-[#C4C8D4] px-1">…</span>);
                      result.push(
                        <button key={p} onClick={() => setPage(p)}
                          className={cn(
                            "h-7 w-7 rounded-lg text-xs font-bold border transition-colors",
                            p === page
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                              : "border-[#E8EAF2] text-[#6B7280] bg-white hover:bg-[#F5F6FA]"
                          )}>
                          {p}
                        </button>
                      );
                    });
                    return result;
                  })()}
                </div>

                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="flex items-center gap-1 text-xs font-semibold text-[#6B7280] border border-[#E8EAF2] bg-white hover:bg-[#F5F6FA] disabled:opacity-40 px-2.5 py-1.5 rounded-lg transition-colors">
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ ANALYTICS ══════════════ */}
      {tab === "overview" && (
        <div className="space-y-5">
          {/* All-time grid */}
          <div>
            <p className="text-xs font-bold text-[#8B8FA8] uppercase tracking-wider mb-3">All Time</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label:"Total Calls",     v: at?.totalCalls,         icon:<Phone        className="h-4 w-4 text-indigo-600"/>,    bg:"bg-indigo-50" },
                { label:"Total Clients",   v: at?.totalClients,       icon:<CheckCircle2  className="h-4 w-4 text-sky-600"/>,       bg:"bg-sky-50" },
                { label:"Incoming",        v: at?.incoming,           icon:<ArrowDownLeft className="h-4 w-4 text-emerald-600"/>,   bg:"bg-emerald-50" },
                { label:"Outgoing",        v: at?.outgoing,           icon:<ArrowUpRight  className="h-4 w-4 text-violet-600"/>,    bg:"bg-violet-50" },
                { label:"Connected",       v: at?.connected,          icon:<CheckCircle2  className="h-4 w-4 text-emerald-600"/>,   bg:"bg-emerald-50" },
                { label:"Missed",          v: at?.missed,             icon:<PhoneMissed   className="h-4 w-4 text-rose-600"/>,      bg:"bg-rose-50" },
                { label:"Rejected",        v: at?.rejected,           icon:<XCircle       className="h-4 w-4 text-amber-600"/>,     bg:"bg-amber-50" },
                { label:"Avg Handle Time", v: hhmmss(at?.avgDurationSeconds ?? 0), icon:<Clock className="h-4 w-4 text-[#8B8FA8]"/>, bg:"bg-[#F5F6FA]", isStr: true },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow p-4 flex items-start gap-3">
                  <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", s.bg)}>{s.icon}</div>
                  <div>
                    <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{s.label}</p>
                    {aLoading
                      ? <div className="h-6 w-14 bg-[#F0F1F8] rounded animate-pulse mt-1"/>
                      : <p className="text-xl font-extrabold text-[#0F1117] mt-0.5">{s.isStr ? s.v : String(s.v ?? 0)}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today */}
          <div>
            <p className="text-xs font-bold text-[#8B8FA8] uppercase tracking-wider mb-3">Today</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label:"Total Calls",     v: td?.totalCalls,         icon:<Phone       className="h-4 w-4 text-indigo-600"/>, bg:"bg-indigo-50" },
                { label:"Connected",       v: td?.connected,          icon:<CheckCircle2 className="h-4 w-4 text-emerald-600"/>,bg:"bg-emerald-50" },
                { label:"Missed",          v: td?.missed,             icon:<PhoneMissed  className="h-4 w-4 text-rose-600"/>,   bg:"bg-rose-50" },
                { label:"Avg Handle Time", v: hhmmss(td?.avgDurationSeconds ?? 0), icon:<Clock className="h-4 w-4 text-[#8B8FA8]"/>, bg:"bg-[#F5F6FA]", isStr: true },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow p-4 flex items-start gap-3">
                  <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", s.bg)}>{s.icon}</div>
                  <div>
                    <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{s.label}</p>
                    {aLoading
                      ? <div className="h-6 w-14 bg-[#F0F1F8] rounded animate-pulse mt-1"/>
                      : <p className="text-xl font-extrabold text-[#0F1117] mt-0.5">{s.isStr ? s.v : String(s.v ?? 0)}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart + agents */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Call Volume — Last 7 Days" description="Incoming · Outgoing · Connected · Missed" className="lg:col-span-2">
              {aLoading ? (
                <div className="h-52 bg-[#F0F1F8] rounded-xl animate-pulse"/>
              ) : buildDailyChart(analytics?.daily ?? []).every(d => d.Incoming + d.Outgoing === 0) ? (
                <div className="flex flex-col items-center justify-center h-52 gap-2">
                  <BarChart2 className="h-8 w-8 text-[#E8EAF2]"/>
                  <p className="text-sm text-[#8B8FA8]">No calls in the last 7 days</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={buildDailyChart(analytics?.daily ?? [])} barCategoryGap="30%" barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8EAF2" vertical={false}/>
                    <XAxis dataKey="label" tick={{fontSize:11,fill:"#8B8FA8"}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:11,fill:"#8B8FA8"}} axisLine={false} tickLine={false} width={28}/>
                    <Tooltip contentStyle={{fontSize:12,borderRadius:12,border:"1px solid #E8EAF2"}} cursor={{fill:"#F5F6FA"}}/>
                    <Legend wrapperStyle={{fontSize:11,paddingTop:8}}/>
                    <Bar dataKey="Incoming"  fill="#6EE7B7" radius={[4,4,0,0]}/>
                    <Bar dataKey="Outgoing"  fill="#818CF8" radius={[4,4,0,0]}/>
                    <Bar dataKey="Connected" fill="#34D399" radius={[4,4,0,0]}/>
                    <Bar dataKey="Missed"    fill="#FCA5A5" radius={[4,4,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </DataCard>

            <DataCard title="Top Agents" description="By call count — all time">
              {aLoading ? (
                <div className="space-y-3">{Array.from({length:5}).map((_,i)=><div key={i} className="h-8 bg-[#F0F1F8] rounded-xl animate-pulse"/>)}</div>
              ) : (analytics?.topAgents ?? []).length === 0 ? (
                <p className="text-sm text-center text-[#8B8FA8] py-6">No data yet</p>
              ) : (
                <div className="space-y-3">
                  {(analytics?.topAgents ?? []).map((a, i) => (
                    <div key={a.name} className="flex items-center gap-2.5">
                      <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0", avatarColor(a.name))}>
                        {initials(a.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-[#0F1117] truncate">{a.name}</span>
                          <span className="text-xs font-bold text-[#6B7280] ml-2 shrink-0">{a.callCount}</span>
                        </div>
                        <div className="h-1.5 bg-[#F0F1F8] rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-400 rounded-full transition-all"
                            style={{width:`${Math.round((a.callCount/(analytics?.topAgents[0]?.callCount??1))*100)}%`}}/>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </DataCard>
          </div>

          {/* Hourly */}
          <DataCard title="Hourly Breakdown" description="Today's call activity by hour" noPadding>
            {aLoading ? (
              <div className="p-5 space-y-2">{Array.from({length:4}).map((_,i)=><div key={i} className="h-8 bg-[#F0F1F8] rounded-xl animate-pulse"/>)}</div>
            ) : (analytics?.hourly ?? []).length === 0 ? (
              <p className="text-center text-sm text-[#8B8FA8] py-10">No calls today yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E8EAF2] bg-[#F9FAFB]">
                    {["Time Slot","Calls","Connected","Missed","Rejected","Total Duration"].map(h=>(
                      <th key={h} className="text-left px-4 py-3 text-[10px] font-extrabold text-[#8B8FA8] uppercase tracking-widest whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F6FA]">
                  {(analytics?.hourly ?? []).map(row => (
                    <tr key={row.hour} className="hover:bg-[#F5F6FA] transition-colors">
                      <td className="px-4 py-3 text-xs font-semibold text-[#111827] whitespace-nowrap">
                        {row.hour.toString().padStart(2,"0")}:00 – {(row.hour+1).toString().padStart(2,"0")}:00
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-[#111827]">{row.calls}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3"/> {row.connected}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                          <PhoneMissed className="h-3 w-3"/> {row.missed}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9CA3AF]">{row.rejected}</td>
                      <td className="px-4 py-3 text-xs font-mono text-[#6B7280]">{hhmmss(row.totalDurationSeconds)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </DataCard>
        </div>
      )}
    </div>
  );
}
