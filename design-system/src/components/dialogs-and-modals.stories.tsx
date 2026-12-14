import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

type Args = { title: string; description: string; confirm: string; destructive: boolean; dir: string; theme: string };
const meta = {
  title: "Stories/Components/Overlays/Dialogs and modals",
  tags: ["!dev", "!autodocs", "playground"],
  args: { title: "Reject this lead?", description: "The Bid Analyst sees your reason. The lead is closed in D365.", confirm: "Reject", destructive: true, dir: "auto", theme: "auto" },
  argTypes: {
    title: arg("A question or the action.", "Content", "", "text"),
    description: arg("What will happen.", "Content", "", "text"),
    confirm: arg("Main button: the verb from the title.", "Content", "", "text"),
    destructive: arg("The action can't be undone.", "Appearance", false, "boolean"),
    ...previewArgTypes,
  },
  render: ({ title, description, confirm, destructive }) => (
    <Dialog>
      <DialogTrigger render={<Button size="lg" variant={destructive ? "destructive" : "default"} />}>{confirm}…</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
        <div className="grid gap-1.5"><Label htmlFor="r">Reason</Label><Textarea id="r" placeholder="e.g. No capacity until Q3" /></div>
        <DialogFooter>
          <DialogClose render={<Button size="lg" variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button size="lg" variant={destructive ? "destructive" : "default"} />}>{confirm}</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Dialog", {}, [`<DialogTrigger render={<Button${a.destructive ? ' variant="destructive"' : ""} />}>${a.confirm}…</DialogTrigger>`, jsx("DialogContent", {}, [jsx("DialogHeader", {}, [`<DialogTitle>${a.title}</DialogTitle>`, `<DialogDescription>${a.description}</DialogDescription>`]), jsx("DialogFooter", {}, [`<DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>`, `<Button${a.destructive ? ' variant="destructive"' : ""}>${a.confirm}</Button>`])])])) };
export const VConfirm: S = { name: "Confirm", render: () => meta.render!({ ...meta.args, title: "Create lead in D365?", description: "We send it to the BD Head for a decision.", confirm: "Create lead", destructive: false } as Args) };
export const VSheet: S = {
  name: "Side sheet",
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button size="lg" variant="outline" />}>Open sources</SheetTrigger>
      <SheetContent side="right">
        <SheetHeader><SheetTitle>Sources</SheetTitle><SheetDescription>The mailboxes and portals the AI reads every morning.</SheetDescription></SheetHeader>
      </SheetContent>
    </Sheet>
  ),
};
