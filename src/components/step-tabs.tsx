"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useDemo } from "@/lib/store";
import { aiPrequalified, inD365 } from "@/lib/scoring";
import { daysSince } from "@/lib/format";
import { cn } from "@/lib/utils";

export const STEP_ROUTES = ["/inbox", "/pipeline", "/approvals"];

/** Days VP Commercial has to decide before a prospect counts as overdue. */
const DECISION_SLA_DAYS = 3;

/**
 * The line between two circles. Steps already passed fill with the purple-to-magenta gradient;
 * small comets glide along it so the journey reads left to right.
 */
function FlowLine({ filled }: { filled: boolean }) {
  return (
    <div aria-hidden className="relative h-[3px] w-4 shrink-0 sm:w-8 lg:w-16 overflow-hidden rounded-full bg-zinc-300/60">
      <motion.span
        className="absolute inset-0 origin-left rounded-full bg-linear-to-r from-primary/80 to-magenta/70"
        initial={false}
        animate={{ scaleX: filled ? 1 : 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
      {[0, 0.6, 1.2].map((delay) => (
        <motion.span
          key={delay}
          className={cn(
            "absolute top-1/2 h-[3px] w-5 -translate-y-1/2 rounded-full bg-linear-to-r from-transparent",
            filled ? "to-white/90" : "to-primary/80",
          )}
          initial={{ left: "-10%" }}
          animate={{ left: "106%" }}
          transition={{
            duration: 1.8,
            delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

/** Counts up to the value on arrival and pops briefly whenever it changes. */
export function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (reduce) return;
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, reduce]);
  return (
    <motion.span
      key={value}
      initial={reduce ? false : { scale: 1.15 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className="inline-block"
    >
      {reduce ? value : shown}
    </motion.span>
  );
}

/**
 * Tender discovery (AI drafts, reviewed and created in D365) → Lead pipeline → Approvals. Each circle shows its key number and opens its screen below.
 */
export function StepTabs() {
  const pathname = usePathname();
  const demo = useDemo();
  const [open, setOpen] = useOpenPreference();
  if (!demo) return null;

  const { tenders } = demo;
  const alerts = tenders.filter((t) => t.status === "Draft").length;
  // Leads exist in D365 only once the Bid Analyst creates them from a draft.
  const leads = tenders.filter(inD365);
  const found = tenders.filter((t) => t.status !== "Not a tender");
  const aiYes = leads.filter(aiPrequalified).length;
  const awaitingList = tenders.filter((t) => t.status === "Awaiting HoD" || t.status === "BD Head review");
  const awaiting = awaitingList.length;
  const decided = leads.filter((t) => t.status === "Opportunity created" || t.status === "Rejected").length;
  const opportunities = tenders.filter((t) => t.status === "Opportunity created").length;
  const overdue = awaitingList.filter((t) => t.approval && daysSince(t.approval.submittedAt) > DECISION_SLA_DAYS).length;
  const ratio = (n: number, d: number) => (d ? n / d : 0);

  const steps = [
    {
      href: "/inbox",
      title: "Tender discovery",
      short: "AI drafts to review",
      action: "AI reads mailboxes · prepares drafts",
      value: alerts,
      unit: "drafts",
      progress: ratio(leads.length, found.length),
      gauge: `${alerts} lead drafts prepared from the connected mailboxes`,
      badge: null,
      who: "AI agent",
    },
    {
      href: "/pipeline",
      title: "Lead pipeline",
      short: "Leads in D365",
      action: "AI pre-qualification",
      value: leads.length,
      unit: "leads",
      progress: ratio(aiYes, leads.length),
      gauge: `${aiYes} of ${leads.length} D365 leads recommended by AI`,
      badge: null,
      who: "AI agent",
    },
    {
      href: "/approvals",
      title: "Approvals",
      short: "Awaiting a decision",
      action: "BD Head decides · HoD if asked",
      value: awaiting,
      unit: "pending",
      progress: ratio(decided, leads.length),
      gauge: `${decided} of ${leads.length} leads decided · ${opportunities} opportunities`,
      badge: overdue ? { text: `${overdue} overdue`, tone: "coral" as const } : null,
      who: "BD Head · HoD",
      verb: "decide",
    },
  ];
  const current = steps.findIndex((x) => pathname.startsWith(x.href));

  const slide = { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const };

  return (
    // One root, so first-time setup can hide it. Folded, the steps read as one slim line; open, as the full circles.
    <div className="dot-grid relative shrink-0 overflow-hidden border-b bg-zinc-50/60 bg-[radial-gradient(70%_140%_at_50%_0%,color-mix(in_oklch,var(--primary)_7%,transparent),transparent_70%)]">
      <AnimatePresence initial={false} mode="wait">
        {open ? (
          <motion.div
            key="full"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={slide}
            className="overflow-hidden px-10 sm:px-12"
          >
            <ol className="mx-auto flex max-w-7xl items-center justify-center gap-1.5 py-4 lg:gap-2 lg:py-6">
              {steps.map((s, i) => {
                const on = pathname.startsWith(s.href);
                return (
                  <li key={s.href} className="contents">
                    <Link
                      href={s.href}
                      data-step-target={s.href}
                      aria-current={on ? "page" : undefined}
                      title={s.gauge}
                      className={cn(
                        "group relative flex min-w-0 shrink-0 flex-col items-center gap-1.5 rounded-2xl p-1.5 sm:flex-row sm:gap-2.5 sm:rounded-full sm:py-1 sm:pr-4 sm:pl-1 lg:gap-3 lg:py-1.5 lg:pr-5 lg:pl-1.5 transition-colors",
                        !on && "hover:bg-card/70",
                      )}
                    >
                      {on && (
                        // The white pill glides to the selected step.
                        <motion.span
                          layoutId="step-pill"
                          aria-hidden
                          className="absolute inset-0 -z-[1] rounded-2xl bg-white/55 sm:rounded-full ring-1 ring-primary/10 backdrop-blur-sm dark:bg-white/5"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 34,
                          }}
                        />
                      )}
                      <span
                        className={cn(
                          "relative grid size-12 lg:size-16 shrink-0 place-items-center rounded-full transition-all duration-300",
                          on ? "bg-primary text-primary-foreground" : "bg-card text-primary shadow-soft",
                        )}
                      >
                        {on && <Breathe />}
                        <ProgressRing progress={s.progress} selected={on} />
                        <span className="tabular text-lg font-extrabold lg:text-2xl tracking-tight">
                          <CountUp value={s.value} />
                        </span>
                      </span>
                      <span className="min-w-0 leading-tight">
                        <span
                          className={cn(
                            "flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap sm:text-sm lg:text-lg",
                            on ? "text-primary" : "text-foreground",
                          )}
                        >
                          {s.title}
                          {s.badge && <StepBadge {...s.badge} />}
                        </span>
                        <span className="mt-0.5 hidden text-[13px] whitespace-nowrap text-muted-foreground lg:block">
                          {s.short}
                        </span>
                      </span>
                    </Link>
                    {i < steps.length - 1 && <FlowLine filled={i < current} />}
                  </li>
                );
              })}
            </ol>
          </motion.div>
        ) : (
          <motion.div
            key="slim"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={slide}
            className="overflow-hidden px-10 sm:px-12"
          >
            <ol className="mx-auto flex max-w-7xl items-center justify-center gap-1 py-2">
              {steps.map((s, i) => {
                const on = pathname.startsWith(s.href);
                return (
                  <li key={s.href} className="contents">
                    <Link
                      href={s.href}
                      data-step-target={s.href}
                      aria-current={on ? "page" : undefined}
                      title={s.gauge}
                      className={cn(
                        "relative flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 text-sm whitespace-nowrap transition-colors sm:pr-3",
                        on ? "pr-3" : "pr-1",
                        on ? "font-semibold text-primary" : "text-foreground/80 hover:bg-card/70",
                      )}
                    >
                      {on && (
                        <motion.span
                          layoutId="step-pill-slim"
                          aria-hidden
                          className="absolute inset-0 -z-[1] rounded-full bg-white/70 ring-1 ring-primary/10 dark:bg-white/5"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 34,
                          }}
                        />
                      )}
                      <span
                        className={cn(
                          "tabular grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold",
                          on ? "bg-primary text-primary-foreground" : "bg-card text-primary ring-1 ring-border",
                        )}
                      >
                        <CountUp value={s.value} />
                      </span>
                      {/* On a phone only the current step is named; the others keep their count. */}
                      <span className={cn(!on && "sr-only sm:not-sr-only")}>{s.title}</span>
                      {s.badge && <StepBadge {...s.badge} />}
                    </Link>
                    {i < steps.length - 1 && <FlowLine filled={i < current} />}
                  </li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Hide overview" : "Show overview"}
        title={open ? "Hide overview" : "Show overview"}
        className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground sm:right-4"
      >
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>
    </div>
  );
}

const OPEN_KEY = "tender.steps.open";

/** Whether the full step circles show; folded by default and remembered on this device. */
const openListeners = new Set<() => void>();
function useOpenPreference() {
  const open = useSyncExternalStore(
    (cb) => {
      openListeners.add(cb);
      return () => openListeners.delete(cb);
    },
    () => localStorage.getItem(OPEN_KEY) === "1",
    () => false,
  );
  const update = (v: boolean) => {
    localStorage.setItem(OPEN_KEY, v ? "1" : "0");
    openListeners.forEach((cb) => cb());
  };
  return [open, update] as const;
}

/**
 * A dashed track with a progress arc on top, so each circle doubles as a gauge.
 * The dashes are drawn in SVG (CSS dashed borders bunch up on circles).
 */
function ProgressRing({ progress, selected }: { progress: number; selected: boolean }) {
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full -rotate-90">
      <defs>
        <linearGradient id={`${id}-arc`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--magenta)" />
        </linearGradient>
      </defs>
      {/* pathLength 120 with a 1.4 + 2.6 pattern gives exactly 30 dashes, so the seam is invisible. */}
      <circle
        cx="50"
        cy="50"
        r="47"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={120}
        strokeDasharray="1.4 2.6"
        className={cn(
          "transition-colors duration-300",
          selected ? "stroke-white/25" : "stroke-zinc-300 group-hover:stroke-primary/40",
        )}
      />
      <motion.circle
        cx="50"
        cy="50"
        r="47"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        stroke={selected ? "rgb(255 255 255 / 0.85)" : `url(#${id}-arc)`}
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: Math.max(progress, 0.001) }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      />
    </svg>
  );
}

/** A soft halo that slowly breathes around the selected step. */
function Breathe() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-full bg-primary/30"
      initial={{ scale: 1, opacity: 0.5 }}
      animate={{ scale: 1.22, opacity: 0 }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
    />
  );
}

const BADGE_TONE = {
  amber: "bg-amber-100 text-amber-800 ring-amber-200",
  teal: "bg-sky-100 text-sky-700 ring-sky-200",
  coral: "bg-[#FBEDEA] text-[#A9473D] ring-[#F1D1CB] dark:bg-[#3A2220] dark:text-[#F0A79E] dark:ring-[#58302C]",
};

/** Small status pill on the circle's shoulder: sign-ins needed, new from the last scan, overdue decisions. */
function StepBadge({ text, tone }: { text: string; tone: keyof typeof BADGE_TONE }) {
  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 22, delay: 0.5 }}
      className={cn("hidden rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap lg:inline-block", BADGE_TONE[tone])}
    >
      {tone === "coral" && (
        <motion.span
          aria-hidden
          className="mr-1 inline-block size-1.5 rounded-full bg-current align-middle"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      )}
      {text}
    </motion.span>
  );
}
