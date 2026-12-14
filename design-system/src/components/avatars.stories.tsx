import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { initials: string; size: "sm" | "default" | "lg"; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Data display/Avatars",
  tags: ["!dev", "!autodocs", "playground"],
  args: { initials: "CP", size: "lg", dir: "auto", theme: "auto" },
  argTypes: {
    initials: arg("Two letters of the person's name.", "Content", "CP", "text"),
    size: arg("sm 24 · default 32 · lg 40 px.", "Appearance", "default", "inline-radio", ["sm", "default", "lg"]),
    ...previewArgTypes,
  },
  render: ({ initials, size }) => <Avatar size={size}><AvatarFallback>{initials}</AvatarFallback></Avatar>,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Avatar", { size: a.size === "default" ? undefined : a.size }, `<AvatarFallback>${a.initials}</AvatarFallback>`)) };
export const VSizes: S = { name: "Sizes", render: () => <div className="flex items-center gap-3">{(["sm", "default", "lg"] as const).map((s) => <Avatar key={s} size={s}><AvatarFallback>RP</AvatarFallback></Avatar>)}</div> };
export const VPeople: S = {
  name: "People in the flow",
  render: () => (
    <div className="grid gap-3 text-sm">
      {[["CP", "Cassandra Panot", "Bid Analyst"], ["RP", "Romulo Panes", "BD Head"], ["OR", "Omar Rahman", "HoD, Integrated FM"]].map(([i, n, r]) => (
        <div key={n} className="flex items-center gap-3"><Avatar><AvatarFallback>{i}</AvatarFallback></Avatar><div><p className="font-semibold">{n}</p><p className="text-xs text-muted-foreground">{r}</p></div></div>
      ))}
    </div>
  ),
};
export const VGroup: S = { name: "Group", render: () => <AvatarGroup>{["CP", "RP", "OR"].map((i) => <Avatar key={i}><AvatarFallback>{i}</AvatarFallback></Avatar>)}<AvatarGroupCount>+2</AvatarGroupCount></AvatarGroup> };
