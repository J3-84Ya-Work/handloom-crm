"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ChevronDown, ChevronUp, ArrowRight, AlertTriangle, TrendingUp, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AIInsight {
  type: "critical" | "opportunity" | "suggestion";
  title: string;
  description: string;
  action?: string;
  actionHref?: string;
}

interface AIInsightPanelProps {
  insights: AIInsight[];
  title?: string;
  className?: string;
  defaultOpen?: boolean;
}

const typeConfig = {
  critical: {
    icon:       AlertTriangle,
    label:      "Critical",
    pill:       "bg-rose-50 text-rose-700 border border-rose-100",
    iconBg:     "bg-rose-50",
    iconColor:  "text-rose-500",
    linkColor:  "text-rose-600 hover:text-rose-700",
  },
  opportunity: {
    icon:       TrendingUp,
    label:      "Opportunity",
    pill:       "bg-emerald-50 text-emerald-700 border border-emerald-100",
    iconBg:     "bg-emerald-50",
    iconColor:  "text-emerald-500",
    linkColor:  "text-emerald-600 hover:text-emerald-700",
  },
  suggestion: {
    icon:       Lightbulb,
    label:      "Tip",
    pill:       "bg-amber-50 text-amber-700 border border-amber-100",
    iconBg:     "bg-amber-50",
    iconColor:  "text-amber-500",
    linkColor:  "text-amber-600 hover:text-amber-700",
  },
} as const;

export function AIInsightPanel({
  insights,
  title = "AI Insights",
  className,
  defaultOpen = true,
}: AIInsightPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const criticalCount = insights.filter((i) => i.type === "critical").length;

  return (
    <div className={cn("rounded-2xl border border-[#E8EAF2] bg-white card-shadow overflow-hidden", className)}>
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#F9FAFC] transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          </div>
          <span className="text-sm font-semibold text-[#0F1117]">{title}</span>
          {criticalCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] font-semibold bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 inline-block" />
              {criticalCount} critical
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8B8FA8]">{insights.length} insight{insights.length !== 1 ? "s" : ""}</span>
          {open ? <ChevronUp className="h-4 w-4 text-[#C4C7D4]" /> : <ChevronDown className="h-4 w-4 text-[#C4C7D4]" />}
        </div>
      </button>

      {/* Insights */}
      {open && (
        <div className="border-t border-[#F0F1F8]">
          {insights.map((insight, i) => {
            const cfg  = typeConfig[insight.type];
            const Icon = cfg.icon;
            return (
              <div
                key={i}
                className={cn(
                  "flex gap-3 px-5 py-3.5 hover:bg-[#F9FAFC] transition-colors",
                  i < insights.length - 1 && "border-b border-[#F0F1F8]"
                )}
              >
                {/* Icon */}
                <div className={cn("h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5", cfg.iconBg)}>
                  <Icon className={cn("h-3.5 w-3.5", cfg.iconColor)} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn("text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded", cfg.pill)}>
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#0F1117] leading-snug">{insight.title}</p>
                  <p className="text-[11px] text-[#8B8FA8] mt-0.5 leading-relaxed">{insight.description}</p>
                  {insight.action && (
                    insight.actionHref ? (
                      <Link
                        href={insight.actionHref}
                        className={cn("mt-1.5 inline-flex items-center gap-1 text-xs font-semibold transition-all hover:gap-2", cfg.linkColor)}
                      >
                        {insight.action} <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <button className={cn("mt-1.5 inline-flex items-center gap-1 text-xs font-semibold transition-all hover:gap-2", cfg.linkColor)}>
                        {insight.action} <ArrowRight className="h-3 w-3" />
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
