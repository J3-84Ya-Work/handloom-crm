"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Send, Mic, Smile, Paperclip, ExternalLink } from "lucide-react";
import { AIInsightPanel } from "@/components/ai-insight-panel";
import { SourceBadge } from "@/components/source-badge";
import { SegmentBadge } from "@/components/segment-badge";
import { conversations, customers, orders } from "@/lib/mock-data";
import type { WhatsAppConversation } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function formatTime(ts: string): string {
  const date = new Date(ts);
  const now = new Date("2026-05-06T12:00:00");
  const diffHrs = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
  if (diffHrs < 24) {
    return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function formatChatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

const FILTER_TABS = ["All", "Unread", "IndiaMart", "TradeIndia", "Walk-in"] as const;

const quickReplies = [
  "Share latest price list",
  "Send product catalog",
  "Confirm dispatch date",
];

const convoInsights = [
  {
    type: "critical" as const,
    title: "12 unread messages older than 24 hours",
    description: "Risk of losing these leads — respond immediately to maintain trust.",
    action: "View unread",
  },
  {
    type: "opportunity" as const,
    title: "WhatsApp has 68% response rate — best channel for this segment",
    description: "Warm and High Value customers respond best to WhatsApp outreach.",
  },
];

const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);

export default function ConversationsPage() {
  const [convoList, setConvoList] = useState<WhatsAppConversation[]>(conversations);
  const [selectedConvoId, setSelectedConvoId] = useState<string>(conversations[0].id);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [message, setMessage] = useState("");

  const selectedConvo = convoList.find((c) => c.id === selectedConvoId) ?? convoList[0];

  const filteredConvos = convoList.filter((c) => {
    const matchSearch =
      c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    const matchFilter =
      activeFilter === "All" ||
      (activeFilter === "Unread" && c.unreadCount > 0) ||
      c.source === activeFilter;
    return matchSearch && matchFilter;
  });

  const customer = customers.find((c) => c.id === selectedConvo.customerId);
  const customerOrders = customer ? orders.filter((o) => o.customerId === customer.id) : [];

  const handleSend = () => {
    const text = message.trim();
    if (!text) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      direction: "outbound" as const,
      text,
      timestamp: new Date().toISOString(),
      status: "sent" as const,
    };
    setConvoList((prev) =>
      prev.map((c) =>
        c.id === selectedConvoId
          ? { ...c, messages: [...c.messages, newMsg], lastMessage: text, lastMessageTime: newMsg.timestamp }
          : c
      )
    );
    setMessage("");
  };

  const handleQuickReply = (text: string) => {
    const newMsg = {
      id: `msg-${Date.now()}`,
      direction: "outbound" as const,
      text,
      timestamp: new Date().toISOString(),
      status: "sent" as const,
    };
    setConvoList((prev) =>
      prev.map((c) =>
        c.id === selectedConvoId
          ? { ...c, messages: [...c.messages, newMsg], lastMessage: text, lastMessageTime: newMsg.timestamp }
          : c
      )
    );
  };

  // Split messages into date groups
  const todayMsgs = selectedConvo.messages.filter((m) => m.timestamp.startsWith("2026-05-06"));
  const yesterdayMsgs = selectedConvo.messages.filter((m) => m.timestamp.startsWith("2026-05-05"));
  const olderMsgs = selectedConvo.messages.filter(
    (m) => !m.timestamp.startsWith("2026-05-06") && !m.timestamp.startsWith("2026-05-05")
  );

  return (
    <div className="flex flex-col gap-3 h-[calc(100svh-104px)]">
      {/* AI Panel */}
      <AIInsightPanel insights={convoInsights} defaultOpen={false} />

      {/* 3-panel layout */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* LEFT PANEL: Conversation List */}
        <div className="w-72 flex-none flex flex-col bg-white rounded-2xl border border-[#E8EAF2] card-shadow overflow-hidden">
          {/* Search */}
          <div className="p-3 border-b border-[#E8EAF2]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8B8FA8]" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-1 px-3 py-2 border-b border-[#E8EAF2] overflow-x-auto">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={cn(
                  "px-2 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap transition-all",
                  activeFilter === tab
                    ? "bg-indigo-600 text-white"
                    : "text-[#8B8FA8] hover:text-[#0F1117] hover:bg-[#F5F6FA]"
                )}
              >
                {tab}
                {tab === "Unread" && totalUnread > 0 && (
                  <span className="ml-1 bg-rose-500 text-white text-[8px] font-bold px-1 py-0.5 rounded-full">
                    {totalUnread}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConvos.map((convo) => (
              <button
                key={convo.id}
                onClick={() => setSelectedConvoId(convo.id)}
                className={cn(
                  "w-full text-left px-3 py-3 border-b border-[#F5F6FA] hover:bg-[#F5F6FA] transition-colors",
                  selectedConvo.id === convo.id
                    ? "bg-indigo-50 border-l-2 border-l-indigo-600"
                    : ""
                )}
              >
                <div className="flex items-start gap-2.5">
                  <div className="h-9 w-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-emerald-700">
                      {convo.customerName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-xs font-bold text-[#0F1117] truncate">{convo.customerName}</p>
                      <span className="text-[10px] text-[#8B8FA8] shrink-0">{formatTime(convo.lastMessageTime)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-[10px] text-[#8B8FA8] truncate">{convo.lastMessage}</p>
                      {convo.unreadCount > 0 && (
                        <span className="h-4 min-w-4 flex items-center justify-center rounded-full bg-emerald-500 text-white text-[9px] font-bold px-1 shrink-0">
                          {convo.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="mt-1">
                      <SourceBadge source={convo.source} size="sm" />
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* CENTER PANEL: Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white rounded-2xl border border-[#E8EAF2] card-shadow overflow-hidden">
          {/* Chat Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8EAF2]">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-emerald-100 flex items-center justify-center">
                <span className="text-xs font-bold text-emerald-700">{selectedConvo.customerName.charAt(0)}</span>
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F1117]">{selectedConvo.customerName}</p>
                <div className="flex items-center gap-2">
                  <p className="text-[10px] text-[#8B8FA8]">+91 {selectedConvo.phone}</p>
                  <SourceBadge source={selectedConvo.source} size="sm" />
                </div>
              </div>
            </div>
            {customer && (
              <Link
                href={`/customers/${customer.id}`}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                View full profile
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-[#F5F6FA] px-4 py-4 space-y-4">
            {olderMsgs.length > 0 && (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#E8EAF2]" />
                  <span className="text-[10px] font-semibold text-[#8B8FA8] px-2">Earlier</span>
                  <div className="flex-1 h-px bg-[#E8EAF2]" />
                </div>
                {olderMsgs.map((msg) => (
                  <div key={msg.id} className={cn("flex", msg.direction === "outbound" ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[72%] px-4 py-2.5",
                      msg.direction === "outbound"
                        ? "bg-indigo-600 text-white rounded-2xl rounded-tr-none"
                        : "bg-white text-[#0F1117] border border-[#E8EAF2] rounded-2xl rounded-tl-none"
                    )}>
                      <p className="text-xs leading-relaxed">{msg.text}</p>
                      <p className={cn("text-[9px] mt-1 text-right", msg.direction === "outbound" ? "text-indigo-200" : "text-[#8B8FA8]")}>
                        {formatChatTime(msg.timestamp)}
                        {msg.status === "read" && " ✓✓"}
                        {msg.status === "delivered" && " ✓"}
                      </p>
                    </div>
                  </div>
                ))}
              </>
            )}
            {yesterdayMsgs.length > 0 && (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#E8EAF2]" />
                  <span className="text-[10px] font-semibold text-[#8B8FA8] px-2">Yesterday</span>
                  <div className="flex-1 h-px bg-[#E8EAF2]" />
                </div>
                {yesterdayMsgs.map((msg) => (
                  <div key={msg.id} className={cn("flex", msg.direction === "outbound" ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[72%] px-4 py-2.5",
                      msg.direction === "outbound"
                        ? "bg-indigo-600 text-white rounded-2xl rounded-tr-none"
                        : "bg-white text-[#0F1117] border border-[#E8EAF2] rounded-2xl rounded-tl-none"
                    )}>
                      <p className="text-xs leading-relaxed">{msg.text}</p>
                      <p className={cn("text-[9px] mt-1 text-right", msg.direction === "outbound" ? "text-indigo-200" : "text-[#8B8FA8]")}>
                        {formatChatTime(msg.timestamp)}
                        {msg.status === "read" && " ✓✓"}
                        {msg.status === "delivered" && " ✓"}
                      </p>
                    </div>
                  </div>
                ))}
              </>
            )}
            {todayMsgs.length > 0 && (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#E8EAF2]" />
                  <span className="text-[10px] font-semibold text-[#8B8FA8] px-2">Today</span>
                  <div className="flex-1 h-px bg-[#E8EAF2]" />
                </div>
                {todayMsgs.map((msg) => (
                  <div key={msg.id} className={cn("flex", msg.direction === "outbound" ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[72%] px-4 py-2.5",
                      msg.direction === "outbound"
                        ? "bg-indigo-600 text-white rounded-2xl rounded-tr-none"
                        : "bg-white text-[#0F1117] border border-[#E8EAF2] rounded-2xl rounded-tl-none"
                    )}>
                      <p className="text-xs leading-relaxed">{msg.text}</p>
                      <p className={cn("text-[9px] mt-1 text-right", msg.direction === "outbound" ? "text-indigo-200" : "text-[#8B8FA8]")}>
                        {formatChatTime(msg.timestamp)}
                        {msg.status === "read" && " ✓✓"}
                        {msg.status === "delivered" && " ✓"}
                        {msg.status === "sent" && " ✓"}
                      </p>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Input Row */}
          <div className="flex items-center gap-2 px-4 py-3 border-t border-[#E8EAF2]">
            <button className="text-[#8B8FA8] hover:text-[#6B7280] p-1">
              <Smile className="h-4 w-4" />
            </button>
            <button className="text-[#8B8FA8] hover:text-[#6B7280] p-1">
              <Paperclip className="h-4 w-4" />
            </button>
            <input
              type="text"
              placeholder="Type a WhatsApp message…"
              className="flex-1 text-xs bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-indigo-200"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
            />
            <button className="text-[#8B8FA8] hover:text-[#6B7280] p-1">
              <Mic className="h-4 w-4" />
            </button>
            <button
              onClick={handleSend}
              className="h-8 w-8 bg-indigo-600 hover:bg-indigo-700 rounded-xl flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="h-3.5 w-3.5 text-white" />
            </button>
          </div>
        </div>

        {/* RIGHT PANEL: Customer Info */}
        <div className="w-60 flex-none flex flex-col bg-white rounded-2xl border border-[#E8EAF2] card-shadow overflow-y-auto">
          {customer ? (
            <div className="p-4 space-y-4">
              {/* Profile */}
              <div className="text-center">
                <div className="mx-auto h-12 w-12 rounded-xl bg-indigo-600 flex items-center justify-center mb-2">
                  <span className="text-base font-bold text-white">
                    {customer.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#0F1117]">{customer.name}</p>
                <p className="text-xs text-[#8B8FA8]">{customer.city}</p>
                <div className="flex flex-wrap justify-center gap-1.5 mt-2">
                  <SegmentBadge segment={customer.segment} />
                  <SourceBadge source={customer.source} size="sm" />
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-2 border-t border-[#E8EAF2] pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B8FA8]">Orders</span>
                  <span className="font-semibold text-[#0F1117]">{customer.totalOrders}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B8FA8]">Lifetime Value</span>
                  <span className="font-semibold text-indigo-600">{formatCurrency(customer.totalValue)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B8FA8]">Last Contact</span>
                  <span className="font-semibold text-[#0F1117]">{customer.lastContact}</span>
                </div>
              </div>

              {/* Last Order */}
              {customerOrders.length > 0 && (
                <div className="border-t border-[#E8EAF2] pt-3">
                  <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-2">Last Order</p>
                  <div className="bg-[#F5F6FA] rounded-xl p-2.5">
                    <p className="text-[10px] font-bold text-indigo-600">{customerOrders[0].id}</p>
                    <p className="text-[10px] text-[#6B7280] mt-0.5">{customerOrders[0].items[0].product}</p>
                    <p className="text-xs font-bold text-[#0F1117] mt-1">{formatCurrency(customerOrders[0].total)}</p>
                  </div>
                </div>
              )}

              {/* AI Suggestion */}
              <div className="border-t border-[#E8EAF2] pt-3">
                <div className="bg-indigo-50 rounded-xl p-2.5">
                  <p className="text-[10px] font-bold text-indigo-700 mb-1">AI Suggestion</p>
                  <p className="text-[10px] text-[#6B7280] leading-relaxed">
                    This customer previously bought Mink Blanket ×200. Send seasonal offer with 5% discount for repeat order.
                  </p>
                </div>
              </div>

              {/* Quick Replies */}
              <div className="border-t border-[#E8EAF2] pt-3">
                <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider mb-2">Quick Reply</p>
                <div className="flex flex-col gap-1.5">
                  {quickReplies.map((r) => (
                    <button
                      key={r}
                      onClick={() => handleQuickReply(r)}
                      className="text-left text-[10px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-lg px-2.5 py-1.5 transition-colors"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* View profile link */}
              <Link
                href={`/customers/${customer.id}`}
                className="flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-600 border border-indigo-200 rounded-xl py-2 hover:bg-indigo-50 transition-colors"
              >
                View full profile
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="p-4 text-xs text-[#8B8FA8]">No customer data found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
