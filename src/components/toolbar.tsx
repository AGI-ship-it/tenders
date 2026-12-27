"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared work-screen toolbar, used by the Inbox and the Lead pipeline so they read the same:
 * a title with icon tools on the left (sort, filter, search) and actions on the right, then a row of status chips.
 */
export function Toolbar({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex h-16 shrink-0 items-center gap-1 border-b border-black/[0.05] bg-card px-4 sm:px-6 dark:border-white/[0.06]">
      <h2 className="mr-3 text-lg font-bold tracking-tight whitespace-nowrap">{title}</h2>
      {children}
    </div>
  );
}

/** A search icon that opens into a field; Esc or clearing closes it again. Stays open while it holds text. */
export function ToolbarSearch({
  value,
  onChange,
  placeholder = "Search",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => {
    onChange("");
    setOpen(false);
  };
  return (
    <AnimatePresence initial={false}>
      {open || value ? (
        <motion.label
          key="search"
          initial={{ width: 36, opacity: 0 }}
          animate={{ width: 260, opacity: 1 }}
          exit={{ width: 36, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex h-9 min-w-0 items-center gap-2 overflow-hidden rounded-full bg-muted/70 px-3 focus-within:ring-2 focus-within:ring-primary/25"
        >
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => !value && setOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && close()}
            placeholder={placeholder}
            aria-label={placeholder}
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/70"
          />
          {value && (
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={close}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </motion.label>
      ) : (
        <button
          key="search-icon"
          onClick={() => setOpen(true)}
          aria-label={placeholder}
          title="Search"
          className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Search className="size-[18px]" />
        </button>
      )}
    </AnimatePresence>
  );
}

export interface StatusChip<K extends string> {
  key: K;
  label: string;
  icon: LucideIcon;
  count: number;
}

/** Light dashed status chips with an icon and count; the selected one turns solid white with a soft shadow. */
export function StatusChips<K extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: StatusChip<K>[];
  value: K;
  onChange: (k: K) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex shrink-0 gap-2 overflow-x-auto border-b [scrollbar-width:none] md:flex-wrap border-black/[0.05] bg-card px-4 py-3 sm:px-6 dark:border-white/[0.06]"
    >
      {items.map((f) => {
        const active = value === f.key;
        const Icon = f.icon;
        return (
          <button
            key={f.key}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(f.key)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm whitespace-nowrap transition-all",
              active
                ? "border-transparent bg-card font-semibold text-foreground shadow-[0_1px_2px_rgb(16_24_40/0.06),0_2px_8px_-2px_rgb(16_24_40/0.08)] ring-1 ring-black/[0.08] dark:ring-white/15"
                : "border-dashed border-black/[0.12] text-muted-foreground hover:border-black/20 hover:text-foreground dark:border-white/15",
            )}
          >
            <Icon className={cn("size-4", active && "text-primary")} />
            {f.label}
            <span
              className={cn("tabular text-[13px] font-normal", active ? "text-muted-foreground" : "text-muted-foreground/70")}
            >
              {f.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Shown when search or filters leave nothing: a small illustration (a magnifier over faded cards, in the brand
 * purples), what happened in plain words, and one-click ways back.
 */
export function EmptySearch({
  query,
  noun,
  actions,
  className,
}: {
  /** The search text, quoted in the heading when there is one. */
  query?: string;
  /** What the list holds, e.g. "drafts" or "leads". */
  noun: string;
  /** Ways back, e.g. Clear search / Clear filters; only the ones that apply. */
  actions: { label: string; onClick: () => void }[];
  className?: string;
}) {
  const q = query?.trim();
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      <EmptyArt icon={Search} />
      <p className="mt-4 max-w-sm text-sm font-semibold text-foreground">
        {q ? (
          <>
            No {noun} match <span className="text-primary">“{q}”</span>
          </>
        ) : (
          <>No {noun} match these filters</>
        )}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {q
          ? "Check the spelling, or try a tender number, client or location."
          : "Try removing a filter or choosing another status."}
      </p>
      {actions.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {actions.map((a, i) => (
            <button
              key={a.label}
              onClick={a.onClick}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                i === 0
                  ? "bg-primary text-primary-foreground hover:bg-primary/85"
                  : "bg-card text-primary ring-1 ring-primary/25 hover:bg-secondary",
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * An empty list in the same visual language as EmptySearch, e.g. no leads created yet:
 * the illustration carries the status icon instead of the magnifier.
 */
export function EmptyState({
  icon,
  title,
  hint,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      <EmptyArt icon={icon} />
      <p className="mt-4 max-w-sm text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">{hint}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 rounded-full bg-card px-3.5 py-1.5 text-xs font-semibold text-primary ring-1 ring-primary/25 transition-colors hover:bg-secondary"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

/** Two faded result cards with an icon badge drifting over them. */
function EmptyArt({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div aria-hidden className="relative h-24 w-32">
      <div className="absolute inset-x-3 top-2 h-12 rotate-[-6deg] rounded-xl bg-secondary ring-1 ring-primary/10" />
      <div className="absolute inset-x-1 top-6 flex h-14 flex-col justify-center gap-1.5 rounded-xl bg-card px-3 shadow-soft ring-1 ring-black/[0.05] dark:ring-white/10">
        <span className="h-1.5 w-16 rounded-full bg-primary/20" />
        <span className="h-1.5 w-10 rounded-full bg-muted-foreground/15" />
        <span className="h-1.5 w-20 rounded-full bg-muted-foreground/10" />
      </div>
      <motion.div
        className="absolute -right-1 -bottom-1 grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_-6px_color-mix(in_oklch,var(--primary)_60%,transparent)]"
        animate={{ x: [0, -6, 0], y: [0, -4, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Icon className="size-5" strokeWidth={2.5} />
      </motion.div>
      <span className="absolute top-0 -left-1 size-2 rounded-full bg-magenta/60" />
      <span className="absolute top-8 -right-3 size-1.5 rounded-full bg-primary/30" />
    </div>
  );
}
