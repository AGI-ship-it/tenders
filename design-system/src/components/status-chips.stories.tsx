import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { CircleCheck, FilePen, Inbox, MailX } from "lucide-react";
import { StatusChips, type StatusChip } from "@/components/toolbar";
import { code, jsx, previewArgTypes } from "../blocks/component-doc";

type K = "inbox" | "created" | "dismissed" | "not";
const ITEMS: StatusChip<K>[] = [
  { key: "inbox", label: "Inbox", icon: Inbox, count: 12 },
  { key: "created", label: "Created in D365", icon: CircleCheck, count: 34 },
  { key: "not", label: "Not a tender", icon: MailX, count: 7 },
  { key: "dismissed", label: "Dismissed", icon: FilePen, count: 3 },
];
function Demo({ start = "inbox" as K }) {
  const [v, setV] = useState<K>(start);
  return <div className="w-[44rem] overflow-hidden rounded-2xl border"><StatusChips items={ITEMS} value={v} onChange={setV} label="Lead status" /></div>;
}
type Args = { value: K; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Navigation/Status chips",
  tags: ["!dev", "!autodocs", "playground"],
  args: { value: "inbox", dir: "auto", theme: "auto" },
  argTypes: {
    value: { description: "Selected status.", control: "inline-radio", options: ["inbox", "created", "not", "dismissed"], table: { category: "State", type: { summary: "K" }, defaultValue: { summary: '"inbox"' } } },
    ...previewArgTypes,
  },
  render: ({ value }) => <Demo key={value} start={value} />,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("StatusChips", { items: undefined, value: a.value, label: "Lead status" }).replace(" />", " items={items} onChange={setStatus} />")) };
export const VList: S = { name: "List filter", render: () => <Demo /> };
export const VSecond: S = { name: "Another status selected", render: () => <Demo start="created" /> };
