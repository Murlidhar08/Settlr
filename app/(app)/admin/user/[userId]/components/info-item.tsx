import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function InfoItem({
  icon: Icon,
  label,
  value,
  highlight,
  mono,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: ReactNode;
  highlight?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-6 py-3.5">
      <dt className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground shrink-0">
        <Icon className="size-4 text-muted-foreground" strokeWidth={1.5} />
        <span>{label}</span>
      </dt>
      <dd
        className={cn(
          "text-sm sm:text-right min-w-0 truncate",
          mono && "font-mono tabular-nums",
          highlight ? "font-medium text-primary" : "text-foreground"
        )}
      >
        {value}
      </dd>
    </div>
  );
}
