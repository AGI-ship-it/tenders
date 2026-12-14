import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "@/components/ui/badge";
import { PrequalBadge, SimulatedTag, StatusBadge } from "@/components/shared";
import type { TenderStatus } from "@/lib/types";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const VARIANTS = ["default", "secondary", "destructive", "outline", "ghost", "link"] as const;
const STATUSES: TenderStatus[] = ["Draft", "Not a tender", "BD Head review", "Awaiting HoD", "Opportunity created", "Rejected"];
type Args = { label: string; variant: (typeof VARIANTS)[number]; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Data display/Badges and tags",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Integrated FM", variant: "secondary", dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("Badge text: one or two words.", "Content", "Integrated FM", "text"),
    variant: arg("Visual emphasis.", "Appearance", "default", "select", VARIANTS),
    ...previewArgTypes,
  },
  render: ({ label, variant }) => <Badge variant={variant}>{label}</Badge>,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Badge", { variant: a.variant === "default" ? undefined : a.variant }, a.label)) };
export const VStatus: S = { name: "Lead status", render: () => <div className="flex flex-wrap gap-2">{STATUSES.map((s) => <StatusBadge key={s} status={s} />)}</div> };
export const VPrequal: S = { name: "AI pre-qualification", render: () => <div className="flex gap-2"><PrequalBadge yes /><PrequalBadge yes={false} /></div> };
export const VVariants: S = { name: "Variants", render: () => <div className="flex flex-wrap gap-2">{VARIANTS.map((v) => <Badge key={v} variant={v}>{v}</Badge>)}</div> };
export const VSimulated: S = { name: "Simulated tag", render: () => <SimulatedTag /> };
