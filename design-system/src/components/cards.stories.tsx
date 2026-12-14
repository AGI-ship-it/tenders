import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight } from "lucide-react";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PrequalBadge, StatusBadge } from "@/components/shared";
import { aed, YES } from "../lib/samples";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { title: string; description: string; footer: boolean; action: boolean; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Data display/Cards",
  tags: ["!dev", "!autodocs", "playground"],
  args: { title: YES.title, description: `${YES.buyer} · due ${YES.deadline}`, footer: true, action: true, dir: "auto", theme: "auto" },
  argTypes: {
    title: arg("Card title. One line; truncates with an ellipsis.", "Content", "", "text"),
    description: arg("Second line under the title.", "Content", "", "text"),
    action: arg("Status in the top corner.", "Content", true, "boolean"),
    footer: arg("Footer with the main action.", "Content", true, "boolean"),
    ...previewArgTypes,
  },
  render: ({ title, description, footer, action }) => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle className="truncate">{title}</CardTitle>
        <CardDescription className="truncate">{description}</CardDescription>
        {action && <CardAction><StatusBadge status={YES.status} /></CardAction>}
      </CardHeader>
      <CardContent className="flex items-center gap-2 text-sm">AI pre-qualification <PrequalBadge yes /> <span className="ml-auto font-semibold tabular">{aed(YES.valueAED)}</span></CardContent>
      {footer && <CardFooter><Button size="lg" className="ml-auto">Review <ArrowRight className="rtl:rotate-180" /></Button></CardFooter>}
    </Card>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Card", {}, [jsx("CardHeader", {}, [`<CardTitle className="truncate">${a.title}</CardTitle>`, `<CardDescription>${a.description}</CardDescription>`, a.action ? "<CardAction><StatusBadge status={t.status} /></CardAction>" : ""]), "<CardContent>…</CardContent>", a.footer ? `<CardFooter><Button size="lg">Review <ArrowRight /></Button></CardFooter>` : ""])) };
export const VLead: S = { name: "Lead card", render: () => meta.render!({ ...meta.args } as Args) };
export const VStat: S = {
  name: "Stat card",
  render: () => (
    <div className="flex gap-3">
      {[["Leads this week", "12"], ["Waiting for BD Head", "4"], ["Opportunities", "34"]].map(([l, n]) => (
        <Card key={l} className="w-44"><CardContent><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold tabular text-primary">{n}</p></CardContent></Card>
      ))}
    </div>
  ),
};
