"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Plus, Phone, MessageCircle, Eye, ChevronLeft, ChevronRight as ChevronRightIcon, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import { SegmentBadge } from "@/components/segment-badge";
import { getCustomers, type ApiCustomer } from "@/lib/api";
import type { CustomerSegment } from "@/lib/types";
import { cn } from "@/lib/utils";

const SEGMENTS: Array<CustomerSegment | "All"> = ["All", "High Value", "Frequent", "Seasonal", "New", "Lost"];
const PAGE_SIZE = 10;

function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function isDead(lastActivityDate: string | null): boolean {
  if (!lastActivityDate) return false;
  return (Date.now() - new Date(lastActivityDate).getTime()) / 86400000 > 90;
}

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState<string>("All");
  const [deadOnly, setDeadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [customers, setCustomers] = useState<ApiCustomer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCustomers({ search: search || undefined, segment: segmentFilter, dead: deadOnly || undefined, page, limit: PAGE_SIZE });
      setCustomers(res.items);
      setTotal(res.total);
    } catch {
      setError("Could not load customers. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [search, segmentFilter, deadOnly, page]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [fetchCustomers, search]);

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
                  <option>New</option><option>Frequent</option><option>Seasonal</option><option>High Value</option><option>Lost</option>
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
        subtitle={total > 0 ? `${total.toLocaleString("en-IN")} contacts unified from all sources` : "All contacts"}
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
        <div className="relative flex-1 min-w-[220px] max-w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B8FA8]" />
          <input
            type="text"
            placeholder="Search name, phone, company..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E8EAF2] rounded-xl text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-indigo-200"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <select
          className="text-sm bg-white border border-[#E8EAF2] rounded-xl px-3 py-2 text-[#0F1117] focus:outline-none focus:ring-2 focus:ring-indigo-200"
          value={segmentFilter}
          onChange={(e) => { setSegmentFilter(e.target.value); setPage(1); }}
        >
          {SEGMENTS.map((s) => (
            <option key={s} value={s}>{s === "All" ? "All Segments" : s}</option>
          ))}
        </select>

        <button
          onClick={() => { setDeadOnly(!deadOnly); setPage(1); }}
          className={cn(
            "flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-xl border transition-colors",
            deadOnly
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : "bg-white text-[#6B7280] border-[#E8EAF2] hover:bg-[#F5F6FA]"
          )}
        >
          <span className="h-2 w-2 rounded-full bg-rose-400 shrink-0" />
          Dormant (90d+)
        </button>
      </div>

      {/* Summary Row */}
      {!loading && !error && (
        <div className="text-xs text-[#8B8FA8]">
          Showing <span className="font-semibold text-[#0F1117]">{customers.length}</span> of{" "}
          <span className="font-semibold text-[#0F1117]">{total}</span> customers
          {segmentFilter !== "All" && <> · filtered by <span className="text-indigo-700 font-semibold">{segmentFilter}</span></>}
          {deadOnly && <> · <span className="text-rose-600 font-semibold">dormant only</span></>}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-center py-8 text-rose-600 text-sm bg-rose-50 rounded-xl border border-rose-200">
          {error}
        </div>
      )}

      {/* Table */}
      <DataCard noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8EAF2]">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Customer</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Phone</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Segment</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Company</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Last Activity</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Orders</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Lifetime Value</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F6FA]">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="px-4 py-3.5">
                        <div className="h-3 bg-[#F0F1F8] rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-[#8B8FA8] text-sm">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer">
                    <td className="px-5 py-3.5">
                      <Link href={`/customers/${customer.id}`} className="flex items-center gap-2.5 group">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-bold text-indigo-700">{getInitials(customer.name)}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-semibold text-[#0F1117] group-hover:text-indigo-600 transition-colors leading-tight">{customer.name}</p>
                            {isDead(customer.lastActivityDate) && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-full shrink-0">Dormant</span>
                            )}
                            {customer.followUpDate && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full shrink-0">Follow-up</span>
                            )}
                          </div>
                          <p className="text-[10px] text-[#8B8FA8]">{customer.city}{customer.state ? `, ${customer.state}` : ""}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280] font-mono">{customer.phone}</td>
                    <td className="px-4 py-3.5">
                      <SegmentBadge segment={customer.segment as CustomerSegment} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280] max-w-[140px] truncate">
                      {customer.companyName ?? "—"}
                    </td>
                    <td className={cn("px-4 py-3.5 text-xs", isDead(customer.lastActivityDate) ? "text-rose-500 font-semibold" : "text-[#6B7280]")}>{formatDate(customer.lastActivityDate)}</td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280]">{customer.totalOrders}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="text-xs font-semibold text-[#0F1117]">
                        {customer.lifetimeValue >= 100000
                          ? `₹${(customer.lifetimeValue / 100000).toFixed(1)}L`
                          : customer.lifetimeValue >= 1000
                          ? `₹${(customer.lifetimeValue / 1000).toFixed(0)}K`
                          : `₹${customer.lifetimeValue}`}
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
        {!loading && totalPages > 1 && (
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
