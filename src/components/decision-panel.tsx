"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePlus2,
  Mail,
  MessageCircleQuestion,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { askHod, currentUser, decide, recordHodReply, useDemo } from "@/lib/store";
import { PEOPLE, serviceLineFor } from "@/lib/mock-data";
import { aiPrequalified } from "@/lib/scoring";
import { daysUntil, formatDate, formatDateTime, hoursLeft, timeAgo } from "@/lib/format";
import type { ApprovalRecord, OpsInput, Tender } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { D365, boldD365 } from "@/components/shared";
import { openAskHodEmail, openHodEmail } from "@/components/hod-email";

/**
 * The "what happens next" panel for a lead, adapted to role and status, in three parts: the action for whoever has the
 * lead now (the BD Head's decision, the HoD's reply, or a hint for everyone else), the approval chain as a timeline,
 * and the Dynamics 365 records. The BD Head approves (creates the D365 opportunity) or rejects; when they want a
 * service line's view first, they ask its HoD, who replies interested or not (24 h), and the lead comes back to them.
 */
export function DecisionPanel({ tender, rationaleHref }: { tender: Tender; rationaleHref?: string }) {
  const demo = useDemo()!;
  const role = demo.role;
  const me = currentUser(demo);
  const a = tender.approval;
  const s = tender.status;
  const bd = PEOPLE.vp;
  const ops = tender.opsInput;
  const iAmTheHod = role === "ops" && ops?.person === me.name;

  return (
    <div className="space-y-7">
      {s === "Draft" &&
        (role === "analyst" ? (
          <Button className="w-full" size="lg" nativeButton={false} render={<Link href={`/inbox?id=${encodeURIComponent(tender.id)}`} />}>
            <FilePlus2 /> Review draft & create lead
          </Button>
        ) : (
          <RoleHint text="The AI prepared a lead draft. Waiting for the Bid Analyst to review it and create the lead in D365." />
        ))}

      {s === "BD Head review" &&
        (role === "vp" ? (
          <YourDecision tender={tender} canAsk={!ops} />
        ) : (
          <FollowCard tender={tender} showEmail={role === "analyst"}>
            You can follow this lead here. {bd.name} (BD Head) decides: approve or reject it{ops ? "" : ", or ask the HoD first"}.
          </FollowCard>
        ))}

      {s === "Awaiting HoD" && ops && (iAmTheHod ? <HodReply tender={tender} ops={ops} /> : <HodWait tender={tender} ops={ops} canDecide={role === "vp"} showEmail={role === "analyst"} />)}

      {a && <ApprovalChain tender={tender} approval={a} ops={ops} />}

      <RecordsCard tender={tender} rationaleHref={rationaleHref} />
    </div>
  );
}

function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-2xl border bg-card p-5 shadow-soft", className)}>{children}</div>;
}

/** For whoever follows the lead without deciding (the Bid Analyst, or an HoD after replying), with the BD Head's email preview for the analyst. */
function FollowCard({ tender, showEmail, children }: { tender: Tender; showEmail: boolean; children: React.ReactNode }) {
  return (
    <Card className="flex flex-wrap items-center gap-4">
      <p className="min-w-56 flex-1 text-sm text-pretty text-muted-foreground">{children}</p>
      {showEmail && <PreviewEmailButton tender={tender} />}
    </Card>
  );
}

function PreviewEmailButton({ tender }: { tender: Tender }) {
  return (
    <Button variant="outline" size="lg" title={`The email ${PEOPLE.vp.name} receives`} onClick={() => openHodEmail(tender.id)}>
      Preview email <Mail />
    </Button>
  );
}

function RoleHint({ text }: { text: string }) {
  return <p className="rounded-lg border border-dashed bg-muted/30 p-3 text-sm text-muted-foreground">{text}</p>;
}

export function hodText(o: OpsInput): string {
  if (o.reply) return o.repliedAt ? `${o.reply} · ${timeAgo(o.repliedAt).toLowerCase()}` : o.reply;
  return hoursLeft(o.dueAt) > 0
    ? `Awaiting reply · ${hoursLeft(o.dueAt)} h left`
    : `Overdue · ${o.remindersSent} reminder${o.remindersSent === 1 ? "" : "s"} sent`;
}

/**
 * The BD Head's decision card: Approve (creates the D365 opportunity and hands it to the bidding agent), Reject (with a
 * reason), or ask the service line's HoD first. Reject and Ask open a short message field in place.
 */
function YourDecision({ tender, canAsk, embedded }: { tender: Tender; canAsk: boolean; embedded?: boolean }) {
  const line = serviceLineFor(tender.category);
  const ops = tender.opsInput;
  const [mode, setMode] = useState<"idle" | "reject" | "ask">("idle");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("Are we interested in bidding for this one?");

  function approve() {
    decide(tender.id, "Approved", "");
    toast.success("Opportunity created", {
      description: boldD365(`Lead ${tender.lead.leadId} converted to an opportunity in D365 and handed to the bidding agent.`),
      duration: 8000,
    });
  }
  function reject() {
    decide(tender.id, "Rejected", reason.trim());
    toast.success("Rejected", { description: boldD365(`Lead ${tender.lead.leadId} disqualified in D365.`) });
  }
  function ask() {
    askHod(tender.id, note.trim());
    toast.success(`Sent to ${line.opsHead}`, { description: "Logged in D365. It comes back to you with their reply." });
  }

  const body = (
    <>
      {!embedded && (
        <>
          <h3 className="font-semibold">Your decision</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {canAsk ? (
              <>
                Approve to create the <D365 /> opportunity, reject, or check with the service line first.
              </>
            ) : (
              <>
                Approve to create the <D365 /> opportunity, or reject it.
              </>
            )}
          </p>
        </>
      )}

      {ops?.reply && (
        <div
          className={cn(
            "mt-4 rounded-xl px-4 py-3 text-sm ring-1 ring-inset",
            ops.reply === "Interested" ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-rose-50 text-rose-900 ring-rose-200",
          )}
        >
          <span className="font-semibold">{ops.person}</span> replied <span className="font-semibold">{ops.reply.toLowerCase()}</span>.
          It&apos;s yours to decide.
        </div>
      )}

      {mode === "idle" && (
        <div className={cn("flex flex-wrap gap-2", embedded ? "mt-1" : "mt-4")}>
          <Button size="lg" onClick={approve}>
            Approve <CheckCircle2 />
          </Button>
          <Button variant="outline" size="lg" onClick={() => setMode("reject")}>
            Reject <XCircle />
          </Button>
          {canAsk && (
            <Button variant="ghost" size="lg" className="bg-muted hover:bg-muted/70" onClick={() => setMode("ask")}>
              Ask {line.opsHead} first <MessageCircleQuestion />
            </Button>
          )}
        </div>
      )}

      {mode === "reject" && (
        <div className="mt-4 space-y-2">
          <Label htmlFor={`r-${tender.id}`} className="text-xs text-muted-foreground">
            Why reject it? Required · the Bid Analyst sees this
          </Label>
          <Textarea
            id={`r-${tender.id}`}
            rows={2}
            autoFocus
            placeholder="e.g. Outside our service lines this year"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="lg" onClick={() => setMode("idle")}>
              Cancel
            </Button>
            <Button variant="destructive" size="lg" disabled={!reason.trim()} onClick={reject}>
              Reject lead <XCircle />
            </Button>
          </div>
        </div>
      )}

      {mode === "ask" && (
        <div className="mt-4 space-y-2">
          <Label htmlFor={`h-${tender.id}`} className="text-xs text-muted-foreground">
            Message to {line.opsHead} (HoD, {line.name}) · reply within 24 h
          </Label>
          <Textarea id={`h-${tender.id}`} rows={2} autoFocus value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="lg" onClick={() => setMode("idle")}>
              Cancel
            </Button>
            <Button size="lg" onClick={ask}>
              Send to {line.opsHead.split(" ")[0]} <Send />
            </Button>
          </div>
        </div>
      )}
    </>
  );

  return embedded ? body : <Card>{body}</Card>;
}

/** The HoD's 24-hour window, as the BD Head and the Bid Analyst see it. The BD Head can still decide without waiting. */
function HodWait({ tender, ops, canDecide, showEmail }: { tender: Tender; ops: OpsInput; canDecide: boolean; showEmail?: boolean }) {
  const left = hoursLeft(ops.dueAt);
  const pct = Math.min(100, Math.max(0, ((24 - left) / 24) * 100));
  return (
    <Card>
      <h3 className="flex items-center gap-2 font-semibold">
        <Clock className="size-4 text-orange-600" /> Waiting for {ops.person}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        HoD, {ops.line} ·{" "}
        {left > 0
          ? `${left} h left of 24 h to say interested or not`
          : `24 h passed · ${ops.remindersSent} reminder${ops.remindersSent === 1 ? "" : "s"} sent`}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-orange-100">
        <div className="h-full rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-muted/40 p-3">
        <p className="min-w-48 flex-1 text-xs text-pretty text-muted-foreground">
          {ops.person.split(" ")[0]} answers from the email with one click. No sign-in needed.
        </p>
        <Button variant="outline" size="sm" title={`The email ${ops.person} receives`} onClick={() => openAskHodEmail(tender.id)}>
          Open {ops.person.split(" ")[0]}&apos;s email <Mail />
        </Button>
      </div>
      {canDecide ? (
        <details className="group mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
            Decide now without waiting for {ops.person.split(" ")[0]}
          </summary>
          <YourDecision tender={tender} canAsk={false} embedded />
        </details>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <p className="min-w-56 flex-1 text-xs text-pretty text-muted-foreground">
            You can follow this lead here. Then {PEOPLE.vp.name} (BD Head) decides.
          </p>
          {showEmail && <PreviewEmailButton tender={tender} />}
        </div>
      )}
    </Card>
  );
}

/** The HoD's own answer, signed in as the HoD: interested or not. It goes back to the BD Head. */
function HodReply({ tender, ops }: { tender: Tender; ops: OpsInput }) {
  const left = hoursLeft(ops.dueAt);
  function reply(r: NonNullable<OpsInput["reply"]>) {
    recordHodReply(tender.id, r);
    toast.success(`You replied: ${r.toLowerCase()}`, { description: `Logged in D365. Back to ${PEOPLE.vp.name} to decide.` });
  }
  return (
    <Card>
      <h3 className="font-semibold">Your reply</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {PEOPLE.vp.name} asked whether {ops.line} is interested in bidding.{" "}
        <span className={cn("font-medium", left > 0 ? "text-amber-700" : "text-orange-700")}>
          {left > 0 ? `Reply within ${left} h.` : "Your reply is overdue."}
        </span>
      </p>
      {ops.note && <p className="mt-3 rounded-lg bg-muted/50 px-3 py-2 text-sm italic">“{ops.note}”</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="success" size="lg" onClick={() => reply("Interested")}>
          Interested <ThumbsUp />
        </Button>
        <Button variant="outline" size="lg" onClick={() => reply("Not interested")}>
          Not interested <ThumbsDown />
        </Button>
      </div>
    </Card>
  );
}

type StepState = "done" | "current" | "next" | "rejected";
type Tone = "purple" | "green" | "rose" | "amber" | "muted";

interface Step {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
  state: StepState;
  chips: { text: string; tone: Tone }[];
  /** Shown on the right: a time, or "Pending". */
  when?: string;
  note?: string;
}

const ICON_STYLE: Record<StepState, string> = {
  done: "bg-accent text-primary",
  current: "bg-amber-50 text-amber-700 ring-2 ring-amber-100",
  next: "bg-muted text-muted-foreground",
  rejected: "bg-rose-50 text-rose-700",
};

const CHIP_STYLE: Record<Tone, string> = {
  purple: "bg-accent text-primary",
  green: "bg-emerald-50 text-emerald-700",
  rose: "bg-rose-50 text-rose-700",
  amber: "bg-amber-50 text-amber-800",
  muted: "bg-muted text-muted-foreground",
};

/** Every step of the lead's approval as a timeline: lead created, AI checks, the HoD (only when asked), the BD Head's decision, and the opportunity. */
function ApprovalChain({ tender, approval: a, ops }: { tender: Tender; approval: ApprovalRecord; ops?: OpsInput }) {
  const s = tender.status;
  const yes = aiPrequalified(tender);
  const steps: Step[] = [
    {
      key: "lead",
      icon: User,
      title: "Lead created in D365",
      sub: `${a.submittedBy} · Bid Analyst`,
      state: "done",
      chips: [{ text: tender.lead.leadId, tone: "purple" }],
      when: formatDateTime(a.submittedAt),
    },
    {
      key: "ai",
      icon: Bot,
      title: "AI pre-qualification",
      sub: "AI · automated",
      state: "done",
      chips: [
        { text: `Pre-qual · ${yes ? "Yes" : "No"}`, tone: yes ? "green" : "rose" },
        { text: "No conflict of interest", tone: "muted" },
      ],
      when: formatDateTime(a.submittedAt),
    },
  ];
  if (ops) {
    const waiting = s === "Awaiting HoD";
    steps.push({
      key: "hod",
      icon: MessageCircleQuestion,
      title: `Asked ${ops.person} first`,
      sub: `HoD, ${ops.line}`,
      state: ops.reply ? "done" : waiting ? "current" : "next",
      chips: [
        ops.reply
          ? { text: ops.reply, tone: ops.reply === "Interested" ? "green" : "rose" }
          : waiting
            ? { text: hodText(ops), tone: hoursLeft(ops.dueAt) > 0 ? "amber" : "rose" }
            : { text: "No reply · BD Head decided", tone: "muted" },
      ],
      when: formatDateTime(ops.repliedAt ?? ops.askedAt),
      note: ops.note ? `${PEOPLE.vp.name.split(" ")[0]}: ${ops.note}` : undefined,
    });
  }
  const bdState: StepState =
    a.decision === "Approved" ? "done" : a.decision === "Rejected" ? "rejected" : s === "BD Head review" ? "current" : "next";
  steps.push({
    key: "bd",
    icon: a.decision === "Approved" ? CheckCircle2 : a.decision === "Rejected" ? XCircle : Clock,
    title: "BD Head decision",
    sub: `${a.decidedBy ?? PEOPLE.vp.name} · ${PEOPLE.vp.title}`,
    state: bdState,
    chips: [
      a.decision === "Approved"
        ? { text: "Approved", tone: "green" }
        : a.decision === "Rejected"
          ? { text: "Rejected", tone: "rose" }
          : bdState === "current"
            ? { text: "Waiting for a decision", tone: "amber" }
            : { text: "After the HoD replies", tone: "muted" },
    ],
    when: a.decidedAt ? formatDateTime(a.decidedAt) : "Pending",
    note: a.decisionComment || undefined,
  });
  if (tender.opportunity) {
    steps.push({
      key: "opp",
      icon: Trophy,
      title: "Opportunity created in D365",
      sub: `Handed to the ${tender.opportunity.handedTo}`,
      state: "done",
      chips: [{ text: tender.opportunity.oppId, tone: "purple" }],
      when: formatDateTime(tender.opportunity.createdAt),
    });
  }

  return (
    <section>
      <h3 className="mb-4 font-semibold">Approval chain</h3>
      <ol>
        {steps.map((st, i) => (
          <li key={st.key} className="flex gap-3.5">
            <span className="flex flex-col items-center">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", ICON_STYLE[st.state])}>
                <st.icon className="size-4" />
              </span>
              {i < steps.length - 1 && <span className="my-1 w-px flex-1 bg-border" />}
            </span>
            <div className={cn("min-w-0 flex-1", i < steps.length - 1 && "pb-5")}>
              <div className="flex min-h-9 items-center justify-between gap-3">
                <span className="truncate font-medium">{st.title}</span>
                {st.when && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{st.when}</span>}
              </div>
              <div className="-mt-1.5 truncate text-sm text-muted-foreground">{st.sub}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {st.chips.map((c) => (
                  <span key={c.text} className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums", CHIP_STYLE[c.tone])}>
                    {c.text}
                  </span>
                ))}
              </div>
              {st.note && <div className="mt-2 text-xs text-muted-foreground italic">“{st.note}”</div>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The lead and opportunity as they stand in Dynamics 365, with the way to the AI's reasoning. */
function RecordsCard({ tender, rationaleHref }: { tender: Tender; rationaleHref?: string }) {
  const lead = tender.lead;
  const inD365 = !!lead.confirmedBy || !!tender.approval;
  const days = daysUntil(tender.deadline);
  const rows: [string, React.ReactNode][] = [
    ["Lead", inD365 ? <span className="tabular-nums">{lead.leadId}</span> : <span className="text-muted-foreground">Draft · not in D365 yet</span>],
    ["Lead state", lead.state],
    [
      "Opportunity",
      tender.opportunity ? (
        <span className="tabular-nums">{tender.opportunity.oppId}</span>
      ) : (
        <span className="text-muted-foreground">Not created yet</span>
      ),
    ],
    [
      "Bid closes",
      <>
        {formatDate(tender.deadline)}{" "}
        <span className="text-muted-foreground">· {days < 0 ? "closed" : days === 0 ? "today" : `in ${days} days`}</span>
      </>,
    ],
  ];
  return (
    <Card>
      <h3 className="font-semibold">
        <D365 /> records
      </h3>
      <dl className="mt-3 grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="min-w-0 truncate font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        {rationaleHref && (
          <Button variant="link" nativeButton={false} render={<Link href={rationaleHref} />}>
            See the pre-qualification rationale <ArrowUpRight />
          </Button>
        )}
        {inD365 && (
          <Button
            variant="link"
            onClick={() =>
              toast(boldD365(`Opening lead ${lead.leadId} in D365`), {
                description: "Simulated: in the live solution this opens the lead record in Dynamics 365.",
              })
            }
          >
            <span>
              Open in <D365 />
            </span>
            <ExternalLink />
          </Button>
        )}
      </div>
    </Card>
  );
}
