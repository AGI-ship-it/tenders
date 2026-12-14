import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const KINDS = ["success", "info", "warning", "error"] as const;
type Args = { kind: (typeof KINDS)[number]; message: string; description: string; dir: string; theme: string };
const show = (a: Pick<Args, "kind" | "message" | "description">) => toast[a.kind](a.message, { description: a.description || undefined });
const meta = {
  title: "Stories/Components/Feedback/Toast notifications",
  tags: ["!dev", "!autodocs", "playground"],
  args: { kind: "success", message: "Lead created in D365", description: "LEAD-48211 · sent to the BD Head", dir: "auto", theme: "auto" },
  argTypes: {
    kind: arg("Tone and icon.", "Appearance", "success", "inline-radio", KINDS),
    message: arg("What happened. One short line.", "Content", "", "text"),
    description: arg("Detail or next step (optional).", "Content", "", "text"),
    ...previewArgTypes,
  },
  render: (a) => <Button size="lg" variant="outline" onClick={() => show(a)}>Show toast</Button>,
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => `toast.${a.kind}("${a.message}"${a.description ? `, { description: "${a.description}" }` : ""});`) };
export const VKinds: S = {
  name: "Kinds",
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast.success("Approved for bidding", { description: "Opportunity OPP-20931 created" })}>Success</Button>
      <Button variant="outline" onClick={() => toast.info("Asked Omar Rahman", { description: "Reply within 24 h" })}>Info</Button>
      <Button variant="outline" onClick={() => toast.warning("Mailbox disconnected", { description: "Reconnect to keep reading tenders" })}>Warning</Button>
      <Button variant="outline" onClick={() => toast.error("Couldn't reach D365", { description: "Nothing was created. Try again." })}>Error</Button>
    </div>
  ),
};
