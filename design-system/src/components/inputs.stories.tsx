import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CircleAlert, Mail, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AiStar } from "@/components/fit-pill";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { label: string; placeholder: string; value: string; hint: string; error: string; aiFilled: boolean; disabled: boolean; multiline: boolean; dir: string; theme: string };

function Field({ label, placeholder, value, hint, error, aiFilled, disabled, multiline }: Partial<Args>) {
  const Ctl = multiline ? Textarea : Input;
  return (
    <div className="grid w-80 gap-1.5">
      <Label htmlFor="f">
        {label}
        {aiFilled && <AiStar className="size-3 text-primary" />}
      </Label>
      <Ctl id="f" placeholder={placeholder} defaultValue={value} key={value} disabled={disabled} aria-invalid={!!error || undefined} aria-describedby={error || hint ? "f-h" : undefined} />
      {error ? (
        <p id="f-h" className="flex items-center gap-1 text-xs text-destructive"><CircleAlert className="size-3.5" />{error}</p>
      ) : hint ? (
        <p id="f-h" className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

const meta = {
  title: "Stories/Components/Forms/Inputs",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Tender no.", placeholder: "e.g. CTA-IFM-2026-04", value: "", hint: "As written on the tender document", error: "", aiFilled: false, disabled: false, multiline: false, dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("Field label, above the field.", "Content", "Tender no.", "text"),
    placeholder: arg("Example value. Never a replacement for the label.", "Content", "", "text"),
    value: arg("Current value.", "Content", "", "text"),
    hint: arg("Help text under the field.", "Content", "", "text"),
    error: arg("Error message. Says how to fix it.", "State", "", "text"),
    aiFilled: arg("The AI filled this field: shows the AI star by the label.", "State", false, "boolean"),
    disabled: arg("Disables the field.", "State", false, "boolean"),
    multiline: arg("Textarea for longer text.", "Appearance", false, "boolean"),
    ...previewArgTypes,
  },
  render: (a) => <Field {...a} />,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;

export const Playground: S = { parameters: code((a: Args) => [jsx("Label", { htmlFor: "field" }, a.label + (a.aiFilled ? " <AiStar />" : "")), jsx(a.multiline ? "Textarea" : "Input", { id: "field", placeholder: a.placeholder, defaultValue: a.value, disabled: a.disabled, "aria-invalid": !!a.error }), a.error ? jsx("p", { className: "text-xs text-destructive" }, a.error) : a.hint ? jsx("p", { className: "text-xs text-muted-foreground" }, a.hint) : ""].filter(Boolean).join("\n")) };
export const States: S = {
  render: () => (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Default" placeholder="Tender no." />
      <Field label="Filled" value="CTA-IFM-2026-04" />
      <Field label="AI filled" value="Capital Transit Authority" aiFilled hint="Read from the tender email. Check it." />
      <Field label="Email address" value="name@" error="Enter an email address like name@example.com" />
      <Field label="Disabled" value="Given on create" disabled />
    </div>
  ),
};
export const VIcon: S = {
  name: "With icon",
  render: () => (
    <div className="grid w-80 gap-3">
      <div className="relative">
        <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input aria-label="Shared mailbox" className="pl-8" placeholder="tenders@agfs.demo.example" />
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input aria-label="Search" className="pl-8" placeholder="Search tender, client or location" />
      </div>
    </div>
  ),
};
export const VTextarea: S = {
  name: "Textarea",
  render: () => <Field multiline label="Why reject it?" placeholder="e.g. Outside our service lines this year" hint="Required · the Bid Analyst sees this" />,
};
