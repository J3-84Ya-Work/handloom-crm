"use client";

import { use } from "react";
import Link from "next/link";
import {
  ArrowLeft, Package, ShoppingBag, CreditCard, CheckCircle2,
  Clock, Truck, XCircle, MapPin, Building2, Phone, Calendar,
  FileText, AlertCircle, IndianRupee,
} from "lucide-react";
import { DataCard } from "@/components/data-card";
import { orders, purchaseOrders, customers } from "@/lib/mock-data";
import type { Order, PurchaseOrder } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/* ─── Helpers ─────────────────────────────────────────────────────────────────── */
function fmt(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

/* ─── Badge configs ───────────────────────────────────────────────────────────── */
const orderStatusCfg: Record<string, { bg: string; text: string; border: string; Icon: React.ElementType }> = {
  Pending:    { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200",   Icon: Clock        },
  Confirmed:  { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200",    Icon: CheckCircle2 },
  Dispatched: { bg: "bg-violet-50",  text: "text-violet-700",  border: "border-violet-200",  Icon: Truck        },
  Delivered:  { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", Icon: CheckCircle2 },
  Cancelled:  { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200",    Icon: XCircle      },
};

const poStatusCfg: Record<string, { bg: string; text: string; border: string; Icon: React.ElementType }> = {
  Draft:     { bg: "bg-slate-50",   text: "text-slate-600",   border: "border-slate-200",   Icon: FileText     },
  Sent:      { bg: "bg-sky-50",     text: "text-sky-700",     border: "border-sky-200",     Icon: Clock        },
  Confirmed: { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-200",  Icon: CheckCircle2 },
  Received:  { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", Icon: CheckCircle2 },
  Cancelled: { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200",    Icon: XCircle      },
};

const paymentCfg: Record<string, { bg: string; text: string; border: string }> = {
  Pending: { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200"    },
  Partial: { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200"   },
  Paid:    { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
};

function Badge({ label, cfg }: { label: string; cfg: { bg: string; text: string; border: string; Icon?: React.ElementType } }) {
  const Icon = cfg.Icon;
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border",
      cfg.bg, cfg.text, cfg.border
    )}>
      {Icon && <Icon className="h-3 w-3" />}
      {label}
    </span>
  );
}

/* ─── Timeline step data ──────────────────────────────────────────────────────── */
const soSteps = ["Order Placed", "Confirmed", "Dispatched", "Delivered"];
const poSteps = ["Draft", "Sent to Vendor", "Confirmed", "Received"];

function getSoStepIndex(status: string) {
  return { Pending: 0, Confirmed: 1, Dispatched: 2, Delivered: 3, Cancelled: -1 }[status] ?? 0;
}
function getPoStepIndex(status: string) {
  return { Draft: 0, Sent: 1, Confirmed: 2, Received: 3, Cancelled: -1 }[status] ?? 0;
}

function ProgressTracker({ steps, current, cancelled }: { steps: string[]; current: number; cancelled: boolean }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => {
        const done    = !cancelled && i <= current;
        const active  = !cancelled && i === current;
        const isLast  = i === steps.length - 1;
        return (
          <div key={step} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div className={cn(
                "h-7 w-7 rounded-full flex items-center justify-center border-2 transition-all",
                cancelled     ? "border-[#E8EAF2] bg-[#F5F6FA]"
                : done && active ? "border-indigo-600 bg-indigo-600"
                : done        ? "border-emerald-500 bg-emerald-500"
                              : "border-[#E8EAF2] bg-white"
              )}>
                {cancelled ? (
                  <div className="h-2 w-2 rounded-full bg-[#D1D5DB]" />
                ) : done && !active ? (
                  <CheckCircle2 className="h-4 w-4 text-white" />
                ) : active ? (
                  <div className="h-2.5 w-2.5 rounded-full bg-white" />
                ) : (
                  <div className="h-2 w-2 rounded-full bg-[#D1D5DB]" />
                )}
              </div>
              <span className={cn(
                "text-[10px] font-medium text-center whitespace-nowrap",
                cancelled     ? "text-[#D1D5DB]"
                : active      ? "text-indigo-700 font-semibold"
                : done        ? "text-emerald-700"
                              : "text-[#9CA3AF]"
              )}>
                {step}
              </span>
            </div>
            {!isLast && (
              <div className={cn(
                "flex-1 h-0.5 mx-1 mb-4",
                cancelled    ? "bg-[#F5F6FA]"
                : i < current ? "bg-emerald-400"
                              : "bg-[#E8EAF2]"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────────── */
export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isPO   = id.startsWith("PO");

  if (isPO) {
    const po = purchaseOrders.find((p) => p.id === id);
    if (!po) return <NotFound id={id} />;
    return <PODetail po={po} />;
  }

  const order    = orders.find((o) => o.id === id);
  const customer = order ? customers.find((c) => c.id === order.customerId) : null;
  if (!order) return <NotFound id={id} />;
  return <SODetail order={order} customerName={customer?.name ?? "Unknown"} customerCity={customer?.city} customerPhone={customer?.phone} />;
}

/* ─── Sale Order Detail ───────────────────────────────────────────────────────── */
function SODetail({ order, customerName, customerCity, customerPhone }: {
  order: Order;
  customerName: string;
  customerCity?: string;
  customerPhone?: string;
}) {
  const stepIdx   = getSoStepIndex(order.status);
  const cancelled = order.status === "Cancelled";
  const balance   = order.total - order.amountPaid;
  const statusCfg = orderStatusCfg[order.status] ?? orderStatusCfg.Pending;
  const payCfg    = paymentCfg[order.paymentStatus];
  const customerId = Object.entries({ ...order }).find(([k]) => k === "customerId")?.[1] as string;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/orders" className="p-2 rounded-xl border border-[#E8EAF2] bg-white hover:bg-[#F5F6FA] transition-colors shrink-0 mt-0.5">
          <ArrowLeft className="h-4 w-4 text-[#6B7280]" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-[#0F1117] tracking-tight">{order.id}</h1>
            <Badge label={order.status} cfg={statusCfg} />
            <Badge label={order.paymentStatus} cfg={{ ...payCfg }} />
          </div>
          <p className="text-sm text-[#8B8FA8] mt-1">
            Sale Order · {fmtDate(order.date)}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button className="text-sm font-medium text-[#6B7280] border border-[#E8EAF2] rounded-xl px-3.5 py-2 bg-white hover:bg-[#F5F6FA] transition-colors">
            Print Invoice
          </button>
          <button className="text-sm font-semibold text-white bg-indigo-600 rounded-xl px-3.5 py-2 hover:bg-indigo-700 transition-colors">
            Update Status
          </button>
        </div>
      </div>

      {/* Progress Tracker */}
      <DataCard>
        <ProgressTracker steps={soSteps} current={stepIdx} cancelled={cancelled} />
      </DataCard>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Order Total",    value: fmt(order.total),       Icon: IndianRupee, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
          { label: "Amount Paid",    value: fmt(order.amountPaid),  Icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
          { label: "Balance Due",    value: fmt(balance),           Icon: CreditCard,   iconBg: balance > 0 ? "bg-rose-50" : "bg-slate-50", iconColor: balance > 0 ? "text-rose-600" : "text-slate-500" },
          { label: "Total Units",    value: String(order.items.reduce((s, i) => s + i.quantity, 0)), Icon: ShoppingBag, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-[#E8EAF2] p-5 card-shadow flex items-start gap-3">
            <div className={cn("p-2.5 rounded-xl shrink-0", s.iconBg)}>
              <s.Icon className={cn("h-4 w-4", s.iconColor)} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{s.label}</p>
              <p className="text-xl font-extrabold text-[#0F1117] tracking-tight mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Items Table */}
        <div className="lg:col-span-2">
          <DataCard title="Order Items" noPadding>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E8EAF2]">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Product</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Category</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Qty</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Unit Price</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA]">
                {order.items.map((item, i) => (
                  <tr key={i} className="hover:bg-[#F5F6FA] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-[#0F1117]">{item.product}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-[11px] font-medium text-[#6B7280] bg-[#F5F6FA] px-2 py-0.5 rounded-md">{item.category}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280] whitespace-nowrap">{item.quantity.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280] whitespace-nowrap">₹{item.unitPrice.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3.5 text-right text-xs font-semibold text-[#0F1117] whitespace-nowrap">{fmt(item.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#E8EAF2] bg-[#F9FAFC]">
                  <td colSpan={4} className="px-5 py-3 text-right text-xs font-bold text-[#0F1117] uppercase tracking-wider">Grand Total</td>
                  <td className="px-5 py-3 text-right text-sm font-extrabold text-[#0F1117]">{fmt(order.total)}</td>
                </tr>
              </tfoot>
            </table>
          </DataCard>
        </div>

        {/* Right Panel */}
        <div className="flex flex-col gap-4">
          {/* Customer */}
          <DataCard title="Customer">
            <div className="flex flex-col gap-3">
              <Link href={`/customers/${customerId}`} className="flex items-center gap-3 group">
                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-indigo-700">
                    {customerName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F1117] group-hover:text-indigo-600 transition-colors">{customerName}</p>
                  {customerCity && <p className="text-xs text-[#8B8FA8] flex items-center gap-1"><MapPin className="h-3 w-3" />{customerCity}</p>}
                </div>
              </Link>
              {customerPhone && (
                <a href={`tel:${customerPhone}`} className="flex items-center gap-2 text-xs text-[#6B7280] hover:text-indigo-600 transition-colors">
                  <Phone className="h-3.5 w-3.5" />
                  {customerPhone}
                </a>
              )}
            </div>
          </DataCard>

          {/* Payment Summary */}
          <DataCard title="Payment Summary">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#6B7280]">Order Total</span>
                <span className="text-xs font-semibold text-[#0F1117]">{fmt(order.total)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#6B7280]">Amount Paid</span>
                <span className="text-xs font-semibold text-emerald-700">{fmt(order.amountPaid)}</span>
              </div>
              <div className="h-px bg-[#E8EAF2]" />
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-[#0F1117]">Balance Due</span>
                <span className={cn("text-sm font-bold", balance > 0 ? "text-rose-600" : "text-emerald-700")}>
                  {balance > 0 ? fmt(balance) : "Fully Paid"}
                </span>
              </div>
              {order.total > 0 && (
                <div className="mt-2">
                  <div className="h-2 w-full bg-[#F5F6FA] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.min(100, (order.amountPaid / order.total) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-[#8B8FA8] mt-1">
                    {Math.round((order.amountPaid / order.total) * 100)}% paid
                  </p>
                </div>
              )}
            </div>
          </DataCard>

          {/* Order Info */}
          <DataCard title="Order Info">
            <div className="space-y-2.5">
              {[
                { label: "Order Date",   value: fmtDate(order.date) },
                { label: "Order Status", value: order.status },
                { label: "Payment",      value: order.paymentStatus },
                { label: "Items",        value: `${order.items.length} product${order.items.length > 1 ? "s" : ""}` },
                { label: "Total Units",  value: order.items.reduce((s, i) => s + i.quantity, 0).toLocaleString("en-IN") },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-[#8B8FA8]">{label}</span>
                  <span className="text-xs font-semibold text-[#0F1117] text-right">{value}</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      </div>
    </div>
  );
}

/* ─── Purchase Order Detail ───────────────────────────────────────────────────── */
function PODetail({ po }: { po: PurchaseOrder }) {
  const stepIdx   = getPoStepIndex(po.status);
  const cancelled = po.status === "Cancelled";
  const balance   = po.total - po.amountPaid;
  const statusCfg = poStatusCfg[po.status] ?? poStatusCfg.Draft;
  const payCfg    = paymentCfg[po.paymentStatus];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/orders" className="p-2 rounded-xl border border-[#E8EAF2] bg-white hover:bg-[#F5F6FA] transition-colors shrink-0 mt-0.5">
          <ArrowLeft className="h-4 w-4 text-[#6B7280]" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-[#0F1117] tracking-tight">{po.id}</h1>
            <Badge label={po.status} cfg={statusCfg} />
            <Badge label={po.paymentStatus} cfg={{ ...payCfg }} />
          </div>
          <p className="text-sm text-[#8B8FA8] mt-1">
            Purchase Order · {fmtDate(po.date)} · Expected by {fmtDate(po.expectedDate)}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button className="text-sm font-medium text-[#6B7280] border border-[#E8EAF2] rounded-xl px-3.5 py-2 bg-white hover:bg-[#F5F6FA] transition-colors">
            Send to Vendor
          </button>
          <button className="text-sm font-semibold text-white bg-teal-600 rounded-xl px-3.5 py-2 hover:bg-teal-700 transition-colors">
            Update Status
          </button>
        </div>
      </div>

      {/* Progress Tracker */}
      <DataCard>
        <ProgressTracker steps={poSteps} current={stepIdx} cancelled={cancelled} />
      </DataCard>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "PO Total",       value: fmt(po.total),       Icon: IndianRupee,  iconBg: "bg-teal-50",    iconColor: "text-teal-600"    },
          { label: "Amount Paid",    value: fmt(po.amountPaid),  Icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
          { label: "Balance Due",    value: fmt(balance),        Icon: CreditCard,   iconBg: balance > 0 ? "bg-rose-50" : "bg-slate-50", iconColor: balance > 0 ? "text-rose-600" : "text-slate-500" },
          { label: "Total Units",    value: String(po.items.reduce((s, i) => s + i.quantity, 0)), Icon: Package, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-[#E8EAF2] p-5 card-shadow flex items-start gap-3">
            <div className={cn("p-2.5 rounded-xl shrink-0", s.iconBg)}>
              <s.Icon className={cn("h-4 w-4", s.iconColor)} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{s.label}</p>
              <p className="text-xl font-extrabold text-[#0F1117] tracking-tight mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Items Table */}
        <div className="lg:col-span-2">
          <DataCard title="Ordered Items" noPadding>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E8EAF2]">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Product</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Category</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Qty</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Unit Price</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F6FA]">
                {po.items.map((item, i) => (
                  <tr key={i} className="hover:bg-[#F5F6FA] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-[#0F1117]">{item.product}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-[11px] font-medium text-[#6B7280] bg-[#F5F6FA] px-2 py-0.5 rounded-md">{item.category}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280] whitespace-nowrap">{item.quantity.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#6B7280] whitespace-nowrap">₹{item.unitPrice.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3.5 text-right text-xs font-semibold text-[#0F1117] whitespace-nowrap">{fmt(item.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#E8EAF2] bg-[#F9FAFC]">
                  <td colSpan={4} className="px-5 py-3 text-right text-xs font-bold text-[#0F1117] uppercase tracking-wider">Grand Total</td>
                  <td className="px-5 py-3 text-right text-sm font-extrabold text-[#0F1117]">{fmt(po.total)}</td>
                </tr>
              </tfoot>
            </table>
          </DataCard>
        </div>

        {/* Right Panel */}
        <div className="flex flex-col gap-4">
          {/* Vendor */}
          <DataCard title="Vendor">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                  <Building2 className="h-5 w-5 text-teal-700" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F1117]">{po.vendorName}</p>
                  <p className="text-xs text-[#8B8FA8] flex items-center gap-1"><MapPin className="h-3 w-3" />{po.vendorCity}</p>
                </div>
              </div>
              {po.notes && (
                <div className="mt-1 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <p className="text-xs font-semibold text-amber-800 mb-1 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" /> Note
                  </p>
                  <p className="text-xs text-amber-700">{po.notes}</p>
                </div>
              )}
            </div>
          </DataCard>

          {/* Payment Summary */}
          <DataCard title="Payment Summary">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#6B7280]">PO Total</span>
                <span className="text-xs font-semibold text-[#0F1117]">{fmt(po.total)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#6B7280]">Amount Paid</span>
                <span className="text-xs font-semibold text-emerald-700">{fmt(po.amountPaid)}</span>
              </div>
              <div className="h-px bg-[#E8EAF2]" />
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-[#0F1117]">Balance Due</span>
                <span className={cn("text-sm font-bold", balance > 0 ? "text-rose-600" : "text-emerald-700")}>
                  {balance > 0 ? fmt(balance) : "Fully Paid"}
                </span>
              </div>
              {po.total > 0 && (
                <div className="mt-2">
                  <div className="h-2 w-full bg-[#F5F6FA] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.min(100, (po.amountPaid / po.total) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-[#8B8FA8] mt-1">
                    {Math.round((po.amountPaid / po.total) * 100)}% paid
                  </p>
                </div>
              )}
            </div>
          </DataCard>

          {/* PO Info */}
          <DataCard title="PO Details">
            <div className="space-y-2.5">
              {[
                { label: "PO Date",      value: fmtDate(po.date) },
                { label: "Expected By",  value: fmtDate(po.expectedDate) },
                { label: "PO Status",    value: po.status },
                { label: "Payment",      value: po.paymentStatus },
                { label: "Products",     value: `${po.items.length} product${po.items.length > 1 ? "s" : ""}` },
                { label: "Total Units",  value: po.items.reduce((s, i) => s + i.quantity, 0).toLocaleString("en-IN") },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-[#8B8FA8]">{label}</span>
                  <span className="text-xs font-semibold text-[#0F1117] text-right">{value}</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      </div>
    </div>
  );
}

/* ─── Not Found ───────────────────────────────────────────────────────────────── */
function NotFound({ id }: { id: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <FileText className="h-12 w-12 text-[#D1D5DB]" />
      <p className="text-lg font-semibold text-[#0F1117]">Order not found</p>
      <p className="text-sm text-[#8B8FA8]">No order with ID <span className="font-mono">{id}</span></p>
      <Link href="/orders" className="text-sm font-semibold text-indigo-600 hover:underline">← Back to Orders</Link>
    </div>
  );
}
