import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NotificationsMenu, NotificationsPreview } from "@/components/notifications-menu";
import { seedState } from "@/lib/mock-data";
import type { Role } from "@/lib/types";
import { arg, code, previewArgTypes } from "../blocks/component-doc";

const ROLES = ["vp", "ops", "analyst"] as const;
const ROLE_LABEL: Record<(typeof ROLES)[number], string> = { vp: "BD Head", ops: "Head of Department", analyst: "Bid Analyst" };
type Args = { role: (typeof ROLES)[number]; open: boolean; dir: string; theme: string };

/** Demo data for one role. The HoD is Layla (Hard FM & MEP), who has a question waiting. */
function demoFor(role: Role) {
  return { ...seedState(), role, opsLine: role === "ops" ? "hard" : "ifm" };
}

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="flex justify-center p-4">{children}</div>
);

const meta = {
  title: "Stories/Components/Overlays/Notifications",
  tags: ["!dev", "!autodocs", "playground"],
  args: { role: "vp", open: true, dir: "auto", theme: "auto" },
  argTypes: {
    role: arg("Whose notifications: each role sees only what needs them.", "Content", "vp", "inline-radio", ROLES),
    open: arg("Show the open menu under the bell.", "State", true, "boolean"),
    ...previewArgTypes,
  },
  render: ({ role, open }) => (
    <Frame>
      <div className="flex flex-col items-end gap-2">
        <NotificationsMenu key={role} demo={demoFor(role)} />
        {open && <NotificationsPreview demo={demoFor(role)} read={1} />}
      </div>
    </Frame>
  ),
} satisfies Meta<Args>;
export default meta;
type S = StoryObj<typeof meta>;

export const Playground: S = {
  parameters: code((a: Args) => [
    `// In the app header, before the profile menu. ${ROLE_LABEL[a.role]}.`,
    "<NotificationsMenu demo={demo} onOpen={(href) => router.push(href)} />",
  ].join("\n")),
};
export const VBdHead: S = { name: "BD Head", args: { role: "vp", open: true }, render: () => <NotificationsPreview demo={demoFor("vp")} read={1} limit={3} /> };
export const VHod: S = { name: "Head of Department", args: { role: "ops", open: true }, render: () => <NotificationsPreview demo={demoFor("ops")} limit={3} /> };
export const VAnalyst: S = { name: "Bid Analyst", args: { role: "analyst", open: true }, render: () => <NotificationsPreview demo={demoFor("analyst")} read={1} limit={3} /> };
export const VClosed: S = { name: "Bell with count", args: { role: "vp", open: false }, render: ({ role }) => (
  <div className="p-6"><NotificationsMenu demo={demoFor(role)} /></div>
) };
