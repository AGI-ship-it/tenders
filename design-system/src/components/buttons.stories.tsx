import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight, Check, Download, Plus, Send, Trash2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const ICONS: Record<string, LucideIcon> = { "arrow-right": ArrowRight, plus: Plus, download: Download, send: Send, check: Check, "trash-2": Trash2 };
const VARIANTS = ["default", "success", "secondary", "outline", "ghost", "destructive", "link"] as const;
const SIZES = ["xs", "sm", "default", "lg", "xl"] as const;

type Args = { label: string; variant: (typeof VARIANTS)[number]; size: (typeof SIZES)[number]; icon: "none" | "trailing" | "only"; iconName: string; disabled: boolean; dir: string; theme: string };

const pascal = (n: string) => n.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

const meta = {
  title: "Stories/Components/Actions/Buttons",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Create lead in D365", variant: "default", size: "lg", icon: "none", iconName: "arrow-right", disabled: false, dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("Button text. Start with a verb.", "Content", "Create lead in D365", "text"),
    variant: arg("Visual emphasis.", "Appearance", "default", "select", VARIANTS),
    size: arg("Height: xs 28 · sm 32 · default 36 · lg 40 · xl 48 px.", "Appearance", "default", "inline-radio", SIZES),
    disabled: arg("Disables the button.", "State", false, "boolean"),
    icon: arg("Icon position. Icons always come after the label.", "Icon", "none", "inline-radio", ["none", "trailing", "only"]),
    iconName: arg("Lucide icon name.", "Icon", "arrow-right", "select", Object.keys(ICONS)),
    ...previewArgTypes,
  },
  render: ({ label, variant, size, icon, iconName, disabled }) => {
    const I = ICONS[iconName] ?? ArrowRight;
    const s = icon === "only" ? (size === "lg" || size === "xl" ? "icon-lg" : size === "sm" || size === "xs" ? "icon-sm" : "icon") : size;
    return (
      <Button variant={variant} size={s} disabled={disabled} aria-label={icon === "only" ? label : undefined}>
        {icon !== "only" && label}
        {icon !== "none" && <I className={iconName.startsWith("arrow") ? "rtl:rotate-180" : undefined} />}
      </Button>
    );
  },
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;

export const Playground: S = { parameters: code((a: Args) => jsx("Button", { variant: a.variant === "default" ? undefined : a.variant, size: a.icon === "only" ? "icon" : a.size === "default" ? undefined : a.size, disabled: a.disabled, "aria-label": a.icon === "only" ? a.label : undefined }, a.icon === "only" ? `<${pascal(a.iconName)} />` : a.icon === "trailing" ? `${a.label} <${pascal(a.iconName)} />` : a.label)) };

export const States: S = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="lg">Default</Button>
      <Button size="lg" className="bg-primary/85">Hover</Button>
      <Button size="lg" className="ring-3 ring-ring/50">Focus</Button>
      <Button size="lg" disabled>Disabled</Button>
      <Button size="lg" aria-invalid>Invalid</Button>
    </div>
  ),
};

export const VVariants: S = {
  name: "Variants",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="lg">Create lead</Button>
      <Button size="lg" variant="success">Approve</Button>
      <Button size="lg" variant="secondary">Filter</Button>
      <Button size="lg" variant="outline">Cancel</Button>
      <Button size="lg" variant="ghost">Back</Button>
      <Button size="lg" variant="destructive">Reject</Button>
      <Button size="lg" variant="link">Open in D365</Button>
    </div>
  ),
};

export const VSizes: S = {
  name: "Sizes",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map((s) => (
        <Button key={s} size={s}>
          {s === "default" ? "Default 36" : `${s} ${({ xs: 28, sm: 32, lg: 40, xl: 48 } as Record<string, number>)[s]}`}
        </Button>
      ))}
    </div>
  ),
};

export const VIcons: S = {
  name: "Icons",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="lg">Create lead in D365 <ArrowRight className="rtl:rotate-180" /></Button>
      <Button size="lg" variant="outline">Export <Download /></Button>
      <Button size="icon-lg" variant="ghost" aria-label="Add mailbox"><Plus /></Button>
      <Button size="icon-lg" variant="destructive" aria-label="Remove"><Trash2 /></Button>
    </div>
  ),
};

export const VActionBar: S = {
  name: "Decision bar",
  render: () => (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-3">
      <Button size="lg" variant="success">Approve <Check /></Button>
      <Button size="lg" variant="outline">Ask the HoD</Button>
      <Button size="lg" variant="destructive">Reject</Button>
    </div>
  ),
};
