"use client";

import { useState, useMemo } from "react";
import { Search, Plus, ShoppingBag, Package, Clock, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { DataCard } from "@/components/data-card";
import { orders, purchaseOrders, customers } from "@/lib/mock-data";
import type { Order, PurchaseOrder } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]));

const orderStatusConfig: Record<string, { bg: string; text: string; border: string }> = {
  Pending:    { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200"   },
  Confirmed:  { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200"    },
  Dispatched: { bg: "bg-violet-50",  text: "text-violet-700",  border: "border-violet-200"  },
  Delivered:  { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  Cancelled:  { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200"    },
};

const poStatusConfig: Record<string, { bg: string; text: string; border: string }> = {
  Draft:     { bg: "bg-slate-50",   text: "text-slate-600",   border: "border-slate-200"   },
  Sent:      { bg: "bg-sky-50",     text: "text-sky-700",     border: "border-sky-200"     },
  Confirmed: { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-200"  },
  Received:  { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  Cancelled: { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200"    },
};

const paymentStatusConfig: Record<string, { bg: string; text: string; border: string }> = {
  Pending: { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200"    },
  Partial: { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200"   },
  Paid:    { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
};

function StatusBadge({ label, cfg }: { label: string; cfg: { bg: string; text: string; border: string } }) {
  return (
    <span className={cn(
      "inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md border whitespace-nowrap",
      cfg.bg, cfg.text, cfg.border
    )}>
      {label}
    </span>
  );
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
}

type TabId = "sale" | "purchase" | "pending";
type PendingItem = (Order & { kind: "SO" }) | (PurchaseOrder & { kind: "PO" });

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<TabId>("sale");
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const totalSOValue      = orders.reduce((s, o) => s + o.total, 0);
  const pendingSOCount    = orders.filter((o) => o.status === "Pending" || o.status === "Confirmed").length;
  const totalPOValue      = purchaseOrders.reduce((s, p) => s + p.total, 0);
  const pendingPayments   = [...orders, ...purchaseOrders].reduce((s, o) => s + (o.total - o.amountPaid), 0);

  const filteredSOs = useMemo(() => orders.filter((o) => {
    const c = customerMap[o.customerId];
    const q = search.toLowerCase();
    const matchSearch = !q || o.id.toLowerCase().includes(q) ||
      (c?.name ?? "").toLowerCase().includes(q) ||
      o.items.some((i) => i.product.toLowerCase().includes(q));
    return matchSearch && (statusFilter === "All" || o.status === statusFilter);
  }), [search, statusFilter]);

  const filteredPOs = useMemo(() => purchaseOrders.filter((po) => {
    const q = search.toLowerCase();
    const matchSearch = !q || po.id.toLowerCase().includes(q) ||
      po.vendorName.toLowerCase().includes(q) ||
      po.items.some((i) => i.product.toLowerCase().includes(q));
    return matchSearch && (statusFilter === "All" || po.status === statusFilter);
  }), [search, statusFilter]);

  const pendingItems = useMemo<PendingItem[]>(() => {
    const soItems = orders
      .filter((o) => o.status === "Pending" || o.status === "Confirmed")
      .map((o) => ({ ...o, kind: "SO" as const }));
    const poItems = purchaseOrders
      .filter((po) => po.status === "Draft" || po.status === "Sent" || po.status === "Confirmed")
      .map((po) => ({ ...po, kind: "PO" as const }));
    return [...soItems, ...poItems].sort((a, b) => b.date.localeCompare(a.date));
  }, []);

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: "sale",     label: "Sale Orders",     count: orders.length },
    { id: "purchase", label: "Purchase Orders", count: purchaseOrders.length },
    { id: "pending",  label: "Pending",         count: pendingItems.length },
  ];

  const soStatuses = ["All", "Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"];
  const poStatuses = ["All", "Draft", "Sent", "Confirmed", "Received", "Cancelled"];
  const currentStatuses = activeTab === "purchase" ? poStatuses : soStatuses;

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" subtitle="Manage sale orders, purchase orders & track payments">
        <button className="flex items-center gap-1.5 text-sm font-medium text-[#6B7280] border border-[#E8EAF2] rounded-xl px-3.5 py-2 bg-white hover:bg-[#F5F6FA] transition-colors">
          <Package className="h-4 w-4" />
          New PO
        </button>
        <button className="flex items-center gap-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl px-3.5 py-2 hover:bg-indigo-700 transition-colors">
          <Plus className="h-4 w-4" />
          New Sale Order
        </button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {([
          { label: "Sale Orders Value",  value: `₹${(totalSOValue / 100000).toFixed(1)}L`,     sub: `${orders.length} total orders`,          Icon: ShoppingBag, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
          { label: "Pending SOs",        value: String(pendingSOCount),                          sub: "Awaiting dispatch",                      Icon: Clock,       iconBg: "bg-amber-50",  iconColor: "text-amber-600"  },
          { label: "Purchase Orders",    value: `₹${(totalPOValue / 100000).toFixed(1)}L`,      sub: `${purchaseOrders.length} total POs`,      Icon: Package,     iconBg: "bg-teal-50",   iconColor: "text-teal-600"   },
          { label: "Pending Payments",   value: `₹${(pendingPayments / 100000).toFixed(1)}L`,   sub: "Across all orders",                      Icon: CreditCard,  iconBg: "bg-rose-50",   iconColor: "text-rose-600"   },
        ] as const).map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-[#E8EAF2] p-5 card-shadow flex items-start gap-4">
            <div className={cn("p-2.5 rounded-xl shrink-0", s.iconBg)}>
              <s.Icon className={cn("h-4 w-4", s.iconColor)} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider truncate">{s.label}</p>
              <p className="text-2xl font-extrabold text-[#0F1117] tracking-tight mt-0.5">{s.value}</p>
              <p className="text-xs text-[#8B8FA8] mt-0.5">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <DataCard noPadding>
        {/* Tabs + Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-[#E8EAF2]">
          <div className="flex gap-1 bg-[#F5F6FA] rounded-xl p-1 shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setStatusFilter("All"); setSearch(""); }}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                  activeTab === tab.id
                    ? "bg-white text-[#0F1117] shadow-sm"
                    : "text-[#6B7280] hover:text-[#0F1117]"
                )}
              >
                {tab.label}
                <span className={cn(
                  "text-[11px] font-bold px-1.5 py-0.5 rounded-full",
                  activeTab === tab.id
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-[#E8EAF2] text-[#8B8FA8]"
                )}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8B8FA8]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={activeTab === "purchase" ? "Search PO, vendor, product…" : "Search order, customer, product…"}
                className="w-full pl-8 pr-3 py-2 text-sm border border-[#E8EAF2] rounded-xl focus:outline-none focus:border-indigo-300 bg-[#F5F6FA]"
              />
            </div>
            {activeTab !== "pending" && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-sm border border-[#E8EAF2] rounded-xl px-3 py-2 bg-[#F5F6FA] text-[#0F1117] focus:outline-none focus:border-indigo-300 cursor-pointer"
              >
                {currentStatuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            )}
          </div>
        </div>

        {activeTab === "sale"     && <SaleOrdersTable     rows={filteredSOs} />}
        {activeTab === "purchase" && <PurchaseOrdersTable rows={filteredPOs} />}
        {activeTab === "pending"  && <PendingTable        items={pendingItems} search={search} />}
      </DataCard>
    </div>
  );
}

/* ─── Sale Orders Table ──────────────────────────────────────────────────────── */
function SaleOrdersTable({ rows }: { rows: Order[] }) {
  const router = useRouter();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E8EAF2]">
            {["Order ID", "Customer", "Items", "Total", "Paid", "Payment", "Status", "Date"].map((h, i) => (
              <th key={h} className={cn(
                "py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider",
                i === 0 ? "text-left px-5" : i < 3 ? "text-left px-4" : i < 5 ? "text-right px-4" : "text-left px-4",
                i === 7 && "px-5"
              )}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F5F6FA]">
          {rows.length === 0 ? (
            <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-[#8B8FA8]">No orders found</td></tr>
          ) : rows.map((order) => {
            const cust = customerMap[order.customerId];
            return (
              <tr key={order.id} onClick={() => router.push(`/orders/${order.id}`)} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer">
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <span className="text-xs font-bold text-indigo-600">{order.id}</span>
                </td>
                <td className="px-4 py-3.5 max-w-[160px]">
                  <p className="text-xs font-semibold text-[#0F1117] truncate">{cust?.name ?? "—"}</p>
                  <p className="text-[10px] text-[#8B8FA8]">{cust?.city}</p>
                </td>
                <td className="px-4 py-3.5 max-w-[200px]">
                  <p className="text-xs text-[#0F1117] truncate">{order.items.map((i) => i.product).join(", ")}</p>
                  <p className="text-[10px] text-[#8B8FA8]">
                    {order.items.length} item{order.items.length > 1 ? "s" : ""} · {order.items.reduce((s, i) => s + i.quantity, 0)} units
                  </p>
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap text-xs font-semibold text-[#0F1117]">
                  ₹{(order.total / 100000).toFixed(2)}L
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap text-xs text-[#6B7280]">
                  ₹{(order.amountPaid / 1000).toFixed(0)}K
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <StatusBadge label={order.paymentStatus} cfg={paymentStatusConfig[order.paymentStatus]} />
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <StatusBadge label={order.status} cfg={orderStatusConfig[order.status]} />
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-xs text-[#8B8FA8]">{fmtDate(order.date)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Purchase Orders Table ──────────────────────────────────────────────────── */
function PurchaseOrdersTable({ rows }: { rows: PurchaseOrder[] }) {
  const router = useRouter();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E8EAF2]">
            {["PO ID", "Vendor", "Items", "Total", "Paid", "Payment", "Status", "Expected By"].map((h, i) => (
              <th key={h} className={cn(
                "py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider",
                i === 0 ? "text-left px-5" : i < 3 ? "text-left px-4" : i < 5 ? "text-right px-4" : "text-left px-4",
                i === 7 && "px-5"
              )}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F5F6FA]">
          {rows.length === 0 ? (
            <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-[#8B8FA8]">No purchase orders found</td></tr>
          ) : rows.map((po) => (
            <tr key={po.id} onClick={() => router.push(`/orders/${po.id}`)} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer">
              <td className="px-5 py-3.5 whitespace-nowrap">
                <span className="text-xs font-bold text-teal-600">{po.id}</span>
              </td>
              <td className="px-4 py-3.5 max-w-[160px]">
                <p className="text-xs font-semibold text-[#0F1117] truncate">{po.vendorName}</p>
                <p className="text-[10px] text-[#8B8FA8]">{po.vendorCity}</p>
              </td>
              <td className="px-4 py-3.5 max-w-[200px]">
                <p className="text-xs text-[#0F1117] truncate">{po.items.map((i) => i.product).join(", ")}</p>
                <p className="text-[10px] text-[#8B8FA8]">
                  {po.items.length} item{po.items.length > 1 ? "s" : ""} · {po.items.reduce((s, i) => s + i.quantity, 0)} units
                </p>
              </td>
              <td className="px-4 py-3.5 text-right whitespace-nowrap text-xs font-semibold text-[#0F1117]">
                ₹{(po.total / 100000).toFixed(2)}L
              </td>
              <td className="px-4 py-3.5 text-right whitespace-nowrap text-xs text-[#6B7280]">
                ₹{(po.amountPaid / 1000).toFixed(0)}K
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">
                <StatusBadge label={po.paymentStatus} cfg={paymentStatusConfig[po.paymentStatus]} />
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">
                <StatusBadge label={po.status} cfg={poStatusConfig[po.status]} />
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap text-xs text-[#8B8FA8]">{fmtDate(po.expectedDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Pending Table ──────────────────────────────────────────────────────────── */
function PendingTable({ items, search }: { items: PendingItem[]; search: string }) {
  const router = useRouter();
  const filtered = useMemo(() => {
    if (!search) return items;
    const q = search.toLowerCase();
    return items.filter((item) => {
      if (item.kind === "SO") {
        const c = customerMap[(item as Order).customerId];
        return item.id.toLowerCase().includes(q) ||
          (c?.name ?? "").toLowerCase().includes(q) ||
          item.items.some((i) => i.product.toLowerCase().includes(q));
      }
      const po = item as PurchaseOrder;
      return item.id.toLowerCase().includes(q) ||
        po.vendorName.toLowerCase().includes(q) ||
        item.items.some((i) => i.product.toLowerCase().includes(q));
    });
  }, [items, search]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E8EAF2]">
            {["Order ID", "Type", "Customer / Vendor", "Items", "Total", "Payment", "Status", "Date"].map((h, i) => (
              <th key={h} className={cn(
                "py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider",
                i === 0 ? "text-left px-5" : i === 4 ? "text-right px-4" : "text-left px-4",
                i === 7 && "px-5"
              )}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F5F6FA]">
          {filtered.length === 0 ? (
            <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-[#8B8FA8]">No pending orders</td></tr>
          ) : filtered.map((item) => {
            const isSO  = item.kind === "SO";
            const cust  = isSO ? customerMap[(item as Order).customerId] : null;
            const po    = !isSO ? (item as PurchaseOrder) : null;
            const cfg   = isSO
              ? orderStatusConfig[item.status]
              : poStatusConfig[item.status];
            return (
              <tr key={item.id} onClick={() => router.push(`/orders/${item.id}`)} className="hover:bg-[#F5F6FA] transition-colors cursor-pointer">
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <span className={cn("text-xs font-bold", isSO ? "text-indigo-600" : "text-teal-600")}>{item.id}</span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className={cn(
                    "inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md border",
                    isSO ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-teal-50 text-teal-700 border-teal-200"
                  )}>
                    {isSO ? "Sale" : "Purchase"}
                  </span>
                </td>
                <td className="px-4 py-3.5 max-w-[160px]">
                  <p className="text-xs font-semibold text-[#0F1117] truncate">
                    {isSO ? (cust?.name ?? "—") : po?.vendorName}
                  </p>
                  <p className="text-[10px] text-[#8B8FA8]">{isSO ? cust?.city : po?.vendorCity}</p>
                </td>
                <td className="px-4 py-3.5 max-w-[180px]">
                  <p className="text-xs text-[#0F1117] truncate">{item.items.map((i) => i.product).join(", ")}</p>
                  <p className="text-[10px] text-[#8B8FA8]">{item.items.reduce((s, i) => s + i.quantity, 0)} units</p>
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap text-xs font-semibold text-[#0F1117]">
                  ₹{(item.total / 100000).toFixed(2)}L
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <StatusBadge label={item.paymentStatus} cfg={paymentStatusConfig[item.paymentStatus]} />
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {cfg && <StatusBadge label={item.status} cfg={cfg} />}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-xs text-[#8B8FA8]">{fmtDate(item.date)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
