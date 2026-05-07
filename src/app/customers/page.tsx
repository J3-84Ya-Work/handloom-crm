"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, Phone, MessageCircle, Eye, ChevronLeft, ChevronRight as ChevronRightIcon, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import { SegmentBadge } from "@/components/segment-badge";
import { SourceBadge } from "@/components/source-badge";
import { customers } from "@/lib/mock-data";
import type { CustomerSegment, LeadSource } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const SEGMENTS: Array<CustomerSegment | "All"> = ["All", "High Value", "Repeat", "Warm", "New", "Dormant"];
const SOURCES: Array<LeadSource | "All"> = ["All", "IndiaMart", "TradeIndia", "WhatsApp", "Website", "Walk-in"];
const SORT_OPTIONS = ["Name A-Z", "Value (High-Low)", "Orders (High-Low)", "Last Contact (Recent)"];

const PAGE_SIZE = 10;

function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState<string>("All");
  const [sourceFilter, setSourceFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("Value (High-Low)");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const filtered = customers
    .filter((c) => {
      const q = search.toLowerCase();
      const matchSearch =
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.city.toLowerCase().includes(q);
      const matchSegment = segmentFilter === "All" || c.segment === segmentFilter;
      const matchSource = sourceFilter === "All" || c.source === sourceFilter;
      return matchSearch && matchSegment && matchSource;
    })
    .sort((a, b) => {
      if (sortBy === "Name A-Z") return a.name.localeCompare(b.name);
      if (sortBy === "Orders (High-Low)") return b.totalOrders - a.totalOrders;
      if (sortBy === "Last Contact (Recent)") return b.lastContact.localeCompare(a.lastContact);
      return b.totalValue - a.totalValue; // default: Value High-Low
    });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const segmentCounts: Record<string, number> = {};
  customers.forEach((c) => {
    segmentCounts[c.segment] = (segmentCounts[c.segment] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-[#0F1117] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg slide-up">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
          {toast}
          <button onClick={() => setToast(null)} className="ml-1 text-white/60 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-2xl p-6 w-full max-w-md slide-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-[#0F1117]">Add New Customer</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8B8FA8] hover:text-[#0F1117]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              {["Full Name", "Phone Number", "City", "Company / Business Name"].map((label) => (
                <div key={label}>
                  <label className="block text-xs font-semibold text-[#8B8FA8] mb-1">{label}</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 text-sm bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    placeholder={label}
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-[#8B8FA8] mb-1">Segment</label>
                <select className="w-full px-3 py-2 text-sm bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200">
                  <option>New</option><option>Warm</option><option>Repeat</option><option>High Value</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2 text-sm font-semibold text-[#6B7280] border border-[#E8EAF2] rounded-xl hover:bg-[#F5F6FA]">Cancel</button>
              <button
                onClick={() => { setShowAddModal(false); showToast("Customer added successfully"); }}
                className="flex-1 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700"
              >Save Customer</button>
            </div>
          </div>
        </div>
      )}

      <PageHeader
        title="Customers"
        subtitle="20,000+ contacts unified from all sources"
      >
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </PageHeader>

      {/* Filter Row */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px] max-w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B8FA8]" />
          <input
            type="text"
            placeholder="Search name, phone, city..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E8EAF2] rounded-xl text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-indigo-200"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {/* Segment */}
        <select
          className="text-sm bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          value={segmentFilter}
          onChange={(e) => { setSegmentFilter(e.target.value); setPage(1); }}
        >
          {SEGMENTS.map((s) => (
            <option key={s} value={s}>{s === "All" ? "All Segments" : s}</option>
          ))}
        </select>

        {/* Source */}
        <select
          className="text-sm bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          value={sourceFilter}
          onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
        >
          {SOURCES.map((s) => (
            <option key={s} value={s}>{s === "All" ? "All Sources" : s}</option>
          ))}
        </select>

        {/* Sort */}
        <select
          className="text-sm bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Summary Row */}
      <div className="text-xs text-[#8B8FA8]">
        Showing <span className="font-semibold text-[#0F1117]">{paginated.length}</span> of{" "}
        <span className="font-semibold text-[#0F1117]">{filtered.length}</span> customers —{" "}
        <span className="text-purple-700 font-semibold">{segmentCounts["High Value"] ?? 0} High Value</span> ·{" "}
        <span className="text-emerald-700 font-semibold">{segmentCounts["Repeat"] ?? 0} Repeat</span> ·{" "}
        <span className="text-amber-700 font-semibold">{segmentCounts["Warm"] ?? 0} Warm</span> ·{" "}
        <span className="text-sky-700 font-semibold">{segmentCounts["New"] ?? 0} New</span>
      </div>

      {/* Table */}
      <DataCard noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8EAF2]">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Customer</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Phone</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Segment</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Source</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Last Contact</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Orders</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Total Value</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-[#8B8FA8] text-sm">
                    No customers found matching your filters.
                  </td>
                </tr>
              ) : (
                paginated.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-[#F5F6FA] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <Link href={`/customers/${customer.id}`} className="flex items-center gap-2.5 group">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-bold text-indigo-700">{getInitials(customer.name)}</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#0F1117] group-hover:text-indigo-600 transition-colors leading-tight">{customer.name}</p>
                          <p className="text-[10px] text-[#8B8FA8]">{customer.city}, {customer.state}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280] font-mono">{customer.phone}</td>
                    <td className="px-4 py-3.5">
                      <SegmentBadge segment={customer.segment} />
                    </td>
                    <td className="px-4 py-3.5">
                      <SourceBadge source={customer.source} size="sm" />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280]">{customer.lastContact}</td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280]">{customer.totalOrders}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="text-xs font-semibold text-[#0F1117]">
                        ₹{(customer.totalValue / 100000).toFixed(1)}L
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link href="/conversations">
                          <button className="h-7 w-7 rounded-lg flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors" title="Open WhatsApp">
                            <MessageCircle className="h-3.5 w-3.5" />
                          </button>
                        </Link>
                        <Link href="/calls">
                          <button className="h-7 w-7 rounded-lg flex items-center justify-center text-sky-600 hover:bg-sky-50 transition-colors" title="View Calls">
                            <Phone className="h-3.5 w-3.5" />
                          </button>
                        </Link>
                        <Link href={`/customers/${customer.id}`}>
                          <button className="h-7 w-7 rounded-lg flex items-center justify-center text-indigo-600 hover:bg-indigo-50 transition-colors" title="View Profile">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#E8EAF2]">
            <span className="text-xs text-[#8B8FA8]">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={cn(
                  "h-7 w-7 rounded-lg flex items-center justify-center border border-[#E8EAF2] text-[#6B7280] transition-colors",
                  page === 1 ? "opacity-40 cursor-not-allowed" : "hover:bg-[#F5F6FA]"
                )}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className={cn(
                  "h-7 w-7 rounded-lg flex items-center justify-center border border-[#E8EAF2] text-[#6B7280] transition-colors",
                  page === totalPages ? "opacity-40 cursor-not-allowed" : "hover:bg-[#F5F6FA]"
                )}
              >
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </DataCard>
    </div>
  );
}
