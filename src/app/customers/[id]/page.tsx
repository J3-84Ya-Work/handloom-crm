"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  MapPin,
  Building2,
  ShoppingBag,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ActivityTimeline } from "@/components/activity-timeline";
import { SegmentBadge } from "@/components/segment-badge";
import { LeadScorePill } from "@/components/lead-score-pill";
import { DataCard } from "@/components/data-card";
import {
  getCustomerById,
  isAnswered,
  type ApiCustomer,
  type ApiCallItem,
  type ApiBusyOrder,
  type ApiWhatsAppMsg,
  type ApiLeadDetail,
} from "@/lib/api";
import type { CustomerSegment, AIScore } from "@/lib/types";
import { setCustomerFollowUp } from "@/lib/api";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) + " " +
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

const statusPill: Record<string, string> = {
  Pending:    "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed:  "bg-sky-50 text-sky-700 border-sky-200",
  Dispatched: "bg-sky-50 text-sky-700 border-sky-200",
  Delivered:  "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled:  "bg-rose-50 text-rose-700 border-rose-200",
};

const payPill: Record<string, string> = {
  Paid:    "bg-emerald-50 text-emerald-700 border-emerald-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Pending: "bg-rose-50 text-rose-700 border-rose-200",
};

const TABS = ["Overview", "Orders", "WhatsApp", "Calls", "Leads"] as const;
type Tab = (typeof TABS)[number];

interface ParsedOrderItem {
  product?: string;
  category?: string;
  quantity?: number;
  unitPrice?: number;
}

function parseOrderItems(raw: string | null): ParsedOrderItem[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function buildTimeline(
  calls: ApiCallItem[],
  orders: ApiBusyOrder[],
  messages: ApiWhatsAppMsg[]
): Array<{ id: string; type: "call" | "order" | "whatsapp"; title: string; description: string; time: string }> {
  const events: Array<{ id: string; type: "call" | "order" | "whatsapp"; title: string; description: string; time: string; ts: number }> = [];

  calls.slice(0, 10).forEach((c) => {
    const answered = isAnswered(c.callStatus);
    events.push({
      id: `call-${c.id}`,
      type: "call",
      title: answered ? "Call answered" : "Missed call",
      description: c.aPIMISSummary ?? (answered ? `${formatDuration(c.durationSeconds)} · ${c.direction}` : "No answer"),
      time: formatDateTime(c.calledAt),
      ts: new Date(c.calledAt).getTime(),
    });
  });

  orders.slice(0, 10).forEach((o) => {
    const items = parseOrderItems(o.items);
    events.push({
      id: `order-${o.id}`,
      type: "order",
      title: `Order ${o.busyOrderId}`,
      description: items.length > 0
        ? items.map((i) => `${i.product ?? "Item"}${i.quantity ? ` ×${i.quantity}` : ""}`).join(", ") + ` — ${formatCurrency(o.totalAmount)}`
        : formatCurrency(o.totalAmount),
      time: formatDate(o.orderDate),
      ts: new Date(o.orderDate).getTime(),
    });
  });

  messages.slice(0, 10).forEach((m) => {
    if (!m.body) return;
    events.push({
      id: `msg-${m.id}`,
      type: "whatsapp",
      title: m.direction === "inbound" || m.direction === "INBOUND" ? "WhatsApp received" : "WhatsApp sent",
      description: m.body.length > 80 ? m.body.slice(0, 80) + "…" : m.body,
      time: formatDateTime(m.sentAt),
      ts: new Date(m.sentAt).getTime(),
    });
  });

  return events.sort((a, b) => b.ts - a.ts).map(({ ts: _, ...e }) => e);
}

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [expandedCall, setExpandedCall] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState<string | null>(null);

  const [customer, setCustomer] = useState<ApiCustomer | null>(null);
  const [leads, setLeads] = useState<ApiLeadDetail[]>([]);
  const [calls, setCalls] = useState<ApiCallItem[]>([]);
  const [orders, setOrders] = useState<ApiBusyOrder[]>([]);
  const [messages, setMessages] = useState<ApiWhatsAppMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpNote, setFollowUpNote] = useState("");
  const [savingFollowUp, setSavingFollowUp] = useState(false);

  useEffect(() => {
    getCustomerById(id)
      .then((data) => {
        setCustomer(data.customer);
        setLeads(data.leads);
        setCalls(data.calls);
        setOrders(data.orders);
        setMessages(data.messages);
      })
      .catch(() => setError("Could not load customer. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-5">
        <Link href="/customers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Customers
        </Link>
        <div className="bg-white rounded-2xl border border-[#E8EAF2] p-6 animate-pulse">
          <div className="flex gap-4">
            <div className="h-16 w-16 bg-indigo-100 rounded-2xl" />
            <div className="space-y-2 flex-1">
              <div className="h-5 w-48 bg-[#F0F1F8] rounded" />
              <div className="h-3 w-32 bg-[#F0F1F8] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="space-y-5">
        <Link href="/customers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Customers
        </Link>
        <div className="text-center py-12 text-rose-600 bg-rose-50 rounded-2xl border border-rose-200">
          {error ?? "Customer not found."}
        </div>
      </div>
    );
  }

  const totalPaid = orders.reduce((s, o) => s + (o.paidAmount ?? 0), 0);
  const totalPending = orders.reduce((s, o) => s + (o.pendingAmount ?? 0), 0);
  const timeline = buildTimeline(calls, orders, messages);
  const initials = customer.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const topAIScore = leads.find((l) => l.aIScore)?.aIScore as AIScore | undefined;
  const daysSinceActivity = customer.lastActivityDate
    ? Math.floor((Date.now() - new Date(customer.lastActivityDate).getTime()) / 86400000)
    : null;
  const isDormant = daysSinceActivity !== null && daysSinceActivity > 90;

  return (
    <div className="space-y-5">
      <Link href="/customers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117] transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Customers
      </Link>

      {/* Dormant / Follow-up banners */}
      {isDormant && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
          <p className="text-xs text-rose-700 font-semibold">
            Dormant customer — no activity in {daysSinceActivity} days.
            {!customer.followUpDate && " Schedule a follow-up to re-engage."}
          </p>
          {!customer.followUpDate && (
            <button
              onClick={() => setShowFollowUp(true)}
              className="ml-auto text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 px-3 py-1.5 rounded-lg shrink-0 transition-colors"
            >
              Schedule Follow-up
            </button>
          )}
        </div>
      )}
      {customer.followUpDate && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
          <p className="text-xs text-amber-800 font-semibold">
            Follow-up scheduled: <span className="font-bold">{formatDate(customer.followUpDate)}</span>
            {customer.followUpNote && ` — ${customer.followUpNote}`}
          </p>
        </div>
      )}

      {/* HERO CARD */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow p-6">
        <div className="flex flex-wrap gap-6">
          <div className="flex-1 min-w-[240px]">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
                <span className="text-xl font-bold text-indigo-700">{initials}</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#0F1117]">{customer.name}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                    <Phone className="h-3 w-3" />
                    {customer.phone}
                  </span>
                  {customer.city && (
                    <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                      <MapPin className="h-3 w-3" />
                      {customer.city}{customer.state ? `, ${customer.state}` : ""}
                    </span>
                  )}
                  {customer.companyName && (
                    <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                      <Building2 className="h-3 w-3" />
                      {customer.companyName}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <SegmentBadge segment={customer.segment as CustomerSegment} />
                  <span className="text-xs text-[#8B8FA8]">Since {formatDate(customer.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-indigo-50 rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">Lifetime Value</p>
              <p className="text-2xl font-extrabold text-indigo-600">{formatCurrency(customer.lifetimeValue)}</p>
            </div>
            <div className="bg-[#F5F6FA] rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">Total Orders</p>
              <p className="text-2xl font-extrabold text-[#0F1117]">{customer.totalOrders}</p>
            </div>
            <div className="bg-[#F5F6FA] rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">Last Activity</p>
              <p className="text-base font-bold text-[#0F1117]">{formatDate(customer.lastActivityDate)}</p>
            </div>
            <div className="bg-[#F5F6FA] rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">AI Score</p>
              {topAIScore ? <LeadScorePill score={topAIScore} showPulse /> : <span className="text-xs text-[#8B8FA8]">—</span>}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#E8EAF2]">
          <button className="flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-emerald-600 transition-colors">
            <MessageCircle className="h-3.5 w-3.5" />
            Send WhatsApp
          </button>
          <button className="flex items-center gap-1.5 border border-[#E8EAF2] bg-white text-[#0F1117] text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-[#F5F6FA] transition-colors">
            <Phone className="h-3.5 w-3.5 text-indigo-500" />
            Schedule Call
          </button>
          <button className="flex items-center gap-1.5 bg-amber-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-amber-600 transition-colors">
            <ShoppingBag className="h-3.5 w-3.5" />
            New Order
          </button>
          <button
            onClick={() => setShowFollowUp(!showFollowUp)}
            className={cn(
              "flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border transition-colors",
              showFollowUp
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-white text-[#6B7280] border-[#E8EAF2] hover:bg-[#F5F6FA]"
            )}
          >
            📅 {customer.followUpDate ? `Follow-up: ${formatDate(customer.followUpDate)}` : "Schedule Follow-up"}
          </button>
        </div>

        {/* Follow-up scheduling panel */}
        {showFollowUp && (
          <div className="mt-4 bg-rose-50 border border-rose-100 rounded-xl p-4 space-y-3">
            <p className="text-xs font-bold text-rose-800">Schedule a follow-up for this customer</p>
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[10px] font-semibold text-[#8B8FA8] mb-1">Follow-up Date</label>
                <input
                  type="date"
                  value={followUpDate || (customer.followUpDate ? customer.followUpDate.slice(0, 10) : "")}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-rose-200 rounded-xl text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[10px] font-semibold text-[#8B8FA8] mb-1">Note (optional)</label>
                <input
                  type="text"
                  value={followUpNote || (customer.followUpNote ?? "")}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="e.g. Call about mink blanket reorder"
                  className="w-full px-3 py-2 text-sm bg-white border border-rose-200 rounded-xl text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                disabled={savingFollowUp}
                onClick={async () => {
                  setSavingFollowUp(true);
                  try {
                    await setCustomerFollowUp(customer.id, followUpDate || null, followUpNote || undefined);
                    setCustomer((prev) => prev ? { ...prev, followUpDate: followUpDate || null, followUpNote: followUpNote || null } : prev);
                    setShowFollowUp(false);
                  } catch { /* silent */ }
                  finally { setSavingFollowUp(false); }
                }}
                className="bg-rose-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-60"
              >
                {savingFollowUp ? "Saving…" : "Save Follow-up"}
              </button>
              {customer.followUpDate && (
                <button
                  onClick={async () => {
                    await setCustomerFollowUp(customer.id, null);
                    setCustomer((prev) => prev ? { ...prev, followUpDate: null, followUpNote: null } : prev);
                    setShowFollowUp(false);
                  }}
                  className="text-xs font-semibold text-[#6B7280] border border-[#E8EAF2] bg-white px-4 py-2 rounded-xl hover:bg-[#F5F6FA] transition-colors"
                >
                  Clear Follow-up
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* AI NEXT BEST ACTION */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] border-l-[3px] border-l-indigo-400 card-shadow p-5">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-1">AI Recommendation</p>
            <p className="text-sm font-semibold text-[#0F1117] mb-1">Follow up based on last call insight</p>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Based on recent call activity and enquiry patterns, send a bulk offer or schedule a follow-up call.
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-3 ml-11">
          <button className="text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg transition-colors">
            Send WhatsApp
          </button>
          <button className="text-xs font-semibold border border-[#E8EAF2] text-[#6B7280] hover:bg-[#F5F6FA] px-3 py-1.5 rounded-lg transition-colors">
            Schedule Call
          </button>
        </div>
      </div>

      {/* 5-TAB INTERFACE */}
      <div>
        <div className="flex gap-1 bg-white rounded-xl border border-[#E8EAF2] p-1 w-fit mb-5 flex-wrap">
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
              {tab === "Orders" && orders.length > 0 && (
                <span className="ml-1.5 bg-white/20 text-inherit rounded-full px-1.5 py-0.5 text-[10px]">
                  {orders.length}
                </span>
              )}
              {tab === "Calls" && calls.length > 0 && (
                <span className="ml-1.5 bg-white/20 text-inherit rounded-full px-1.5 py-0.5 text-[10px]">
                  {calls.length}
                </span>
              )}
              {tab === "Leads" && leads.length > 0 && (
                <span className="ml-1.5 bg-white/20 text-inherit rounded-full px-1.5 py-0.5 text-[10px]">
                  {leads.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: Overview */}
        {activeTab === "Overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DataCard title="Unified Activity Timeline" description="All interactions from all channels">
              {timeline.length === 0 ? (
                <p className="text-xs text-[#8B8FA8]">No activity yet.</p>
              ) : (
                <ActivityTimeline events={timeline} maxItems={10} />
              )}
            </DataCard>

            <div className="flex flex-col gap-4">
              <DataCard title="Key Metrics">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Avg Order Value</span>
                    <span className="text-xs font-semibold text-[#0F1117]">
                      {orders.length > 0 ? formatCurrency(customer.lifetimeValue / customer.totalOrders) : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Total Calls</span>
                    <span className="text-xs font-semibold text-[#0F1117]">{calls.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">WhatsApp Messages</span>
                    <span className="text-xs font-semibold text-[#0F1117]">{messages.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Open Leads</span>
                    <span className="text-xs font-semibold text-[#0F1117]">
                      {leads.filter((l) => l.stage !== "Lost").length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Revenue Collected</span>
                    <span className="text-xs font-semibold text-[#0F1117]">{formatCurrency(totalPaid)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Pending Amount</span>
                    <span className={cn("text-xs font-semibold", totalPending > 0 ? "text-rose-600" : "text-emerald-600")}>
                      {formatCurrency(totalPending)}
                    </span>
                  </div>
                </div>
              </DataCard>

              {customer.email && (
                <DataCard title="Contact Info">
                  <p className="text-xs text-[#6B7280]">{customer.email}</p>
                </DataCard>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Orders */}
        {activeTab === "Orders" && (
          <DataCard title="Orders from Busy ERP" description={`${orders.length} orders found`} noPadding>
            {orders.length === 0 ? (
              <p className="text-center py-12 text-[#8B8FA8] text-sm">No orders found for this customer.</p>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E8EAF2]">
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Order ID</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Date</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Items</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Status</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Payment</th>
                      <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F6FA]">
                    {orders.map((order) => {
                      const items = parseOrderItems(order.items);
                      return (
                        <tr key={order.id} className="hover:bg-[#F5F6FA] transition-colors">
                          <td className="px-5 py-3.5">
                            <span className="text-xs font-mono font-bold text-indigo-600">{order.busyOrderId}</span>
                            {order.voucherNo && order.voucherNo !== order.busyOrderId && (
                              <p className="text-[10px] text-[#8B8FA8]">{order.voucherNo}</p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#6B7280]">{formatDate(order.orderDate)}</td>
                          <td className="px-4 py-3.5 text-xs text-[#6B7280]">
                            {items.length > 0
                              ? items.map((i) => `${i.product ?? "Item"}${i.quantity ? ` ×${i.quantity}` : ""}`).join(", ")
                              : order.buyerName ?? "—"}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", statusPill[order.status ?? ""] ?? "bg-gray-50 text-gray-700 border-gray-200")}>
                              {order.status ?? "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", payPill[order.paymentStatus ?? ""] ?? "bg-gray-50 text-gray-700 border-gray-200")}>
                              {order.paymentStatus ?? "—"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <span className="text-xs font-semibold text-[#0F1117]">{formatCurrency(order.totalAmount)}</span>
                            {(order.pendingAmount ?? 0) > 0 && (
                              <p className="text-[10px] text-rose-500">Pending: {formatCurrency(order.pendingAmount!)}</p>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="px-5 py-3.5 border-t border-[#E8EAF2] flex flex-wrap gap-4 text-xs text-[#8B8FA8]">
                  <span><span className="font-semibold text-[#0F1117]">{orders.length}</span> orders</span>
                  <span>Total <span className="font-semibold text-[#0F1117]">{formatCurrency(orders.reduce((s, o) => s + o.totalAmount, 0))}</span></span>
                  <span>Collected <span className="font-semibold text-emerald-600">{formatCurrency(totalPaid)}</span></span>
                  <span>Pending <span className="font-semibold text-rose-600">{formatCurrency(totalPending)}</span></span>
                </div>
              </>
            )}
          </DataCard>
        )}

        {/* TAB 3: WhatsApp */}
        {activeTab === "WhatsApp" && (
          <DataCard title="WhatsApp Messages" description={`${messages.length} messages`} noPadding>
            {messages.length === 0 ? (
              <p className="text-center py-12 text-xs text-[#8B8FA8]">No WhatsApp messages found.</p>
            ) : (
              <div className="max-h-[520px] overflow-y-auto px-4 py-4 space-y-3 bg-[#F5F6FA]">
                {[...messages].reverse().map((msg) => {
                  const isOut = msg.direction === "outbound" || msg.direction === "OUTBOUND";
                  return (
                    <div key={msg.id} className={cn("flex", isOut ? "justify-end" : "justify-start")}>
                      <div className={cn(
                        "max-w-[75%] px-4 py-2.5",
                        isOut
                          ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm"
                          : "bg-white text-[#0F1117] border border-[#E8EAF2] rounded-2xl rounded-tl-sm"
                      )}>
                        <p className="text-xs leading-relaxed">{msg.body ?? "(media)"}</p>
                        <p className={cn("text-[10px] mt-1 text-right", isOut ? "text-indigo-200" : "text-[#8B8FA8]")}>
                          {formatTime(msg.sentAt)}
                          {msg.status === "read" && " ✓✓"}
                          {msg.status === "delivered" && " ✓"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </DataCard>
        )}

        {/* TAB 4: Calls */}
        {activeTab === "Calls" && (
          <DataCard title="Call History" description={`${calls.length} calls with AI enrichment`} noPadding>
            {calls.length === 0 ? (
              <p className="text-center py-12 text-xs text-[#8B8FA8]">No call records found.</p>
            ) : (
              <div className="divide-y divide-[#F5F6FA]">
                {calls.map((call) => {
                  const answered = isAnswered(call.callStatus);
                  const summary = call.aPIMISSummary;
                  const enquiryType = call.aIEnquiryType;
                  const productInterest = call.aIProductInterest;
                  const customerNeed = call.aIExplicitNeed;
                  const nextAction = call.aINextAction;
                  const transcription = call.aPIMISTranscription;
                  return (
                    <div key={call.id}>
                      <div
                        className="flex items-center gap-4 px-5 py-3.5 cursor-pointer hover:bg-[#F5F6FA] transition-colors"
                        onClick={() => setExpandedCall(expandedCall === call.id ? null : call.id)}
                      >
                        <div className={cn("h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                          answered ? "bg-emerald-100" : "bg-rose-100"
                        )}>
                          <Phone className={cn("h-4 w-4", answered ? "text-emerald-600" : "text-rose-600")} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#0F1117]">{enquiryType ?? (answered ? "Answered call" : "Missed call")}</p>
                          <p className="text-[10px] text-[#8B8FA8] mt-0.5 truncate">{summary ?? formatDate(call.calledAt)}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[10px] text-[#8B8FA8]">
                            {answered && call.durationSeconds ? formatDuration(call.durationSeconds) : "Missed"}
                          </span>
                          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                            answered ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"
                          )}>
                            {answered ? "Answered" : "Missed"}
                          </span>
                          {expandedCall === call.id ? (
                            <ChevronUp className="h-4 w-4 text-[#8B8FA8]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#8B8FA8]" />
                          )}
                        </div>
                      </div>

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
                              <div className="flex items-center gap-1.5 mb-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                                <span className="text-xs font-semibold text-indigo-700">AI Summary</span>
                              </div>
                              <p className="text-xs text-[#6B7280] leading-relaxed">{summary}</p>
                            </div>
                          )}
                          {transcription && (
                            <div>
                              <button
                                className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F1117] mb-2"
                                onClick={() => setShowTranscript(showTranscript === call.id ? null : call.id)}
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
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </DataCard>
        )}

        {/* TAB 5: Leads */}
        {activeTab === "Leads" && (
          <DataCard title="Associated Leads" description={`${leads.length} leads found for this customer`} noPadding>
            {leads.length === 0 ? (
              <p className="text-center py-12 text-xs text-[#8B8FA8]">No leads found for this customer.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E8EAF2]">
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Stage</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Score</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Assignee</th>
                    <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Value</th>
                    <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Last Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F6FA]">
                  {leads.map((lead) => {
                    const aiScore = lead.aIScore as AIScore | null;
                    return (
                      <tr key={lead.id} className="hover:bg-[#F5F6FA]">
                        <td className="px-5 py-3.5">
                          <span className="text-xs font-semibold text-[#0F1117]">{lead.stage}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          {aiScore ? <LeadScorePill score={aiScore} /> : <span className="text-xs text-[#8B8FA8]">—</span>}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#6B7280]">{lead.assignedToName ?? "Unassigned"}</td>
                        <td className="px-4 py-3.5 text-right text-xs font-semibold text-[#0F1117]">
                          {lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right text-xs text-[#8B8FA8]">
                          {formatDate(lead.lastActivityDate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </DataCard>
        )}
      </div>
    </div>
  );
}
