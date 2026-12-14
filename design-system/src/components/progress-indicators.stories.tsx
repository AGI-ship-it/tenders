import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Loader2 } from "lucide-react";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { label: string; value: number; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Feedback/Progress indicators",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Reading emails", value: 64, dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("What is happening, in words.", "Content", "Reading emails", "text"),
    value: arg("Percent done, 0–100.", "State", 64, "number"),
    ...previewArgTypes,
  },
  render: ({ label, value }) => (
    <Progress value={value} className="w-80">
      <ProgressLabel>{label}</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Progress", { value: a.value }, [`<ProgressLabel>${a.label}</ProgressLabel>`, "<ProgressValue />"])) };
export const VSteps: S = {
  name: "Scan steps",
  render: () => (
    <div className="grid w-80 gap-4">
      {[["Reading emails", 100], ["Finding tenders", 64], ["Drafting leads", 0]].map(([l, v]) => (
        <Progress key={l} value={v as number}><ProgressLabel>{l}</ProgressLabel><ProgressValue /></Progress>
      ))}
    </div>
  ),
};
export const VSpinner: S = { name: "Spinner", render: () => <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin text-primary motion-reduce:animate-none" /> Creating lead in D365…</p> };
