"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dates are plain "YYYY-MM-DD" strings in local time, so comparisons are simple string compares. */
const pad = (n: number) => String(n).padStart(2, "0");
export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/**
 * Range calendar in the app's design language: one month, Monday first, click a start day then an end day.
 * The days between are tinted while hovering, so the range reads before it is set.
 */
export function RangeCalendar({
  from,
  to,
  onChange,
  className,
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  className?: string;
}) {
  const today = toDay(new Date());
  const [month, setMonth] = useState(() => {
    const d = fromDay(from || to || today);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [hover, setHover] = useState<string | null>(null);

  // Six weeks starting on the Monday on or before the 1st.
  const lead = (month.getDay() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - lead + i));
  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  // While only a start is picked, the hovered day previews the end.
  const end = to || (from && hover && hover >= from ? hover : "");
  const pick = (day: string) => {
    if (!from || to || day < from) onChange(day, "");
    else onChange(from, day);
  };

  return (
    <div className={cn("select-none", className)} onMouseLeave={() => setHover(null)}>
      <div className="mb-1.5 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => shift(-1)}
          className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-[13px] font-semibold">{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => shift(1)}
          className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>
      <div role="grid" className="grid grid-cols-7 gap-y-0.5">
        {days.map((d) => {
          const day = toDay(d);
          const outside = d.getMonth() !== month.getMonth();
          const isStart = day === from;
          const isEnd = day === end;
          const inside = !!from && !!end && day > from && day < end;
          const edge = isStart || isEnd;
          return (
            <span
              key={day}
              className={cn(
                "relative flex h-8 items-center justify-center",
                // The tinted band runs behind the days between start and end.
                (inside || (isStart && end && end !== from) || (isEnd && from && end !== from)) && "bg-primary/[0.08]",
                isStart && end && end !== from && "rounded-l-full",
                isEnd && from && end !== from && "rounded-r-full",
              )}
            >
              <button
                type="button"
                aria-label={d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                aria-pressed={edge}
                onClick={() => pick(day)}
                onMouseEnter={() => setHover(day)}
                className={cn(
                  "tabular grid size-8 place-items-center rounded-full text-[13px] transition-colors",
                  edge
                    ? "bg-primary font-semibold text-primary-foreground"
                    : inside
                      ? "text-primary hover:bg-primary/15"
                      : outside
                        ? "text-muted-foreground/50 hover:bg-muted"
                        : "text-foreground hover:bg-muted",
                  day === today && !edge && "ring-1 ring-primary/40",
                )}
              >
                {d.getDate()}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
