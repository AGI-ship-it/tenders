import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SortTh, type SortState } from "@/components/sort-header";
import { PrequalBadge, StatusBadge } from "@/components/shared";
import { aiPrequalified } from "@/lib/scoring";
import { aed, TENDERS } from "../lib/samples";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Key = "title" | "value" | "deadline";
function Demo({ rows = 6, sortable = true }) {
  const [sort, setSort] = useState<SortState<Key>>({ key: "deadline", dir: "asc" });
  const onSort = (k: Key) => setSort((s) => (s.key === k ? { key: k, dir: s.dir === "asc" ? "desc" : "asc" } : { key: k, dir: "asc" }));
  const data = [...TENDERS.slice(0, rows)].sort((a, b) => {
    const v = sort.key === "value" ? a.valueAED - b.valueAED : String(a[sort.key]).localeCompare(String(b[sort.key]));
    return sort.dir === "asc" ? v : -v;
  });
  return (
    <div className="w-[52rem] overflow-hidden rounded-2xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {sortable ? <SortTh sortKey="title" sort={sort} onSort={onSort}>Tender</SortTh> : <TableHead>Tender</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead>AI</TableHead>
            {sortable ? <SortTh sortKey="value" sort={sort} onSort={onSort} className="text-end">Value</SortTh> : <TableHead className="text-end">Value</TableHead>}
            {sortable ? <SortTh sortKey="deadline" sort={sort} onSort={onSort}>Closes</SortTh> : <TableHead>Closes</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="max-w-72"><p className="truncate font-semibold">{t.title}</p><p className="truncate text-xs text-muted-foreground">{t.buyer}</p></TableCell>
              <TableCell><StatusBadge status={t.status} /></TableCell>
              <TableCell><PrequalBadge yes={aiPrequalified(t)} /></TableCell>
              <TableCell className="text-end tabular">{aed(t.valueAED)}</TableCell>
              <TableCell className="tabular">{t.deadline}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
type Args = { rows: number; sortable: boolean; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Data display/Tables and data grids",
  tags: ["!dev", "!autodocs", "playground"],
  args: { rows: 6, sortable: true, dir: "auto", theme: "auto" },
  argTypes: {
    rows: arg("Rows shown.", "Content", 6, "number"),
    sortable: arg("Sort by clicking a column header.", "Behaviour", true, "boolean"),
    ...previewArgTypes,
  },
  render: ({ rows, sortable }) => <Demo rows={rows} sortable={sortable} />,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Table", {}, [jsx("TableHeader", {}, jsx("TableRow", {}, a.sortable ? `<SortTh sortKey="title" sort={sort} onSort={onSort}>Tender</SortTh>` : "<TableHead>Tender</TableHead>")), jsx("TableBody", {}, `{rows.slice(0, ${a.rows}).map((t) => <TableRow key={t.id}>…</TableRow>)}`)])) };
export const VSortable: S = { name: "Sortable leads", render: () => <Demo /> };
export const VSimple: S = { name: "Simple", render: () => <Demo rows={3} sortable={false} /> };
