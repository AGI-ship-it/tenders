import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useMemo, useState } from "react";
import { CircleAlert, CircleCheck, FilePen, Inbox, Loader2, MailX, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptySearch, StatusChips, Toolbar, ToolbarSearch, type StatusChip } from "@/components/toolbar";
import { TablePagination } from "@/components/table-pagination";
import { PrequalBadge, StatusBadge } from "@/components/shared";
import { AiSpark } from "@/components/ai-spark";
import { AiStar, FitPill } from "@/components/fit-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { aiPrequalified } from "@/lib/scoring";
import type { TenderStatus } from "@/lib/types";
import { aed, TENDERS, YES } from "../lib/samples";

const meta = { title: "Stories/Patterns", tags: ["!dev", "!autodocs", "playground"], parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type S = StoryObj<typeof meta>;

/* ---- App shell: the app's real header and navigation ---- */
export const AppShellAnalyst: S = {
  name: "App shell · Bid Analyst",
  parameters: { nextjs: { navigation: { pathname: "/inbox" } } },
  render: () => (
    <AppShell>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid h-64 place-items-center rounded-2xl border border-dashed text-sm text-muted-foreground">Page content</div>
      </div>
    </AppShell>
  ),
};

/* ---- Search and filters: toolbar, search, status chips, table, empty state, pagination ---- */
type K = "all" | "review" | "created" | "draft";
const MATCH: Record<K, (s: TenderStatus) => boolean> = {
  all: () => true,
  draft: (s) => s === "Draft",
  review: (s) => s === "BD Head review" || s === "Awaiting HoD",
  created: (s) => s === "Opportunity created",
};
function ListScreen() {
  const [q, setQ] = useState("");
  const [k, setK] = useState<K>("all");
  const [page, setPage] = useState(1);
  const per = 6;
  const searched = useMemo(() => TENDERS.filter((t) => !q || `${t.title} ${t.buyer} ${t.id}`.toLowerCase().includes(q.toLowerCase())), [q]);
  const rows = searched.filter((t) => MATCH[k](t.status));
  const chips: StatusChip<K>[] = [
    { key: "all", label: "All", icon: Inbox, count: searched.length },
    { key: "draft", label: "Drafts", icon: FilePen, count: searched.filter((t) => MATCH.draft(t.status)).length },
    { key: "review", label: "In review", icon: MailX, count: searched.filter((t) => MATCH.review(t.status)).length },
    { key: "created", label: "Opportunities", icon: CircleCheck, count: searched.filter((t) => MATCH.created(t.status)).length },
  ];
  const pageCount = Math.max(1, Math.ceil(rows.length / per));
  const p = Math.min(page, pageCount);
  return (
    <div className="m-6 overflow-hidden rounded-2xl border bg-card shadow-soft">
      <Toolbar title="Pipeline">
        <div className="ml-auto flex items-center gap-2">
          <ToolbarSearch value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search tender, client or no." />
          <Button size="lg" variant="outline">Export</Button>
        </div>
      </Toolbar>
      <StatusChips items={chips} value={k} onChange={(v) => { setK(v); setPage(1); }} label="Status" />
      {rows.length === 0 ? (
        <EmptySearch query={q} noun="tenders" actions={[...(q ? [{ label: "Clear search", onClick: () => setQ("") }] : []), ...(k !== "all" ? [{ label: "Show all", onClick: () => setK("all") }] : [])]} />
      ) : (
        <Table>
          <TableHeader><TableRow><TableHead>Tender</TableHead><TableHead>Status</TableHead><TableHead>AI</TableHead><TableHead className="text-end">Value</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.slice((p - 1) * per, p * per).map((t) => (
              <TableRow key={t.id}>
                <TableCell className="max-w-80"><p className="truncate font-semibold">{t.title}</p><p className="truncate text-xs text-muted-foreground">{t.buyer}</p></TableCell>
                <TableCell><StatusBadge status={t.status} /></TableCell>
                <TableCell><PrequalBadge yes={aiPrequalified(t)} /></TableCell>
                <TableCell className="text-end tabular">{aed(t.valueAED)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <TablePagination page={p} pageCount={pageCount} setPage={setPage} from={rows.length ? (p - 1) * per + 1 : 0} to={Math.min(rows.length, p * per)} total={rows.length} overall={TENDERS.length} />
    </div>
  );
}
export const SearchAndFilters: S = { name: "Search and filters · Pipeline", render: () => <ListScreen /> };

/* ---- AI ---- */
export const AiReview: S = {
  name: "AI · review what the AI drafted",
  render: () => (
    <div className="m-6 grid max-w-2xl gap-4 rounded-2xl border bg-card p-6 shadow-soft">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-magenta uppercase">Lead draft · from tenders@agfs.demo.example</p>
          <h3 className="mt-1 truncate text-lg font-bold">{YES.title}</h3>
          <p className="text-sm text-muted-foreground">{YES.buyer}</p>
        </div>
        <FitPill t={YES} />
        <AiSpark label="Why the AI recommends bidding"><p className="font-semibold">AI note</p><p>{YES.aiNarrative}</p></AiSpark>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[["Client", YES.buyer], ["Closing date", YES.deadline], ["Value", aed(YES.valueAED)], ["Tender no.", YES.sourceRef ?? YES.id]].map(([l, v]) => (
          <div key={l} className="grid gap-1.5"><Label className="flex items-center gap-1">{l} <AiStar className="size-3 text-primary" /></Label><Input defaultValue={String(v)} /></div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Fields with <AiStar className="inline size-3 text-primary" /> were read by the AI. Check them before you create the lead.</p>
      <div className="flex justify-end gap-2"><Button size="lg" variant="outline">Not a tender</Button><Button size="lg">Create lead in D365</Button></div>
    </div>
  ),
};

/* ---- Forms ---- */
export const LeadForm: S = {
  name: "Forms · reject with a reason",
  render: () => (
    <form className="m-6 grid max-w-md gap-4 rounded-2xl border bg-card p-6 shadow-soft" onSubmit={(e) => e.preventDefault()}>
      <div className="grid gap-1.5"><Label htmlFor="svc">Service line</Label>
        <Select defaultValue="Integrated FM"><SelectTrigger id="svc" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{["Integrated FM", "Hard FM / MEP", "Soft Services"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
      </div>
      <div className="grid gap-1.5"><Label htmlFor="why">Why reject it?</Label>
        <Textarea id="why" aria-invalid aria-describedby="why-e" />
        <p id="why-e" className="flex items-center gap-1 text-xs text-destructive"><CircleAlert className="size-3.5" />Add a reason. The Bid Analyst sees it.</p>
      </div>
      <div className="flex justify-end gap-2"><Button size="lg" variant="outline" type="button">Cancel</Button><Button size="lg" variant="destructive">Reject</Button></div>
    </form>
  ),
};

/* ---- Errors ---- */
export const ErrorInline: S = {
  name: "Errors · a step failed",
  render: () => (
    <div className="m-6 flex max-w-xl items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm" role="alert">
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-rose-700" />
      <div className="flex-1"><p className="font-semibold text-rose-900">We couldn't reach D365</p><p className="mt-0.5 text-rose-900/80">Nothing was created. Your edits are kept. Try again, or come back in a few minutes.</p></div>
      <Button size="sm" variant="outline">Try again <RefreshCw /></Button>
    </div>
  ),
};

/* ---- Loading ---- */
export const Loading: S = {
  name: "Loading · skeleton and working state",
  render: () => (
    <div className="m-6 grid max-w-xl gap-4">
      <div className="grid gap-3 rounded-2xl border bg-card p-5" aria-busy="true" aria-label="Loading leads">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 motion-safe:animate-pulse"><span className="h-9 w-9 rounded-full bg-muted" /><span className="h-3 flex-1 rounded-full bg-muted" /><span className="h-5 w-20 rounded-full bg-muted" /></div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 className="size-4 animate-spin text-primary motion-reduce:animate-none" /> Reading 42 emails…</p>
    </div>
  ),
};
