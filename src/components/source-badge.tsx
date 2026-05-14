import { cn } from "@/lib/utils";
import type { LeadSource } from "@/lib/types";

const sourceConfig: Record<LeadSource, { label: string; bg: string; text: string; dot: string }> = {
  IndiaMart:  { label: "IndiaMart",  bg: "bg-orange-50",  text: "text-orange-700", dot: "bg-orange-400" },
  TradeIndia: { label: "TradeIndia", bg: "bg-teal-50",    text: "text-teal-700",   dot: "bg-teal-400"   },
  WhatsApp:   { label: "WhatsApp",   bg: "bg-green-50",   text: "text-green-700",  dot: "bg-green-500"  },
  Website:    { label: "Website",    bg: "bg-blue-50",    text: "text-blue-700",   dot: "bg-blue-400"   },
  "Walk-in":  { label: "Walk-in",    bg: "bg-slate-100",  text: "text-slate-700",  dot: "bg-slate-400"  },
  "Busy ERP":           { label: "Busy ERP",    bg: "bg-cyan-50",    text: "text-cyan-700",    dot: "bg-cyan-500"    },
  "Google Ads":         { label: "Google Ads",  bg: "bg-violet-50",  text: "text-violet-700",  dot: "bg-violet-500"  },
  "Facebook/Instagram": { label: "FB/Instagram", bg: "bg-pink-50",    text: "text-pink-700",    dot: "bg-pink-500"    },
};

interface SourceBadgeProps {
  source: LeadSource;
  className?: string;
  size?: "sm" | "md";
}

export function SourceBadge({ source, className, size = "md" }: SourceBadgeProps) {
  const cfg = sourceConfig[source];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-semibold rounded-full",
        cfg.bg,
        cfg.text,
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1",
        className
      )}
    >
      <span className={cn("rounded-full shrink-0", cfg.dot, size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2")} />
      {cfg.label}
    </span>
  );
}
