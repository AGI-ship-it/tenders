import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const SIDES = ["top", "right", "bottom", "left"] as const;
type Args = { text: string; side: (typeof SIDES)[number]; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Overlays/Tooltips",
  tags: ["!dev", "!autodocs", "playground"],
  args: { text: "Read from the tender email", side: "top", dir: "auto", theme: "auto" },
  argTypes: {
    text: arg("A short hint. Never the only place for key information.", "Content", "", "text"),
    side: arg("Where it opens.", "Appearance", "top", "inline-radio", SIDES),
    ...previewArgTypes,
  },
  render: ({ text, side }) => (
    <div className="p-10">
      <Tooltip defaultOpen key={side}>
        <TooltipTrigger render={<Button size="icon" variant="ghost" aria-label="About this field" />}><Info /></TooltipTrigger>
        <TooltipContent side={side}>{text}</TooltipContent>
      </Tooltip>
    </div>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Tooltip", {}, [`<TooltipTrigger render={<Button size="icon" variant="ghost" aria-label="About this field" />}><Info /></TooltipTrigger>`, jsx("TooltipContent", { side: a.side === "top" ? undefined : a.side }, a.text)])) };
export const VHover: S = {
  name: "On hover",
  render: () => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>Hover me</TooltipTrigger>
      <TooltipContent>Opens D365 in a new tab</TooltipContent>
    </Tooltip>
  ),
};
