import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { label: string; checked: boolean; indeterminate: boolean; disabled: boolean; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Forms/Checkbox and radio",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Inbox / Tenders", checked: true, indeterminate: false, disabled: false, dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("Option text. Click it to toggle.", "Content", "Inbox / Tenders", "text"),
    checked: arg("Checked.", "State", true, "boolean"),
    indeterminate: arg("Some items below are chosen.", "State", false, "boolean"),
    disabled: arg("Disables the checkbox.", "State", false, "boolean"),
    ...previewArgTypes,
  },
  render: ({ label, checked, indeterminate, disabled }) => (
    <Label className="flex items-center gap-2 font-normal">
      <Checkbox key={String(checked) + indeterminate} defaultChecked={checked} indeterminate={indeterminate} disabled={disabled} /> {label}
    </Label>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Label", {}, [jsx("Checkbox", { defaultChecked: a.checked, indeterminate: a.indeterminate, disabled: a.disabled }), a.label])) };
export const States: S = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      <Label className="flex items-center gap-2 font-normal"><Checkbox /> Off</Label>
      <Label className="flex items-center gap-2 font-normal"><Checkbox defaultChecked /> On</Label>
      <Label className="flex items-center gap-2 font-normal"><Checkbox indeterminate /> Some</Label>
      <Label className="flex items-center gap-2 font-normal text-muted-foreground"><Checkbox disabled /> Disabled</Label>
      <Label className="flex items-center gap-2 font-normal"><Checkbox aria-invalid /> Invalid</Label>
    </div>
  ),
};
export const VFolders: S = {
  name: "Folder list",
  render: () => (
    <fieldset className="grid gap-2.5">
      <legend className="mb-1 text-sm font-semibold">Folders the AI reads</legend>
      {([["Inbox", true], ["Inbox / Tenders", true], ["Junk Email", false], ["Archive", false]] as const).map(([f, on]) => (
        <Label key={f} className="flex items-center gap-2 font-normal"><Checkbox defaultChecked={on} /> {f}</Label>
      ))}
    </fieldset>
  ),
};
