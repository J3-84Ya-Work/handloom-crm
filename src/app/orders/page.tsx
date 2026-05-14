"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        subtitle="Sale orders from Busy ERP"
      />
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-14 w-14 rounded-2xl bg-amber-50 flex items-center justify-center">
          <ShoppingBag className="h-7 w-7 text-amber-500" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-[#0F1117]">Orders are shown per customer</p>
          <p className="text-sm text-[#8B8FA8] mt-1 max-w-sm">
            Orders from Busy ERP are synced and linked to customers. View a customer&apos;s full order history from their profile page.
          </p>
          <Link href="/customers">
            <button className="mt-4 bg-indigo-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors">
              Go to Customers
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
