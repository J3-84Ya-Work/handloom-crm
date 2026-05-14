"use client";

import { Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function TeamPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        subtitle="Sales team members and performance"
      />
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-14 w-14 rounded-2xl bg-sky-50 flex items-center justify-center">
          <Users className="h-7 w-7 text-sky-500" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-[#0F1117]">Team Management Coming Soon</p>
          <p className="text-sm text-[#8B8FA8] mt-1 max-w-sm">
            Add team members, assign leads, and track individual performance. This feature will be available once team member accounts are configured.
          </p>
        </div>
      </div>
    </div>
  );
}
