import { cn } from "@/lib/utils";

interface DataCardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerRight?: React.ReactNode;
  noPadding?: boolean;
}

export function DataCard({
  title,
  description,
  children,
  className,
  headerRight,
  noPadding,
}: DataCardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-[#E8EAF2] card-shadow",
        className
      )}
    >
      {(title || headerRight) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8EAF2]">
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-[#0F1117]">{title}</h3>
            )}
            {description && (
              <p className="text-xs text-[#8B8FA8] mt-0.5">{description}</p>
            )}
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className={cn(!noPadding && "p-5")}>{children}</div>
    </div>
  );
}
