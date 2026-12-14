import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { RangeCalendar } from "@/components/ui/calendar";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { from: string; to: string; dir: string; theme: string };
function Demo({ from, to }: { from: string; to: string }) {
  const [r, setR] = useState({ from, to });
  return (
    <div className="w-72 rounded-2xl border bg-card p-3 shadow-soft">
      <RangeCalendar from={r.from} to={r.to} onChange={(f, t) => setR({ from: f, to: t })} />
      <p className="mt-2 text-center text-xs text-muted-foreground tabular">{r.from || "—"} → {r.to || "—"}</p>
    </div>
  );
}
const meta = {
  title: "Stories/Components/Forms/Date picker",
  tags: ["!dev", "!autodocs", "playground"],
  args: { from: "2026-12-07", to: "2026-12-18", dir: "auto", theme: "auto" },
  argTypes: {
    from: arg("Start day, YYYY-MM-DD.", "Content", "", "text"),
    to: arg("End day, YYYY-MM-DD.", "Content", "", "text"),
    ...previewArgTypes,
  },
  render: ({ from, to }) => <Demo key={from + to} from={from} to={to} />,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("RangeCalendar", { from: a.from, to: a.to, onChange: undefined }).replace(" />", " onChange={(from, to) => setRange(from, to)} />")) };
export const VEmpty: S = { name: "No range yet", render: () => <Demo from="" to="" /> };
export const VRange: S = { name: "Closing date range", render: () => <Demo from="2026-12-07" to="2026-12-18" /> };
