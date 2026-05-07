"use client";

import { use, useState } from "react";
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
  FileText,
} from "lucide-react";
import { ActivityTimeline } from "@/components/activity-timeline";
import { SegmentBadge } from "@/components/segment-badge";
import { SourceBadge } from "@/components/source-badge";
import { LeadScorePill } from "@/components/lead-score-pill";
import { DataCard } from "@/components/data-card";
import { customers, orders, conversations, callLogs } from "@/lib/mock-data";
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

function formatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

const statusPill: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-700 border-sky-200",
  Dispatched: "bg-sky-50 text-sky-700 border-sky-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const payPill: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Pending: "bg-rose-50 text-rose-700 border-rose-200",
};

const TABS = ["Overview", "Orders", "WhatsApp", "Calls", "Enquiries"] as const;
type Tab = (typeof TABS)[number];

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const customer = customers.find((c) => c.id === id) ?? customers[0];
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [expandedCall, setExpandedCall] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState<string | null>(null);

  const customerOrders = orders.filter((o) => o.customerId === customer.id);
  const customerConvos = conversations.filter((c) => c.customerId === customer.id);
  const customerCalls = callLogs.filter((c) => c.customerId === customer.id);
  const activeConvo = customerConvos[0] ?? null;

  const totalPaid = customerOrders.reduce((s, o) => s + o.amountPaid, 0);
  const totalPending = customerOrders.reduce((s, o) => s + (o.total - o.amountPaid), 0);

  const unifiedTimeline = [
    { id: "tl1", type: "call" as const, title: "Inbound call — blanket bulk enquiry", description: "5:42 min · Enquiry Type: Bulk Purchase", time: "May 5, 2:00 PM" },
    { id: "tl2", type: "whatsapp" as const, title: "WhatsApp — price list requested", description: "Shared product catalog and GST details", time: "May 5, 10:22 AM", source: "IndiaMart" },
    { id: "tl3", type: "order" as const, title: "Order SO2024001 dispatched", description: "Mink Blanket ×50 + Cotton Towel ×120 — ₹1.32L", time: "May 1, 2026" },
    { id: "tl4", type: "whatsapp" as const, title: "Payment confirmation received", description: "₹80,000 NEFT payment received", time: "Apr 28, 2026" },
    { id: "tl5", type: "order" as const, title: "Order SO2024002 delivered", description: "Bath Towel 500 GSM ×200 — ₹56,000", time: "Mar 15, 2026" },
    { id: "tl6", type: "lead" as const, title: "Customer converted from IndiaMart lead", description: "First enquiry for mink blankets — converted in 3 days", time: "Mar 12, 2024", source: "IndiaMart" },
    { id: "tl7", type: "call" as const, title: "Welcome call made", description: "Introduced product range and pricing", time: "Mar 12, 2024" },
    { id: "tl8", type: "note" as const, title: "Note: High-value customer flag added", description: "Assigned to Priya Sharma", time: "Mar 14, 2024" },
    { id: "tl9", type: "enquiry" as const, title: "IndiaMart enquiry received", description: "Mink Blanket — 200 pcs double bed", time: "Mar 11, 2024", source: "IndiaMart" },
    { id: "tl10", type: "whatsapp" as const, title: "Catalog shared via WhatsApp", description: "Sent product images and wholesale rate card", time: "Mar 11, 2024" },
  ];

  return (
    <div className="space-y-5">
      {/* Back */}
      <Link
        href="/customers"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Customers
      </Link>

      {/* HERO CARD */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow p-6">
        <div className="flex flex-wrap gap-6">
          {/* Left */}
          <div className="flex-1 min-w-[240px]">
            {/* Avatar + Name */}
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
                <span className="text-xl font-bold text-indigo-700">
                  {customer.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#0F1117]">{customer.name}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                    <Phone className="h-3 w-3" />
                    {customer.phone}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                    <MapPin className="h-3 w-3" />
                    {customer.city}, {customer.state}
                  </span>
                  {customer.gst && (
                    <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                      <Building2 className="h-3 w-3" />
                      {customer.gst}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <SegmentBadge segment={customer.segment} />
                  <SourceBadge source={customer.source} size="sm" />
                  <span className="text-xs text-[#8B8FA8]">Customer since {customer.createdAt}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: 2x2 Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-indigo-50 rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">Lifetime Value</p>
              <p className="text-2xl font-extrabold text-indigo-600">{formatCurrency(customer.totalValue)}</p>
            </div>
            <div className="bg-[#F5F6FA] rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">Total Orders</p>
              <p className="text-2xl font-extrabold text-[#0F1117]">{customer.totalOrders}</p>
            </div>
            <div className="bg-[#F5F6FA] rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">Last Contact</p>
              <p className="text-base font-bold text-[#0F1117]">{customer.lastContact}</p>
            </div>
            <div className="bg-[#F5F6FA] rounded-xl p-3.5 min-w-[120px]">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-1">AI Score</p>
              <LeadScorePill score="Hot" showPulse />
            </div>
          </div>
        </div>

        {/* Action buttons */}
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
        </div>
      </div>

      {/* AI NEXT BEST ACTION */}
      <div className="bg-white rounded-2xl border border-[#E8EAF2] border-l-[3px] border-l-indigo-400 card-shadow p-5">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-1">AI Recommendation</p>
            <p className="text-sm font-semibold text-[#0F1117] mb-1">Send Mink Blanket bulk offer — high conversion probability</p>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Based on 3 past orders and last WhatsApp inquiry, this customer is ready for a ₹1.2L+ order.
              Best time: Wednesday 10–11am. Template: [Seasonal bulk offer]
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
          <button className="text-xs text-[#8B8FA8] hover:text-[#6B7280] px-3 py-1.5 rounded-lg transition-colors">
            Dismiss
          </button>
        </div>
      </div>

      {/* 5-TAB INTERFACE */}
      <div>
        {/* Tab Bar */}
        <div className="flex gap-1 bg-white rounded-xl border border-[#E8EAF2] p-1 w-fit mb-5">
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
              {tab === "Orders" && customerOrders.length > 0 && (
                <span className="ml-1.5 bg-white/20 text-inherit rounded-full px-1.5 py-0.5 text-[10px]">
                  {customerOrders.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: Overview */}
        {activeTab === "Overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left: Unified Activity Timeline */}
            <DataCard title="Unified Activity Timeline" description="All interactions from all channels">
              <ActivityTimeline events={unifiedTimeline} maxItems={10} />
            </DataCard>

            {/* Right: Metrics + Notes */}
            <div className="flex flex-col gap-4">
              <DataCard title="Key Metrics">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Avg Order Value</span>
                    <span className="text-xs font-semibold text-[#0F1117]">
                      {customerOrders.length > 0 ? formatCurrency(customer.totalValue / customer.totalOrders) : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Days Since Last Contact</span>
                    <span className="text-xs font-semibold text-[#0F1117]">1 day</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">WhatsApp Response Rate</span>
                    <span className="text-xs font-semibold text-emerald-600">94%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Call Answer Rate</span>
                    <span className="text-xs font-semibold text-emerald-600">100%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[#8B8FA8]">Total Revenue Collected</span>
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

              <DataCard title="Lead Origin">
                <div className="flex items-center gap-3">
                  <SourceBadge source={customer.source} size="md" />
                  <div>
                    <p className="text-xs text-[#6B7280]">First enquired via {customer.source}</p>
                    <p className="text-xs text-[#8B8FA8]">Joined {customer.createdAt}</p>
                  </div>
                </div>
              </DataCard>

              <DataCard title="Notes">
                <div className="space-y-2">
                  {customer.notes ? (
                    <p className="text-xs text-[#6B7280] leading-relaxed">{customer.notes}</p>
                  ) : (
                    <p className="text-xs text-[#8B8FA8] italic">No notes yet. Add a note to track important details.</p>
                  )}
                  <button className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-2">
                    <FileText className="h-3.5 w-3.5" />
                    Add Note
                  </button>
                </div>
              </DataCard>
            </div>
          </div>
        )}

        {/* TAB 2: Orders */}
        {activeTab === "Orders" && (
          <DataCard
            title="Orders from Busy ERP"
            description={`${customerOrders.length} orders found`}
            noPadding
          >
            {customerOrders.length === 0 ? (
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
                    {customerOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#F5F6FA] transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="text-xs font-mono font-bold text-indigo-600">{order.id}</span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#6B7280]">{order.date}</td>
                        <td className="px-4 py-3.5 text-xs text-[#6B7280]">
                          {order.items.map((i) => `${i.product} ×${i.quantity}`).join(", ")}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", statusPill[order.status])}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", payPill[order.paymentStatus])}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="text-xs font-semibold text-[#0F1117]">{formatCurrency(order.total)}</span>
                          {order.paymentStatus !== "Paid" && (
                            <p className="text-[10px] text-rose-500">Pending: {formatCurrency(order.total - order.amountPaid)}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* Footer totals */}
                <div className="px-5 py-3.5 border-t border-[#E8EAF2] flex flex-wrap gap-4 text-xs text-[#8B8FA8]">
                  <span><span className="font-semibold text-[#0F1117]">{customerOrders.length}</span> orders</span>
                  <span>Total <span className="font-semibold text-[#0F1117]">{formatCurrency(customerOrders.reduce((s, o) => s + o.total, 0))}</span></span>
                  <span>Collected <span className="font-semibold text-emerald-600">{formatCurrency(totalPaid)}</span></span>
                  <span>Pending <span className="font-semibold text-rose-600">{formatCurrency(totalPending)}</span></span>
                </div>
              </>
            )}
          </DataCard>
        )}

        {/* TAB 3: WhatsApp */}
        {activeTab === "WhatsApp" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left: metadata */}
            <DataCard title="Conversation Info">
              {activeConvo ? (
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#8B8FA8]">Phone</span>
                    <span className="font-semibold text-[#0F1117]">+91 {activeConvo.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8B8FA8]">Source</span>
                    <SourceBadge source={activeConvo.source} size="sm" />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8B8FA8]">Messages</span>
                    <span className="font-semibold text-[#0F1117]">{activeConvo.messages.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8B8FA8]">Unread</span>
                    <span className={cn("font-semibold", activeConvo.unreadCount > 0 ? "text-rose-600" : "text-emerald-600")}>
                      {activeConvo.unreadCount}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E8EAF2]">
                    <p className="text-[#8B8FA8] mb-0.5">Last Message</p>
                    <p className="text-[#0F1117] leading-relaxed">{activeConvo.lastMessage}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#8B8FA8]">No conversations found.</p>
              )}
            </DataCard>

            {/* Right 2/3: Chat Bubbles */}
            <div className="lg:col-span-2">
              <DataCard title="Chat History" noPadding>
                {activeConvo ? (
                  <>
                    <div className="max-h-[480px] overflow-y-auto px-4 py-4 space-y-3 bg-[#F5F6FA]">
                      {activeConvo.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={cn("flex", msg.direction === "outbound" ? "justify-end" : "justify-start")}
                        >
                          <div
                            className={cn(
                              "max-w-[75%] px-4 py-2.5",
                              msg.direction === "outbound"
                                ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm"
                                : "bg-white text-[#0F1117] border border-[#E8EAF2] rounded-2xl rounded-tl-sm"
                            )}
                          >
                            <p className="text-xs leading-relaxed">{msg.text}</p>
                            <p className={cn("text-[10px] mt-1 text-right", msg.direction === "outbound" ? "text-indigo-200" : "text-[#8B8FA8]")}>
                              {formatTime(msg.timestamp)}
                              {msg.status === "read" && " ✓✓"}
                              {msg.status === "delivered" && " ✓"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 px-4 py-3 border-t border-[#E8EAF2]">
                      <input
                        type="text"
                        placeholder="Type a message..."
                        disabled
                        className="flex-1 text-xs bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#8B8FA8]"
                      />
                      <button className="bg-indigo-600 text-white px-3 py-2 rounded-xl text-xs font-semibold">Send</button>
                    </div>
                  </>
                ) : (
                  <p className="text-center py-12 text-xs text-[#8B8FA8]">No WhatsApp conversations found.</p>
                )}
              </DataCard>
            </div>
          </div>
        )}

        {/* TAB 4: Calls */}
        {activeTab === "Calls" && (
          <DataCard title="Call History" description={`${customerCalls.length} calls with AI summaries`} noPadding>
            {customerCalls.length === 0 ? (
              <p className="text-center py-12 text-xs text-[#8B8FA8]">No call records found.</p>
            ) : (
              <div className="divide-y divide-[#F5F6FA]">
                {customerCalls.map((call) => (
                  <div key={call.id}>
                    <div
                      className="flex items-center gap-4 px-5 py-3.5 cursor-pointer hover:bg-[#F5F6FA] transition-colors"
                      onClick={() => setExpandedCall(expandedCall === call.id ? null : call.id)}
                    >
                      <div className={cn("h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                        call.status === "Answered" ? "bg-emerald-100" : "bg-rose-100"
                      )}>
                        <Phone className={cn("h-4 w-4", call.status === "Answered" ? "text-emerald-600" : "text-rose-600")} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#0F1117]">{call.enquiryType}</p>
                        <p className="text-[10px] text-[#8B8FA8] mt-0.5 truncate">{call.aiSummary}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[10px] text-[#8B8FA8]">{call.status === "Answered" ? formatDuration(call.duration) : "Missed"}</span>
                        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                          call.status === "Answered" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"
                        )}>
                          {call.status}
                        </span>
                        {expandedCall === call.id ? (
                          <ChevronUp className="h-4 w-4 text-[#8B8FA8]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[#8B8FA8]" />
                        )}
                      </div>
                    </div>

                    {expandedCall === call.id && call.status === "Answered" && (
                      <div className="bg-[#F5F6FA] border-t border-[#E8EAF2] px-5 py-4 space-y-4">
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
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                            <span className="text-xs font-semibold text-indigo-700">AI Summary</span>
                          </div>
                          <p className="text-xs text-[#6B7280] leading-relaxed">{call.aiSummary}</p>
                        </div>

                        {call.transcript.length > 0 && (
                          <div>
                            <button
                              className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F1117] mb-2"
                              onClick={() => setShowTranscript(showTranscript === call.id ? null : call.id)}
                            >
                              {showTranscript === call.id ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                              Transcript ({call.transcript.length} lines)
                            </button>
                            {showTranscript === call.id && (
                              <div className="bg-white border border-[#E8EAF2] rounded-xl divide-y divide-[#F5F6FA]">
                                {call.transcript.map((line, i) => (
                                  <div
                                    key={i}
                                    className={cn("flex gap-3 px-4 py-2.5 text-xs", line.speaker === "Agent" ? "bg-indigo-50/50" : "")}
                                  >
                                    <span className={cn("font-bold shrink-0 w-20", line.speaker === "Agent" ? "text-indigo-600" : "text-[#6B7280]")}>
                                      [{line.time}] {line.speaker}
                                    </span>
                                    <p className="text-[#6B7280] leading-relaxed">{line.text}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </DataCard>
        )}

        {/* TAB 5: Enquiries */}
        {activeTab === "Enquiries" && (
          <DataCard title="Platform Enquiries" description="All leads from IndiaMart, TradeIndia & Website" noPadding>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E8EAF2]">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Date</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Source</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Product</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Message</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA]">
                <tr className="hover:bg-[#F5F6FA]">
                  <td className="px-5 py-3.5 text-xs text-[#6B7280]">Mar 11, 2024</td>
                  <td className="px-4 py-3.5"><SourceBadge source="IndiaMart" size="sm" /></td>
                  <td className="px-4 py-3.5 text-xs text-[#0F1117] font-semibold">Mink Blankets</td>
                  <td className="px-4 py-3.5 text-xs text-[#6B7280] max-w-[200px] truncate">Interested in bulk order of 200 pcs double bed mink blankets for Surat retail...</td>
                  <td className="px-4 py-3.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Responded</span>
                  </td>
                </tr>
                <tr className="hover:bg-[#F5F6FA]">
                  <td className="px-5 py-3.5 text-xs text-[#6B7280]">May 5, 2026</td>
                  <td className="px-4 py-3.5"><SourceBadge source="IndiaMart" size="sm" /></td>
                  <td className="px-4 py-3.5 text-xs text-[#0F1117] font-semibold">Mink Blankets (New Enquiry)</td>
                  <td className="px-4 py-3.5 text-xs text-[#6B7280] max-w-[200px] truncate">Please share latest price list for mink blankets — 200+ pieces needed urgently</td>
                  <td className="px-4 py-3.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Pending</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </DataCard>
        )}
      </div>
    </div>
  );
}
