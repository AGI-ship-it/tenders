import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { TablePagination } from "@/components/table-pagination";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

function Demo({ total = 128, overall = 128, per = 10 }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(total / per));
  const from = total ? (page - 1) * per + 1 : 0;
  return (
    <div className="w-[44rem] rounded-2xl border bg-card">
      <TablePagination page={page} pageCount={pageCount} setPage={setPage} from={from} to={Math.min(total, page * per)} total={total} overall={overall} />
    </div>
  );
}
type Args = { total: number; overall: number; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Navigation/Pagination",
  tags: ["!dev", "!autodocs", "playground"],
  args: { total: 128, overall: 128, dir: "auto", theme: "auto" },
  argTypes: {
    total: arg("Rows after filters.", "Content", 128, "number"),
    overall: arg("Rows before filters. Shown when filters hide some.", "Content", 128, "number"),
    ...previewArgTypes,
  },
  render: ({ total, overall }) => <Demo key={total + "-" + overall} total={total} overall={overall} />,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("TablePagination", { page: 1, pageCount: Math.ceil(a.total / 10), from: 1, to: Math.min(10, a.total), total: a.total, overall: a.overall }).replace(" />", " setPage={setPage} />")) };
export const VMany: S = { name: "Many pages", render: () => <Demo total={128} overall={128} /> };
export const VFiltered: S = { name: "Filtered", render: () => <Demo total={24} overall={128} /> };
export const VOne: S = { name: "One page", render: () => <Demo total={6} overall={6} /> };
