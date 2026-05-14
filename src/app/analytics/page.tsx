"use client";

import { TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Revenue, pipeline, and performance insights"
      />
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-14 w-14 rounded-2xl bg-indigo-50 flex items-center justify-center">
          <TrendingUp className="h-7 w-7 text-indigo-500" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-[#0F1117]">Analytics Coming Soon</p>
          <p className="text-sm text-[#8B8FA8] mt-1 max-w-sm">
            Analytics dashboards will be available once enough transaction data is synced. Revenue, pipeline conversion, and team performance reports will appear here.
          </p>
        </div>
      </div>
    </div>
  );
}
