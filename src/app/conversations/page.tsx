"use client";

import { MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function ConversationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="WhatsApp Conversations"
        subtitle="Unified messaging across all contacts"
      />
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-14 w-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
          <MessageCircle className="h-7 w-7 text-emerald-500" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-[#0F1117]">WhatsApp Integration Pending</p>
          <p className="text-sm text-[#8B8FA8] mt-1 max-w-sm">
            WhatsApp Business API integration is not yet configured. Once connected, all conversations will appear here automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
