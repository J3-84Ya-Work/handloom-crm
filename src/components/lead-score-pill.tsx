import { cn } from "@/lib/utils";
import type { AIScore } from "@/lib/mock-data";
import { Flame, Thermometer, Snowflake } from "lucide-react";

const scoreConfig: Record<AIScore, {
  bg: string; text: string; border: string; icon: React.ReactNode; label: string;
}> = {
  Hot:  {
    bg: "bg-rose-50",   text: "text-rose-700",  border: "border-rose-200",
    icon: <Flame className="h-3 w-3" />, label: "Hot"
  },
  Warm: {
    bg: "bg-amber-50",  text: "text-amber-700", border: "border-amber-200",
    icon: <Thermometer className="h-3 w-3" />, label: "Warm"
  },
  Cold: {
    bg: "bg-sky-50",    text: "text-sky-700",   border: "border-sky-200",
    icon: <Snowflake className="h-3 w-3" />, label: "Cold"
  },
};

interface LeadScorePillProps {
  score: AIScore;
  className?: string;
  showPulse?: boolean;
}

export function LeadScorePill({ score, className, showPulse }: LeadScorePillProps) {
  const cfg = scoreConfig[score];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border",
        cfg.bg, cfg.text, cfg.border, className
      )}
    >
      {showPulse && score === "Hot" && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
        </span>
      )}
      {(!showPulse || score !== "Hot") && cfg.icon}
      {cfg.label}
    </span>
  );
}
