import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as E from "./emails";

const meta = { title: "Stories/Patterns/Email templates", tags: ["!dev", "!autodocs", "playground"], parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type S = StoryObj<typeof meta>;
export const ApprovalNeeded: S = { render: () => <E.ApprovalNeededEmail /> };
export const DecisionReminder: S = { render: () => <E.DecisionReminderEmail /> };
export const DecisionOverdue: S = { render: () => <E.DecisionReminderEmail overdue /> };
export const AskHod: S = { render: () => <E.AskHodEmail /> };
export const HodReminder: S = { render: () => <E.HodReminderEmail /> };
export const HodReplied: S = { render: () => <E.HodRepliedEmail /> };
export const HodRepliedNo: S = { render: () => <E.HodRepliedEmail interested={false} /> };
export const LeadApproved: S = { render: () => <E.LeadApprovedEmail /> };
export const LeadRejected: S = { render: () => <E.LeadRejectedEmail /> };
export const DailyScan: S = { render: () => <E.DailyScanEmail /> };
export const MailboxDisconnected: S = { render: () => <E.MailboxDisconnectedEmail /> };
