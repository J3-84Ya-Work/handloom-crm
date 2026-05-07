import { cn } from "@/lib/utils";
import { Phone, MessageCircle, ShoppingBag, UserPlus, FileText, Star } from "lucide-react";

export interface TimelineEvent {
  id: string;
  type: "call" | "whatsapp" | "order" | "lead" | "note" | "enquiry";
  title: string;
  description: string;
  time: string;
  meta?: string;
  source?: string;
}

const typeConfig = {
  call:     { icon: Phone,          bg: "bg-indigo-100",  iconColor: "text-indigo-600",  border: "border-indigo-200" },
  whatsapp: { icon: MessageCircle,  bg: "bg-emerald-100", iconColor: "text-emerald-600", border: "border-emerald-200"},
  order:    { icon: ShoppingBag,    bg: "bg-amber-100",   iconColor: "text-amber-600",   border: "border-amber-200"  },
  lead:     { icon: UserPlus,       bg: "bg-sky-100",     iconColor: "text-sky-600",     border: "border-sky-200"    },
  note:     { icon: FileText,       bg: "bg-slate-100",   iconColor: "text-slate-600",   border: "border-slate-200"  },
  enquiry:  { icon: Star,           bg: "bg-purple-100",  iconColor: "text-purple-600",  border: "border-purple-200" },
};

interface ActivityTimelineProps {
  events: TimelineEvent[];
  className?: string;
  maxItems?: number;
}

export function ActivityTimeline({ events, className, maxItems }: ActivityTimelineProps) {
  const displayed = maxItems ? events.slice(0, maxItems) : events;

  return (
    <div className={cn("relative", className)}>
      {/* Vertical line */}
      <div className="absolute left-5 top-0 bottom-0 w-px bg-[#E8EAF2]" />

      <div className="flex flex-col gap-4">
        {displayed.map((event, i) => {
          const cfg = typeConfig[event.type];
          const Icon = cfg.icon;
          return (
            <div key={event.id} className="relative flex gap-4 pl-1">
              {/* Icon bubble */}
              <div
                className={cn(
                  "relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shrink-0 shadow-sm",
                  cfg.bg
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", cfg.iconColor)} />
              </div>

              {/* Content */}
              <div className={cn(
                "flex-1 bg-white rounded-xl border border-[#E8EAF2] px-3.5 py-3 card-shadow",
                i === 0 && "ring-1 ring-indigo-100"
              )}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F1117] leading-snug">{event.title}</p>
                    <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">{event.description}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] text-[#8B8FA8] whitespace-nowrap">{event.time}</span>
                    {event.source && (
                      <span className="text-[10px] font-medium text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-full">
                        {event.source}
                      </span>
                    )}
                  </div>
                </div>
                {event.meta && (
                  <div className="mt-1.5 text-[10px] font-medium text-[#8B8FA8] bg-[#F5F6FA] px-2 py-1 rounded-lg inline-block">
                    {event.meta}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
