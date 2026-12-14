import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Archive, ExternalLink, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { arg, code, jsx, previewArgTypes } from "../blocks/component-doc";

const SERVICES = ["Integrated FM", "Hard FM / MEP", "Cleaning & Hygiene", "Landscaping", "Security Services", "Pest Control", "Waste Management"];
type Args = { label: string; value: string; size: "sm" | "default"; disabled: boolean; dir: string; theme: string };

const meta = {
  title: "Stories/Components/Forms/Select and dropdown",
  tags: ["!dev", "!autodocs", "playground"],
  args: { label: "Service", value: "Integrated FM", size: "default", disabled: false, dir: "auto", theme: "auto" },
  argTypes: {
    label: arg("Field label.", "Content", "Service", "text"),
    value: arg("Chosen option.", "Content", "Integrated FM", "select", SERVICES),
    size: arg("Trigger height: sm 28, default 32 px.", "Appearance", "default", "inline-radio", ["sm", "default"]),
    disabled: arg("Disables the select.", "State", false, "boolean"),
    ...previewArgTypes,
  },
  render: ({ label, value, size, disabled }) => (
    <div className="grid w-72 gap-1.5">
      <Label>{label}</Label>
      <Select defaultValue={value} key={value} disabled={disabled}>
        <SelectTrigger size={size} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {SERVICES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;
export const Playground: S = { parameters: code((a: Args) => jsx("Select", { defaultValue: a.value, disabled: a.disabled }, [jsx("SelectTrigger", { size: a.size === "default" ? undefined : a.size }, "<SelectValue />"), jsx("SelectContent", {}, `<SelectItem value="${a.value}">${a.value}</SelectItem>`)])) };
export const VGrouped: S = {
  name: "Grouped",
  render: () => (
    <Select defaultValue="Dubai">
      <SelectTrigger className="w-60" aria-label="Emirate"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectGroup><SelectLabel>Priority markets</SelectLabel>{["Dubai", "Abu Dhabi"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectGroup>
        <SelectSeparator />
        <SelectGroup><SelectLabel>Other emirates</SelectLabel>{["Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectGroup>
      </SelectContent>
    </Select>
  ),
};
export const VMenu: S = {
  name: "Action menu",
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}><MoreHorizontal /></DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuLabel>Lead</DropdownMenuLabel>
        <DropdownMenuItem><Pencil /> Edit draft <DropdownMenuShortcut>E</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuItem><ExternalLink /> Open in D365</DropdownMenuItem>
        <DropdownMenuItem><Archive /> Mark not a tender</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive"><Trash2 /> Dismiss</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
