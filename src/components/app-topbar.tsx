"use client";

import { useState } from "react";
import { Search, Bell, SlidersHorizontal, RefreshCw } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const notifications = [
  { id: 1, text: "New IndiaMart lead — Ramesh Gupta (Mink Blanket × 500)", time: "2m ago", unread: true },
  { id: 2, text: "Call transcript ready — Suresh Patel, 8 min call", time: "18m ago", unread: true },
  { id: 3, text: "Payment received — ₹1.4L from Kavita Enterprises", time: "1h ago", unread: false },
  { id: 4, text: "Lead won — Rajesh Textiles (₹2.8L order confirmed)", time: "3h ago", unread: false },
];

export function AppTopbar() {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="shrink-0 flex items-center h-14 px-5 bg-white border-b border-[#E8EAF2] gap-4 z-30">
      <SidebarTrigger className="text-[#6B7280] hover:text-[#0F1117] hover:bg-[#F5F6FA] rounded-lg p-1.5 -ml-1" />

      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9CA3AF]" />
        <Input
          placeholder="Search customers, leads, orders…"
          className="pl-8 h-8 text-xs bg-[#F5F6FA] border-[#E8EAF2] rounded-lg focus-visible:ring-indigo-400 placeholder:text-[#9CA3AF]"
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
          <RefreshCw className="h-3 w-3" />
          <span className="hidden sm:inline">Synced 2m ago</span>
        </div>

        <button className="p-2 rounded-lg text-[#6B7280] hover:bg-[#F5F6FA] transition-colors">
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifications((v) => !v)}
            className="relative p-2 rounded-lg text-[#6B7280] hover:bg-[#F5F6FA] transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 border-2 border-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-[#E8EAF2] shadow-xl z-50 overflow-hidden slide-up">
              <div className="px-4 py-3 border-b border-[#E8EAF2] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#0F1117]">Notifications</span>
                <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              </div>
              <div className="divide-y divide-[#F5F6FA]">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "flex gap-3 px-4 py-3 hover:bg-[#F5F6FA] cursor-pointer transition-colors",
                      n.unread && "bg-indigo-50/40"
                    )}
                  >
                    <span className={cn(
                      "block mt-1.5 h-2 w-2 rounded-full shrink-0",
                      n.unread ? "bg-indigo-600" : "bg-[#E8EAF2]"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#0F1117] leading-relaxed">{n.text}</p>
                      <p className="text-[10px] text-[#8B8FA8] mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 border-t border-[#E8EAF2]">
                <button className="text-xs text-indigo-600 font-semibold hover:text-indigo-800">
                  View all notifications →
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center ml-1 cursor-pointer hover:ring-2 ring-indigo-300 transition-all">
          <span className="text-xs font-bold text-indigo-700">R</span>
        </div>
      </div>
    </header>
  );
}
