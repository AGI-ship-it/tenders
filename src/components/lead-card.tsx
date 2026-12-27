import { cn } from "@/lib/utils";

/**
 * One lead as a tappable card: the phone version of a row in the pipeline, approval register and HoD tracker, where a
 * table's columns would not fit. Same facts, stacked: ID and status, title and client, then the date and one more fact.
 */
export function LeadCard({
  id,
  status,
  title,
  subtitle,
  start,
  end,
  pending,
  highlight,
  onOpen,
}: {
  id: React.ReactNode;
  status: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
  start: React.ReactNode;
  end?: React.ReactNode;
  /** Waiting for a decision: the same warm tint as the table row. */
  pending?: boolean;
  highlight?: boolean;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        data-lead-row
        onClick={onOpen}
        className={cn(
          "block w-full px-4 py-3.5 text-left text-sm transition-colors active:bg-muted/50",
          pending && "bg-amber-50/40",
          highlight && "bg-primary/[0.035] shadow-[inset_2px_0_0_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        )}
      >
        <span className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-xs text-muted-foreground tabular-nums">{id}</span>
          <span className="shrink-0">{status}</span>
        </span>
        <span className="mt-1.5 block truncate font-medium">{title}</span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{subtitle}</span>
        <span className="mt-2.5 flex items-center justify-between gap-3 text-xs">
          <span className="min-w-0 truncate">{start}</span>
          {end && <span className="flex shrink-0 items-center gap-1.5 text-muted-foreground">{end}</span>}
        </span>
      </button>
    </li>
  );
}
