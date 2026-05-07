import { cn } from "@/lib/utils";
import type { CustomerSegment } from "@/lib/mock-data";

const segmentConfig: Record<CustomerSegment, { bg: string; text: string; border: string }> = {
  "High Value": { bg: "bg-indigo-50",  text: "text-indigo-700", border: "border-indigo-200" },
  Repeat:       { bg: "bg-emerald-50", text: "text-emerald-700",border: "border-emerald-200"},
  Warm:         { bg: "bg-amber-50",   text: "text-amber-700",  border: "border-amber-200"  },
  New:          { bg: "bg-sky-50",     text: "text-sky-700",    border: "border-sky-200"    },
  Dormant:      { bg: "bg-slate-100",  text: "text-slate-600",  border: "border-slate-200"  },
};

interface SegmentBadgeProps {
  segment: CustomerSegment;
  className?: string;
}

export function SegmentBadge({ segment, className }: SegmentBadgeProps) {
  const cfg = segmentConfig[segment];
  return (
    <span
      className={cn(
        "inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md border whitespace-nowrap",
        cfg.bg,
        cfg.text,
        cfg.border,
        className
      )}
    >
      {segment}
    </span>
  );
}
