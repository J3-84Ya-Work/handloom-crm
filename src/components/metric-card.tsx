"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";

interface SparkPoint { v: number }

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: number;
  trendLabel?: string;
  icon: React.ReactNode;
  iconBg: string;
  sparkData?: SparkPoint[];
  sparkColor?: string;
  href?: string;
  className?: string;
}

export function MetricCard({
  title, value, subtitle, trend, trendLabel,
  icon, iconBg, sparkData, sparkColor = "#6366F1",
  href, className,
}: MetricCardProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const hasTrend = trend !== undefined;
  const isUp   = (trend ?? 0) > 0;
  const isFlat = trend === 0;

  const content = (
    <div className={cn(
      "bg-white rounded-2xl border border-[#E8EAF2] p-5 card-shadow flex flex-col gap-4",
      href && "cursor-pointer card-hover hover:border-indigo-200 transition-colors",
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-xs font-semibold text-[#8B8FA8] uppercase tracking-wider">{title}</span>
          <span className="text-2xl font-extrabold text-[#0F1117] tracking-tight">{value}</span>
          {subtitle && <span className="text-xs text-[#8B8FA8] truncate">{subtitle}</span>}
        </div>
        <div className={cn("flex-shrink-0 p-2.5 rounded-xl", iconBg)}>{icon}</div>
      </div>

      <div className="flex items-end justify-between gap-2">
        {hasTrend && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
            isFlat ? "text-[#8B8FA8] bg-[#F5F6FA]"
            : isUp  ? "text-emerald-700 bg-emerald-50"
                    : "text-rose-700 bg-rose-50"
          )}>
            {isFlat ? <Minus className="h-3 w-3" /> : isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>{isFlat ? "No change" : `${Math.abs(trend ?? 0)}%`}</span>
            {trendLabel && <span className="font-normal text-[#8B8FA8]">{trendLabel}</span>}
          </div>
        )}
        {sparkData && sparkData.length > 0 && mounted && (
          <div className="flex-1 h-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkData}>
                <Tooltip contentStyle={{ display: "none" }} cursor={false} />
                <Line type="monotone" dataKey="v" stroke={sparkColor} strokeWidth={2} dot={false} activeDot={{ r: 3, fill: sparkColor }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
