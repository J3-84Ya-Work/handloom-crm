"use client";

import { useState } from "react";
import { Building2, Link2, Bell, Phone, MessageCircle, Globe, CheckCircle, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";

type IntegrationStatus = "Connected" | "Active" | "Not Connected";

interface Integration {
  name: string;
  description: string;
  icon: React.ReactNode;
  status: IntegrationStatus;
}

const integrations: Integration[] = [
  {
    name: "Busy ERP",
    description: "Sync sales, purchases, inventory and payments",
    icon: <Building2 className="h-4 w-4 text-indigo-600" />,
    status: "Connected",
  },
  {
    name: "IndiaMart",
    description: "Auto-import leads from IndiaMart buyer messages",
    icon: <Globe className="h-4 w-4 text-orange-500" />,
    status: "Connected",
  },
  {
    name: "TradeIndia",
    description: "Sync leads from TradeIndia enquiries",
    icon: <Globe className="h-4 w-4 text-teal-500" />,
    status: "Connected",
  },
  {
    name: "WhatsApp Business API",
    description: "Two-way WhatsApp messaging for your business number",
    icon: <MessageCircle className="h-4 w-4 text-emerald-600" />,
    status: "Connected",
  },
  {
    name: "Call Recording & AI",
    description: "Auto-transcribe and summarize inbound/outbound calls",
    icon: <Phone className="h-4 w-4 text-sky-600" />,
    status: "Active",
  },
  {
    name: "QuickSell B2B",
    description: "Sync orders from your B2B website",
    icon: <Globe className="h-4 w-4 text-[#8B8FA8]" />,
    status: "Not Connected",
  },
];

const statusConfig: Record<IntegrationStatus, { label: string; classes: string; dotColor: string }> = {
  Connected:       { label: "Connected",       classes: "bg-emerald-50 text-emerald-700 border-emerald-200", dotColor: "bg-emerald-500" },
  Active:          { label: "Active",           classes: "bg-emerald-50 text-emerald-700 border-emerald-200", dotColor: "bg-emerald-500" },
  "Not Connected": { label: "Not Connected",   classes: "bg-[#F5F6FA] text-[#8B8FA8] border-[#E8EAF2]",     dotColor: "bg-[#8B8FA8]" },
};

const notifications = [
  { label: "New IndiaMart lead alert", desc: "Notify when a new lead comes from IndiaMart", enabled: true },
  { label: "Missed call callback reminder", desc: "Alert after 30 minutes of a missed call", enabled: true },
  { label: "Lead follow-up reminder", desc: "Alert when a lead is not contacted in 48 hours", enabled: true },
  { label: "Payment overdue alert", desc: "Notify when a payment is overdue by 7 days", enabled: false },
  { label: "Hot lead score change", desc: "Alert when a lead's AI score changes to Hot", enabled: true },
  { label: "Daily sales summary", desc: "Receive a summary of the day's performance at 8pm", enabled: false },
];

export default function SettingsPage() {
  const [notifStates, setNotifStates] = useState<boolean[]>(notifications.map((n) => n.enabled));
  const [integrationStates, setIntegrationStates] = useState<boolean[]>(
    integrations.map((i) => i.status !== "Not Connected")
  );
  const [saveToast, setSaveToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  }

  const [companyForm, setCompanyForm] = useState({
    name: "Jai Hind Textiles",
    gst: "09AAAPJ5555Q1ZK",
    phone: "+91 98765 43210",
    city: "Panipat, Haryana",
    email: "info@jaihindtextiles.com",
    website: "www.jaihindtextiles.com",
  });

  return (
    <div className="max-w-3xl space-y-6">
      {saveToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-[#0F1117] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg slide-up">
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
        description="Update your business details"
        headerRight={
          <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
            <Building2 className="h-4 w-4 text-indigo-600" />
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(Object.keys(companyForm) as Array<keyof typeof companyForm>).map((key) => (
            <div key={key}>
              <label className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider block mb-1.5 capitalize">
                {key === "gst" ? "GST Number" : key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
              <input
                type="text"
                value={companyForm[key]}
                onChange={(e) => setCompanyForm((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full text-sm bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2.5 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-5 pt-4 border-t border-[#E8EAF2]">
          <button
            onClick={() => showToast("Company information saved successfully")}
            className="bg-indigo-600 text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </DataCard>

      {/* Integrations */}
      <DataCard
        title="Integrations"
        description="Connect your business tools"
        headerRight={
          <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
            <Link2 className="h-4 w-4 text-indigo-600" />
          </div>
        }
      >
        <div className="space-y-3">
          {integrations.map((integration, idx) => {
            const isOn = integrationStates[idx];
            const liveStatus: IntegrationStatus = isOn ? "Connected" : "Not Connected";
            const cfg = statusConfig[liveStatus];
            return (
              <div
                key={integration.name}
                className="flex items-center justify-between bg-[#F5F6FA] rounded-xl px-4 py-3 border border-[#E8EAF2]"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-white border border-[#E8EAF2] flex items-center justify-center shrink-0">
                    {integration.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F1117]">{integration.name}</p>
                    <p className="text-xs text-[#8B8FA8]">{integration.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.classes}`}>
                    <span className={`inline-block h-1.5 w-1.5 rounded-full mr-1.5 ${cfg.dotColor}`} />
                    {cfg.label}
                  </span>
                  <button
                    onClick={() => {
                      const next = [...integrationStates];
                      next[idx] = !next[idx];
                      setIntegrationStates(next);
                      showToast(`${integration.name} ${next[idx] ? "connected" : "disconnected"}`);
                    }}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      isOn ? "bg-indigo-600" : "bg-[#E8EAF2]"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                        isOn ? "translate-x-4" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </DataCard>

      {/* Notifications */}
      <DataCard
        title="Notifications"
        description="Configure alert preferences"
        headerRight={
          <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
            <Bell className="h-4 w-4 text-indigo-600" />
          </div>
        }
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
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ml-4 ${
                  notifStates[idx] ? "bg-indigo-600" : "bg-[#E8EAF2]"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                    notifStates[idx] ? "translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}
