"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDemo } from "@/lib/store";
import { PROSPECT_STATUSES, aiPrequalified, fitScore, inD365, isActive, priorityScore, prospectStatus } from "@/lib/scoring";
import {
  Ban,
  BadgeCheck,
  ChevronRight,
  CircleX,
  Download,
  FileText,
  Hourglass,
  Layers,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { downloadCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { daysUntil, formatDate, hoursLeft } from "@/lib/format";
import type { ProspectStatus, Tender } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FilterChips, FilterMenu, useTableFilters, type Facet } from "@/components/table-filters";
import { EmptySearch, StatusChips, Toolbar, ToolbarSearch } from "@/components/toolbar";
import { SortTh, nextSort, type SortState } from "@/components/sort-header";
import { LeadCard } from "@/components/lead-card";
import { TablePagination, usePagination } from "@/components/table-pagination";
import { PageHeader, PrequalBadge, StatusBadge, boldD365 } from "@/components/shared";

type SortKey = "priority" | "lead" | "deadline" | "fit" | "status";

/** One icon per status chip, in the same style as the Inbox chips. */
const STATUS_ICON: Record<ProspectStatus | "All", LucideIcon> = {
  All: Layers,
  Draft: FileText,
  "BD Head review": UserCheck,
  "Awaiting HoD": Hourglass,
  "Opportunity created": BadgeCheck,
  Rejected: CircleX,
  "Not a tender": Ban,
};

/**
 * Screen 3 · the Lead Pipeline: every D365 lead the Bid Analyst created from an AI draft, with the AI pre-qualification and where it
 * stands with VP Commercial.
 */
export function PipelineView({ embedded = false }: { embedded?: boolean }) {
  const demo = useDemo()!;
  const router = useRouter();
  const params = useSearchParams();
  const highlight = params.get("highlight");
  const [q, setQ] = useState("");
  const filters = useTableFilters();
  const { matches } = filters;
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "priority", dir: "desc" });
  // Every case, whatever its status: drafts, D365 leads, VP Commercial's decisions, and dismissed drafts.
  const leads = demo.tenders;
  const [tab, setTab] = useState<ProspectStatus | "All">("All");

  const facets = useMemo<Facet[]>(() => {
    const uniq = (f: (t: Tender) => string) => Array.from(new Set(leads.map(f))).sort();
    return [
      { key: "category", label: "Service", options: uniq((t) => t.category) },
      { key: "ai", label: "AI pre-qual", options: ["Yes", "No"] },
      { key: "emirate", label: "Emirate", options: uniq((t) => t.emirate) },
    ];
  }, [leads]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const value = (t: Tender): number | string => {
      switch (sort.key) {
        case "priority":
          return priorityScore(t);
        case "fit":
          // Yes before No, then by the score behind it.
          return (aiPrequalified(t) ? 1000 : 0) + fitScore(t);
        case "deadline":
          return t.deadline;
        case "lead":
          return t.lead.leadId;
        case "status":
          return PROSPECT_STATUSES.indexOf(prospectStatus(t.status));
      }
    };
    return leads
      .filter(
        (t) =>
          matches("category", t.category) &&
          matches("emirate", t.emirate) &&
          matches("status", prospectStatus(t.status)) &&
          (tab === "All" || t.status === tab) &&
          matches("ai", aiPrequalified(t) ? "Yes" : "No") &&
          (!needle ||
            `${t.id} ${t.lead.leadId} ${t.opportunity?.oppId ?? ""} ${t.title} ${t.buyer}`.toLowerCase().includes(needle)),
      )
      .sort((a, b) => {
        // The lead just created comes first, then open leads above decided ones.
        if (highlight && (a.id === highlight) !== (b.id === highlight)) return a.id === highlight ? -1 : 1;
        if (sort.key === "priority" && isActive(a) !== isActive(b)) return isActive(a) ? -1 : 1;
        const av = value(a);
        const bv = value(b);
        const c = av < bv ? -1 : av > bv ? 1 : 0;
        return sort.dir === "asc" ? c : -c;
      });
  }, [leads, q, matches, sort, highlight, tab]);
  const pager = usePagination(rows, `${q}|${filters.key}|${sort.key}|${sort.dir}|${tab}`);

  function toggleSort(key: SortKey) {
    setSort((s) => nextSort(s, key, ["deadline", "lead", "status"]));
  }

  const openRow = (t: Tender) =>
    router.push(
      t.status === "Draft" ? `/inbox?id=${encodeURIComponent(t.id)}` : `/opportunity?id=${encodeURIComponent(t.id)}&from=pipeline`,
    );
  const empty = (
    <EmptySearch
      query={q}
      noun="leads"
      actions={[
        ...(q ? [{ label: "Clear search", onClick: () => setQ("") }] : []),
        ...(filters.count ? [{ label: "Clear filters", onClick: filters.clear }] : []),
        ...(tab !== "All" ? [{ label: "Show all statuses", onClick: () => setTab("All") }] : []),
      ]}
    />
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {!embedded && (
        <PageHeader
          title="Lead Pipeline"
          description="Every tender the AI found, from draft to VP Commercial's decision: drafts to review, D365 leads, opportunities, rejections and dismissed drafts."
        />
      )}

      {/* The table fills the rest of the window and scrolls inside, with its headings pinned. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-card shadow-soft in-data-step-section:rounded-none in-data-step-section:shadow-none">
        <Toolbar title="Lead pipeline">
          <FilterMenu facets={facets} filters={filters} iconOnly />
          <ToolbarSearch value={q} onChange={setQ} placeholder="Search ID, title or client" />
          <Button size="lg" className="ml-auto" onClick={() => exportCsv(rows)} disabled={!rows.length}>
            Export <Download />
          </Button>
        </Toolbar>
        {/* Every status in journey order, with how many cases are in each. */}
        <StatusChips
          label="Status"
          value={tab}
          onChange={setTab}
          items={(["All", ...PROSPECT_STATUSES] as const).map((st) => ({
            key: st,
            label: st,
            icon: STATUS_ICON[st],
            count: st === "All" ? leads.length : leads.filter((t) => t.status === st).length,
          }))}
        />
        <FilterChips facets={facets} filters={filters} />
        <div className="min-h-0 flex-1 overflow-auto">
          {/* Phones: one card per lead. From md the table, with its lighter columns left out until xl. */}
          <ul className="divide-y md:hidden">
            {pager.pageItems.map((t) => {
              const days = daysUntil(t.deadline);
              return (
                <LeadCard
                  key={t.id}
                  id={inD365(t) ? t.lead.leadId : "No lead yet"}
                  status={<StatusBadge status={t.status} />}
                  title={t.title}
                  subtitle={t.buyer}
                  start={
                    <>
                      Closes {formatDate(t.deadline)}
                      {days <= 14 && (
                        <span className={days > 0 ? "font-medium text-orange-700" : "text-muted-foreground"}>
                          {" "}
                          · {days > 0 ? `${days}d left` : "Closed"}
                        </span>
                      )}
                    </>
                  }
                  end={
                    t.status === "Not a tender" ? undefined : (
                      <>
                        AI pre-qual <PrequalBadge yes={aiPrequalified(t)} />
                      </>
                    )
                  }
                  highlight={highlight === t.id}
                  onOpen={() => openRow(t)}
                />
              );
            })}
          </ul>
          {rows.length === 0 && <div className="md:hidden">{empty}</div>}
          <table className="hidden w-full text-sm md:table xl:min-w-[1040px]">
            <thead className="sticky top-0 z-10 border-b bg-zinc-50 text-left text-xs text-muted-foreground">
              <tr>
                <SortTh sortKey="lead" sort={sort} onSort={toggleSort} className="pl-5">
                  Lead ID
                </SortTh>
                <SortTh sortKey="priority" sort={sort} onSort={toggleSort}>
                  Tender
                </SortTh>
                <th className="hidden px-3 py-3 font-bold xl:table-cell">Client</th>
                <th className="hidden px-3 py-3 font-bold xl:table-cell">Service</th>
                <SortTh sortKey="deadline" sort={sort} onSort={toggleSort}>
                  Closing date
                </SortTh>
                <SortTh sortKey="fit" sort={sort} onSort={toggleSort}>
                  AI pre-qual
                </SortTh>
                <SortTh sortKey="status" sort={sort} onSort={toggleSort}>
                  Status
                </SortTh>
                <th className="hidden w-12 py-3 pr-4 xl:table-cell">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {pager.pageItems.map((t) => {
                const days = daysUntil(t.deadline);
                const next = nextStep(t);
                return (
                  <tr
                    key={t.id}
                    onClick={() => openRow(t)}
                    className={cn(
                      "group cursor-pointer align-middle transition-colors hover:bg-secondary/50",
                      highlight === t.id && "bg-sky-50/60",
                    )}
                  >
                    <td className="py-2.5 pr-3 pl-5 whitespace-nowrap">
                      {inD365(t) ? (
                        <span className="tabular-nums text-xs font-medium text-teal-700">{t.lead.leadId}</span>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">No lead yet</span>
                      )}
                      {highlight === t.id && (
                        <span className="ml-2 rounded bg-sky-100 px-1.5 py-px text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
                          New
                        </span>
                      )}
                    </td>
                    <td className="max-w-[215px] px-3 py-2.5 lg:max-w-[360px] xl:max-w-[280px]" title={`${t.title}\n\n${t.summary}`}>
                      <div className="truncate font-medium group-hover:text-primary">{t.title}</div>
                      <div className="mt-0.5 truncate text-xs text-muted-foreground xl:hidden">{t.buyer}</div>
                    </td>
                    <td className="hidden max-w-[200px] px-3 py-2.5 xl:table-cell" title={t.buyer}>
                      <div className="truncate text-muted-foreground">{t.buyer}</div>
                    </td>
                    <td className="hidden px-3 py-2.5 text-xs whitespace-nowrap xl:table-cell">
                      {t.category} <span className="text-muted-foreground">· {t.emirate}</span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {formatDate(t.deadline)}
                      {days <= 14 && (
                        <span
                          className={cn("text-xs max-xl:block xl:ml-1.5", days > 0 ? "font-medium text-orange-700" : "text-muted-foreground")}
                        >
                          {days > 0 ? `${days}d left` : "Closed"}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      {t.status === "Not a tender" ? (
                        <span className="text-xs text-muted-foreground">n/a</span>
                      ) : (
                        <PrequalBadge yes={aiPrequalified(t)} />
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <StatusBadge status={t.status} />
                      {next.text && <div className={cn("mt-0.5 text-xs", next.tone)}>{boldD365(next.text)}</div>}
                    </td>
                    <td className="hidden py-2.5 pr-4 text-right xl:table-cell">
                      <Link
                        href={`/opportunity?id=${encodeURIComponent(t.id)}&from=pipeline`}
                        aria-label={`Show details for ${t.title}`}
                        title="Show prequalification details"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors group-hover:bg-secondary group-hover:text-primary hover:bg-primary/10"
                      >
                        <ChevronRight className="size-4" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    {empty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <TablePagination {...pager} overall={leads.length} />
      </div>
    </div>
  );
}

/** One line under the status: who holds the lead now, or what it became. */
function nextStep(t: Tender): { text: string; tone: string } {
  switch (t.status) {
    case "Draft":
      return { text: "", tone: "" };
    case "Not a tender":
      return { text: "", tone: "" };
    case "BD Head review":
      return { text: t.opsInput?.reply ? `HoD ${t.opsInput.reply.toLowerCase()}` : "", tone: "text-amber-700" };
    case "Awaiting HoD":
      return {
        text:
          t.opsInput && hoursLeft(t.opsInput.dueAt) <= 0
            ? `${t.opsInput.person.split(" ")[0]} overdue`
            : `${t.opsInput?.person.split(" ")[0] ?? "HoD"} · 24 h`,
        tone: "text-orange-700",
      };
    case "Opportunity created":
      return { text: t.opportunity?.oppId ?? "", tone: "text-emerald-700" };
    case "Rejected":
      return {
        text: "",
        tone: "",
      };
    default:
      return { text: "", tone: "" };
  }
}

function exportCsv(tenders: Tender[]) {
  const header = [
    "Lead ID",
    "Tender no.",
    "Title",
    "Client",
    "Service",
    "Emirate",
    "Closing date",
    "AI pre-qualification",
    "Status",
    "Next step",
    "Opportunity",
  ];
  const rows = tenders.map((t) => [
    t.lead.leadId,
    t.sourceRef,
    t.title,
    t.buyer,
    t.category,
    t.emirate,
    t.deadline.slice(0, 10),
    aiPrequalified(t) ? "Yes" : "No",
    prospectStatus(t.status),
    nextStep(t).text,
    t.opportunity?.oppId ?? "",
  ]);
  downloadCsv("agfs-lead-pipeline.csv", header, rows, "Lead pipeline exported");
}
