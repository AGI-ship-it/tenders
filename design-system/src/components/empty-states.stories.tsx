import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CircleCheck, Inbox, MailX } from "lucide-react";
import { EmptySearch, EmptyState } from "@/components/toolbar";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const ICONS = { inbox: Inbox, "circle-check": CircleCheck, "mail-x": MailX };
type Args = { title: string; hint: string; icon: keyof typeof ICONS; action: string; dir: string; theme: string };
const pascal = (n: string) => n.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

const meta = {
  title: "Stories/Components/Feedback/Empty states",
  tags: ["!dev", "!autodocs", "playground"],
  args: { title: "No leads created yet", hint: "Leads you create in D365 from the Inbox show here.", icon: "circle-check", action: "Go to Inbox", dir: "auto", theme: "auto" },
  argTypes: {
    title: arg("What is empty, in plain words.", "Content", "", "text"),
    hint: arg("Why, or what to do next.", "Content", "", "text"),
    icon: arg("Status icon on the illustration.", "Appearance", "inbox", "inline-radio", Object.keys(ICONS)),
    action: arg("One way forward (leave empty for none).", "Content", "", "text"),
    ...previewArgTypes,
  },
  render: ({ title, hint, icon, action }) => (
    <div className="w-[28rem] rounded-2xl border bg-card"><EmptyState icon={ICONS[icon]} title={title} hint={hint} action={action ? { label: action, onClick: () => {} } : undefined} /></div>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("EmptyState", { title: a.title, hint: a.hint }).replace(" />", ` icon={${pascal(a.icon)}}${a.action ? ` action={{ label: "${a.action}", onClick }}` : ""} />`)) };
export const VNoResults: S = { name: "No search results", render: () => <div className="w-[28rem] rounded-2xl border bg-card"><EmptySearch query="metro" noun="leads" actions={[{ label: "Clear search", onClick: () => {} }, { label: "Clear filters", onClick: () => {} }]} /></div> };
export const VNoFilter: S = { name: "Filters leave nothing", render: () => <div className="w-[28rem] rounded-2xl border bg-card"><EmptySearch noun="drafts" actions={[{ label: "Clear filters", onClick: () => {} }]} /></div> };
export const VAllDone: S = { name: "All done", render: () => <div className="w-[28rem] rounded-2xl border bg-card"><EmptyState icon={Inbox} title="Inbox is clear" hint="The next scan runs tomorrow at 07:00." /></div> };
