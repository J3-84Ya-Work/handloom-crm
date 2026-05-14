import { cn } from "@/lib/utils";
import type { CustomerSegment } from "@/lib/types";

const segmentConfig: Record<CustomerSegment, { bg: string; text: string; border: string }> = {
  "High Value": { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-200"  },
  "Frequent":   { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "Seasonal":   { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200"   },
  "New":        { bg: "bg-sky-50",     text: "text-sky-700",     border: "border-sky-200"     },
  "Lost":       { bg: "bg-rose-50",    text: "text-rose-700",    border: "border-rose-200"    },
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
