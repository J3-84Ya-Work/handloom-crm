"use client";

import { useState, useEffect } from "react";
import {
  Building2, Link2, Bell, Phone, MessageCircle, Globe,
  CheckCircle, X, ShoppingBag, RefreshCw, Clock,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import { getSyncStatus, type SyncStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

function formatSyncTime(iso: string | null): string {
  if (!iso) return "Never synced";
  const ago = (Date.now() - new Date(iso).getTime()) / 1000;
  if (ago < 60) return "Just now";
  if (ago < 3600) return `${Math.floor(ago / 60)} min ago`;
  if (ago < 86400) return `${Math.floor(ago / 3600)} hr ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

interface SourceDef {
  key: "tradeindia" | "apimis" | "indiamart" | "busy" | "whatsapp" | "quicksell";
  name: string;
  description: string;
  Icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  type: "live" | "coming";
}

const SOURCES: SourceDef[] = [
  { key: "tradeindia", name: "TradeIndia",          description: "Enquiries from TradeIndia portal",            Icon: Globe,         iconColor: "text-teal-600",    iconBg: "bg-teal-50",   type: "live" },
  { key: "apimis",    name: "Call Recording & AI",  description: "APIMIS call logs with AI transcription",      Icon: Phone,         iconColor: "text-sky-600",     iconBg: "bg-sky-50",    type: "live" },
  { key: "indiamart", name: "IndiaMart",            description: "Buyer enquiries from IndiaMart portal",       Icon: Globe,         iconColor: "text-orange-500",  iconBg: "bg-orange-50", type: "live" },
  { key: "busy",      name: "Busy ERP",             description: "Sales, invoices & payment sync",              Icon: Building2,     iconColor: "text-indigo-600",  iconBg: "bg-indigo-50", type: "coming" },
  { key: "whatsapp",  name: "WhatsApp Business",    description: "Two-way customer messaging",                  Icon: MessageCircle, iconColor: "text-emerald-600", iconBg: "bg-emerald-50",type: "coming" },
  { key: "quicksell", name: "QuickSell B2B",        description: "B2B website order sync",                      Icon: ShoppingBag,   iconColor: "text-[#8B8FA8]",   iconBg: "bg-[#F5F6FA]", type: "coming" },
];

const notifications = [
  { label: "New TradeIndia lead",          desc: "Notify when a new enquiry arrives from TradeIndia",    enabled: true  },
  { label: "New IndiaMart lead",           desc: "Notify when a new lead comes from IndiaMart",          enabled: true  },
  { label: "Missed call callback reminder",desc: "Alert after 30 minutes of a missed call",              enabled: true  },
  { label: "Lead follow-up reminder",      desc: "Alert when a lead has no contact in 48 hours",         enabled: true  },
  { label: "Dormant customer alert",       desc: "Notify when a customer has no activity for 90 days",   enabled: true  },
  { label: "Hot lead score change",        desc: "Alert when a lead's AI score changes to Hot",          enabled: true  },
  { label: "Payment overdue alert",        desc: "Notify when a payment is overdue by 7 days",           enabled: false },
  { label: "Daily sales summary",          desc: "Receive a summary of the day's performance at 8pm",    enabled: false },
];

export default function SettingsPage() {
  const [syncStatus, setSyncStatus]       = useState<SyncStatus | null>(null);
  const [syncLoading, setSyncLoading]     = useState(true);
  const [notifStates, setNotifStates]     = useState(notifications.map((n) => n.enabled));
  const [saveToast, setSaveToast]         = useState<string | null>(null);
  const [companyForm, setCompanyForm]     = useState({
    name:    "Anand International",
    gst:     "",
    phone:   "",
    city:    "",
    email:   "",
    website: "",
  });

  useEffect(() => {
    getSyncStatus()
      .then(setSyncStatus)
      .catch(() => {})
      .finally(() => setSyncLoading(false));
  }, []);

  function showToast(msg: string) {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  }

  function getSourceStatus(key: SourceDef["key"]): {
    label: string; pill: string; dot: string; lastSync: string; count: string;
  } {
    if (key === "tradeindia" && syncStatus) {
      const connected = !!syncStatus.tradeindia.lastSyncAt;
      return {
        label:    connected ? "Connected" : "Not Synced",
        pill:     connected ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200",
        dot:      connected ? "bg-emerald-500" : "bg-amber-400",
        lastSync: formatSyncTime(syncStatus.tradeindia.lastSyncAt),
        count:    `${syncStatus.tradeindia.enquiryCount} enquiries`,
      };
    }
    if (key === "apimis" && syncStatus) {
      const connected = !!syncStatus.apimis.lastSyncAt;
      return {
        label:    connected ? "Connected" : "Not Synced",
        pill:     connected ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200",
        dot:      connected ? "bg-emerald-500" : "bg-amber-400",
        lastSync: formatSyncTime(syncStatus.apimis.lastSyncAt),
        count:    `${syncStatus.apimis.callCount} calls`,
      };
    }
    if (key === "indiamart" && syncStatus) {
      const connected = !!syncStatus.indiamart.lastSyncAt;
      return {
        label:    connected ? "Connected" : "Not Synced",
        pill:     connected ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200",
        dot:      connected ? "bg-emerald-500" : "bg-amber-400",
        lastSync: formatSyncTime(syncStatus.indiamart.lastSyncAt),
        count:    `${syncStatus.indiamart.enquiryCount} enquiries`,
      };
    }
    // Coming soon sources
    return {
      label:    "Coming Soon",
      pill:     "bg-[#F5F6FA] text-[#8B8FA8] border-[#E8EAF2]",
      dot:      "bg-[#C4C8D4]",
      lastSync: "—",
      count:    "—",
    };
  }

  return (
    <div className="max-w-3xl space-y-6">
      {saveToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-[#0F1117] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg">
          <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
          {saveToast}
          <button onClick={() => setSaveToast(null)} className="ml-1 text-white/60 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <PageHeader title="Settings" subtitle="Manage your CRM configuration" />

      {/* Company Info */}
      <DataCard
        title="Company Information"
        description="Your business details"
        headerRight={<div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center"><Building2 className="h-4 w-4 text-indigo-600" /></div>}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(Object.keys(companyForm) as Array<keyof typeof companyForm>).map((key) => (
            <div key={key}>
              <label className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider block mb-1.5">
                {key === "gst" ? "GST Number" : key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
              <input
                type="text"
                value={companyForm[key]}
                placeholder={
                  key === "name" ? "Anand International" :
                  key === "gst" ? "29XXXXX1234X1ZX" :
                  key === "phone" ? "+91 XXXXX XXXXX" :
                  key === "city" ? "City, State" :
                  key === "email" ? "info@company.com" :
                  "www.company.com"
                }
                onChange={(e) => setCompanyForm((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full text-sm bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2.5 text-[#0F1117] placeholder:text-[#C4C8D4] focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-5 pt-4 border-t border-[#E8EAF2]">
          <button
            onClick={() => showToast("Company information saved")}
            className="bg-indigo-600 text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </DataCard>

      {/* Integrations */}
      <DataCard
        title="Connected Sources"
        description="Live integration status — synced automatically every 10 minutes"
        headerRight={<div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center"><Link2 className="h-4 w-4 text-indigo-600" /></div>}
      >
        <div className="space-y-3">
          {SOURCES.map((src) => {
            const s = getSourceStatus(src.key);
            const isLive = src.type === "live";
            return (
              <div
                key={src.key}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-3 border",
                  isLive ? "bg-[#F5F6FA] border-[#E8EAF2]" : "bg-white border-[#E8EAF2] opacity-60"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn("h-9 w-9 rounded-lg border border-[#E8EAF2] flex items-center justify-center shrink-0", src.iconBg)}>
                    <src.Icon className={cn("h-4 w-4", src.iconColor)} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F1117]">{src.name}</p>
                    <p className="text-xs text-[#8B8FA8] truncate">{src.description}</p>
                    {isLive && !syncLoading && (
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-[10px] text-[#8B8FA8]">
                          <Clock className="h-2.5 w-2.5" />
                          {s.lastSync}
                        </span>
                        <span className="text-[10px] text-[#8B8FA8]">{s.count}</span>
                      </div>
                    )}
                    {isLive && syncLoading && (
                      <div className="h-2.5 w-24 bg-[#F0F1F8] rounded animate-pulse mt-1" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border", s.pill)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-[#E8EAF2] flex items-center gap-2 text-xs text-[#8B8FA8]">
          <RefreshCw className="h-3 w-3" />
          Syncs run automatically every 10 minutes via Hangfire. Trigger a manual sync from the Data Hub.
        </div>
      </DataCard>

      {/* IndiaMart Key Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
        <p className="text-sm font-bold text-amber-800">IndiaMart API Key Required</p>
        <p className="text-xs text-amber-700 mt-1">
          To connect IndiaMart, get your <strong>CRM API Key</strong> from the IndiaMart Lead Manager portal
          (My Account → CRM Integration → API Key) and update <code className="bg-amber-100 px-1 rounded">INDIAMART_API_KEY</code> in your <code className="bg-amber-100 px-1 rounded">.env</code> file.
        </p>
      </div>

      {/* Notifications */}
      <DataCard
        title="Notifications"
        description="Configure alert preferences"
        headerRight={<div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center"><Bell className="h-4 w-4 text-indigo-600" /></div>}
      >
        <div className="divide-y divide-[#F5F6FA]">
          {notifications.map((notif, idx) => (
            <div key={notif.label} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-semibold text-[#0F1117]">{notif.label}</p>
                <p className="text-xs text-[#8B8FA8] mt-0.5">{notif.desc}</p>
              </div>
              <button
                onClick={() => {
                  const next = [...notifStates];
                  next[idx] = !next[idx];
                  setNotifStates(next);
                }}
                className={cn(
                  "relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ml-4",
                  notifStates[idx] ? "bg-indigo-600" : "bg-[#E8EAF2]"
                )}
              >
                <span className={cn(
                  "inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform",
                  notifStates[idx] ? "translate-x-4" : "translate-x-0.5"
                )} />
              </button>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}
