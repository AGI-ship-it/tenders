import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AiSpark } from "@/components/ai-spark";
import { AiStar, FitPill } from "@/components/fit-pill";
import { NO, YES } from "../lib/samples";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { label: string; note: string; dir: string; theme: string };
const meta = {
  title: "Stories/Components/AI/AI marks",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Why the AI recommends bidding", note: YES.aiNarrative, dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("Accessible name of the AI button.", "Content", "", "text"),
    note: arg("The AI's note, shown on hover or focus.", "Content", "", "text"),
    ...previewArgTypes,
  },
  render: ({ label, note }) => (
    <div className="p-6"><AiSpark label={label}><p className="font-semibold">AI note</p><p>{note}</p></AiSpark></div>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("AiSpark", { label: a.label }, a.note)) };
export const VFit: S = { name: "Fit pill", render: () => <div className="flex gap-2"><FitPill t={YES} /><FitPill t={NO} /></div> };
export const VStar: S = { name: "AI star", render: () => <p className="flex items-center gap-1.5 text-sm font-medium">Client <AiStar className="size-3 text-primary" /></p> };
export const VSpark: S = { name: "AI spark", render: () => <AiSpark label="AI note"><p>{YES.aiNarrative}</p></AiSpark> };
