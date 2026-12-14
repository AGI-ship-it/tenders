import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const TABS = ["Overview", "Requirements", "Dates & fees", "History"];
type Args = { variant: "default" | "line"; value: string; orientation: "horizontal" | "vertical"; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Navigation/Tabs",
  tags: ["!dev", "!autodocs", "playground"],
  args: { variant: "default", value: "Overview", orientation: "horizontal", dir: "auto", theme: "auto" },
  argTypes: {
    variant: arg("Pill tabs on a muted track, or underline tabs.", "Appearance", "default", "inline-radio", ["default", "line"]),
    value: arg("Selected tab.", "State", "Overview", "select", TABS),
    orientation: arg("Tab direction.", "Appearance", "horizontal", "inline-radio", ["horizontal", "vertical"]),
    ...previewArgTypes,
  },
  render: ({ variant, value, orientation }) => (
    <Tabs defaultValue={value} key={value + orientation} orientation={orientation} className="w-[28rem]">
      <TabsList variant={variant}>{TABS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsList>
      {TABS.map((t) => <TabsContent key={t} value={t} className="text-sm text-muted-foreground">{t} of the tender, as the AI read it.</TabsContent>)}
    </Tabs>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Tabs", { defaultValue: a.value, orientation: a.orientation === "horizontal" ? undefined : a.orientation }, [jsx("TabsList", { variant: a.variant === "default" ? undefined : a.variant }, TABS.map((t) => `<TabsTrigger value="${t}">${t}</TabsTrigger>`)), `<TabsContent value="${a.value}">…</TabsContent>`])) };
export const VDefault: S = { name: "Default", render: () => <Tabs defaultValue="Inbox"><TabsList>{["Inbox", "Created in D365", "Dismissed"].map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsList></Tabs> };
export const VLine: S = { name: "Line", render: () => <Tabs defaultValue="Overview"><TabsList variant="line">{TABS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsList></Tabs> };
export const VDisabled: S = { name: "With a disabled tab", render: () => <Tabs defaultValue="Lead"><TabsList><TabsTrigger value="Lead">Lead</TabsTrigger><TabsTrigger value="Opportunity" disabled>Opportunity</TabsTrigger></TabsList></Tabs> };
