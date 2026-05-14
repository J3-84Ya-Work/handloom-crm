"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <div className="space-y-4">
      <Link href="/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8FA8] hover:text-[#0F1117] transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" />Back to Orders
      </Link>
      <div className="bg-white rounded-2xl border border-[#E8EAF2] card-shadow flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-14 w-14 rounded-2xl bg-amber-50 flex items-center justify-center">
          <ShoppingBag className="h-7 w-7 text-amber-500" />
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-[#0F1117]">Order {id}</p>
          <p className="text-sm text-[#8B8FA8] mt-1 max-w-sm">
            Order details are available via the customer profile. Navigate to the customer who placed this order.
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
