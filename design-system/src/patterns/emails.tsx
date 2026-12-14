import type { ReactNode } from "react";
import { AlarmClock, CircleCheck, CircleX, Inbox, MailWarning, MessageCircleQuestion, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { PrequalBadge } from "@/components/shared";
import { cn } from "@/lib/utils";

/*
 * The emails AGFS Tender Intelligence sends, one per step of the flow:
 *   Bid Analyst creates the lead → BD Head is asked to decide (and reminded) → BD Head may ask the HoD (and the HoD is
 *   reminded) → the HoD's reply goes back to the BD Head → the decision goes back to the Bid Analyst.
 * Plus two for the Bid Analyst's mailbox: the daily scan summary and a disconnected mailbox.
 * Same look as the BD Head email in the app (src/components/hod-email.tsx): brand band, white card, one main button.
 */

export const PEOPLE = {
  analyst: { name: "Cassandra Panot", role: "Bid Analyst" },
  bd: { name: "Romulo Panes", role: "BD Head" },
  hod: { name: "Omar Rahman", role: "HoD, Integrated FM" },
};

export const SAMPLE = {
  id: "TND-2026-0362",
  title: "Integrated FM for metro stations & depots",
  buyer: "Capital Transit Authority",
  deadline: "16 Nov 2026",
  value: "AED 140M",
  leadId: "LEAD-48211",
  oppId: "OPP-20931",
  prequal: true,
  narrative:
    "Solid IFM fit in a priority market. Limited transit references; the BD Head should confirm a transit-specialist partner.",
};

const first = (n: string) => n.split(" ")[0];

/* ------------------------------------------------------------------ building blocks */

/** The mail client's message header: subject, sender, recipient, time. */
function MessageHeader({ subject, to, time }: { subject: string; to: string; time: string }) {
  return (
    <div className="border-b border-[#e1dfdd] bg-white px-6 pt-5 pb-4">
      <h3 className="text-lg font-semibold text-zinc-900">{subject}</h3>
      <div className="mt-3 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#410266] text-xs font-bold text-white">AT</span>
        <div className="min-w-0 flex-1 text-[13px] leading-snug">
          <div className="font-semibold text-zinc-900">AGFS Tender Intelligence</div>
          <div className="text-[#605e5c]">To: {to}</div>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">{time}</span>
      </div>
    </div>
  );
}

/** The HTML email: brand band, body, footer saying why the person gets it. */
export function EmailShell({
  subject,
  to,
  time = "Today 09:12",
  why,
  tone = "brand",
  icon,
  children,
}: {
  subject: string;
  to: { name: string; role: string };
  time?: string;
  /** One line: why this person receives the email. */
  why: string;
  tone?: "brand" | "success" | "danger" | "warning";
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    // Mail renders in its own light theme, whatever the app's appearance.
    <div style={{ colorScheme: "light" }} className="w-full max-w-2xl overflow-hidden rounded-xl bg-white text-zinc-900 shadow-soft ring-1 ring-black/10">
      <MessageHeader subject={subject} to={to.name} time={time} />
      <div className="bg-[#f5f5f5] px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-xl overflow-hidden rounded-md bg-white text-zinc-800 shadow-sm ring-1 ring-black/5">
          <div className="bg-[#410266] px-6 py-4 text-white">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-white/75">
              <Sparkles aria-hidden className="size-3.5" />
              AGFS Tender Intelligence
            </div>
            <h1 className="mt-1 text-lg font-bold leading-snug tracking-tight">{subject}</h1>
          </div>
          {icon && (
            <div
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 text-xs font-semibold",
                tone === "success" && "bg-emerald-50 text-emerald-800",
                tone === "danger" && "bg-rose-50 text-rose-800",
                tone === "warning" && "bg-amber-50 text-amber-900",
                tone === "brand" && "bg-[#f6f0fb] text-[#410266]",
              )}
            >
              {icon}
            </div>
          )}
          <div className="space-y-5 p-6 text-sm">{children}</div>
          <div className="bg-[#faf9f8] px-6 py-3 text-[11px] text-zinc-500">
            Sent by AGFS Tender Intelligence. {why}
          </div>
        </div>
      </div>
    </div>
  );
}

const Muted = ({ children }: { children: ReactNode }) => <p className="text-[#605e5c]">{children}</p>;

/** The tender in brief, as the BD Head email shows it. */
function TenderCard({ withPrequal = true, extra }: { withPrequal?: boolean; extra?: ReactNode }) {
  return (
    <div className="rounded-lg border border-[#e1dfdd] p-4">
      <div className="font-bold text-zinc-900">{SAMPLE.title}</div>
      <div className="mt-0.5 text-zinc-500">
        {SAMPLE.buyer} · {SAMPLE.value} · due {SAMPLE.deadline}
      </div>
      {withPrequal && (
        <>
          <div className="mt-3 flex items-center gap-2 font-semibold text-zinc-900">
            AI pre-qualification <PrequalBadge yes={SAMPLE.prequal} />
          </div>
          <p className="mt-1.5 text-[#605e5c]">{SAMPLE.narrative}</p>
        </>
      )}
      {extra}
    </div>
  );
}

/** A quoted note from a person (the Bid Analyst's note, the BD Head's question, a reject reason). */
function Note({ from, children, tone = "brand" }: { from: string; children: ReactNode; tone?: "brand" | "danger" }) {
  return (
    <div
      className={cn(
        "rounded-r-lg border-l-2 py-2.5 pr-3 pl-4",
        tone === "brand" ? "border-[#410266]/50 bg-[#f6f0fb]" : "border-rose-400 bg-rose-50",
      )}
    >
      <div className="text-xs font-semibold text-zinc-500">{from}</div>
      <p className="mt-1 text-zinc-800 italic">“{children}”</p>
    </div>
  );
}

/** Email buttons: one main action, an optional second. Real emails use links styled as buttons. */
function Actions({ main, second }: { main: string; second?: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <a href="#" onClick={(e) => e.preventDefault()} className="inline-flex h-11 items-center rounded-md bg-[#410266] px-8 font-bold text-white no-underline shadow-sm hover:opacity-90">
        {main}
      </a>
      {second && (
        <a href="#" onClick={(e) => e.preventDefault()} className="inline-flex h-11 items-center rounded-md border border-[#410266]/30 bg-white px-8 font-bold text-[#410266] no-underline hover:bg-[#f6f0fb]">
          {second}
        </a>
      )}
    </div>
  );
}

function Deadline({ children }: { children: ReactNode }) {
  return <p className="border-t border-[#e1dfdd] pt-4 text-xs text-zinc-500">{children}</p>;
}

/* ------------------------------------------------------------------ 1. BD Head: approval needed */

export function ApprovalNeededEmail({ waiting = 2 }: { waiting?: number }) {
  return (
    <EmailShell subject="Approval for bidding needed · due 17 Dec 2026" to={PEOPLE.bd} why="You receive this because you are the BD Head.">
      <p>Dear {first(PEOPLE.bd.name)},</p>
      <Muted>
        {PEOPLE.analyst.name} has created lead {SAMPLE.leadId} in D365 and it needs your decision as BD Head. Approve it,
        reject it, or ask the HoD first.
      </Muted>
      <TenderCard />
      <Note from={`Note from ${PEOPLE.analyst.name}`}>
        Recommend bidding with a transit-specialist subcontractor for station systems. Mobilisation plan attached in bid folder.
      </Note>
      <Actions main="Review & decide" />
      <Deadline>
        Decision needed by <span className="font-semibold text-zinc-800">17 Dec 2026</span>
        {waiting > 0 && ` · ${waiting} other lead${waiting === 1 ? "" : "s"} waiting for you`}
      </Deadline>
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 2. BD Head: reminder */

export function DecisionReminderEmail({ overdue = false }: { overdue?: boolean }) {
  return (
    <EmailShell
      subject={overdue ? "Overdue: approval for bidding" : "Reminder: approval for bidding due tomorrow"}
      to={PEOPLE.bd}
      tone={overdue ? "danger" : "warning"}
      icon={
        <>
          <AlarmClock aria-hidden className="size-4" />
          {overdue ? "The decision was due on 17 Dec 2026" : "Decision due tomorrow, 17 Dec 2026"}
        </>
      }
      why="You receive this because you are the BD Head and the lead is still waiting for you."
    >
      <p>Dear {first(PEOPLE.bd.name)},</p>
      <Muted>
        {overdue
          ? `Lead ${SAMPLE.leadId} is past its decision date. The tender closes on ${SAMPLE.deadline}, so the bid team is waiting on you to start.`
          : `Lead ${SAMPLE.leadId} still needs your decision. It takes about two minutes.`}
      </Muted>
      <TenderCard withPrequal={false} />
      <Actions main="Review & decide" />
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 3. HoD: are you interested? */

export function AskHodEmail() {
  return (
    <EmailShell
      subject="Are you interested in bidding? · reply within 24 h"
      to={PEOPLE.hod}
      tone="brand"
      icon={
        <>
          <MessageCircleQuestion aria-hidden className="size-4" />
          {PEOPLE.bd.name} asks for your view before deciding
        </>
      }
      why="You receive this because you are the HoD of Integrated FM."
    >
      <p>Dear {first(PEOPLE.hod.name)},</p>
      <Muted>
        {PEOPLE.bd.name} (BD Head) is reviewing this tender for your service line. Is Integrated FM interested in bidding?
        Your answer goes straight back to the BD Head.
      </Muted>
      <TenderCard />
      <Note from={`Question from ${PEOPLE.bd.name}`}>Can your team mobilise for 12 stations by March? We would partner for station systems.</Note>
      <Actions main="Interested" second="Not interested" />
      <Deadline>
        Please reply by <span className="font-semibold text-zinc-800">Today 17:00</span> (24 hours). You can add a short
        note with either answer.
      </Deadline>
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 4. HoD: reminder */

export function HodReminderEmail() {
  return (
    <EmailShell
      subject="4 hours left: are you interested in bidding?"
      to={PEOPLE.hod}
      tone="warning"
      icon={
        <>
          <AlarmClock aria-hidden className="size-4" />
          Reply needed by Today 17:00
        </>
      }
      why="You receive this because the BD Head asked you and has no reply yet."
    >
      <p>Dear {first(PEOPLE.hod.name)},</p>
      <Muted>{PEOPLE.bd.name} is waiting for your answer before deciding on this tender. One click is enough.</Muted>
      <TenderCard withPrequal={false} />
      <Actions main="Interested" second="Not interested" />
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 5. BD Head: the HoD replied */

export function HodRepliedEmail({ interested = true }: { interested?: boolean }) {
  return (
    <EmailShell
      subject={`${PEOPLE.hod.name} replied: ${interested ? "interested" : "not interested"}`}
      to={PEOPLE.bd}
      tone={interested ? "success" : "danger"}
      icon={
        interested ? (
          <>
            <ThumbsUp aria-hidden className="size-4" /> Integrated FM is interested in bidding
          </>
        ) : (
          <>
            <ThumbsDown aria-hidden className="size-4" /> Integrated FM is not interested
          </>
        )
      }
      why="You receive this because you asked the HoD."
    >
      <p>Dear {first(PEOPLE.bd.name)},</p>
      <Muted>
        {PEOPLE.hod.name} answered your question. Lead {SAMPLE.leadId} is back in your review for a decision.
      </Muted>
      <TenderCard withPrequal={false} />
      <Note from={`Reply from ${PEOPLE.hod.name}`} tone={interested ? "brand" : "danger"}>
        {interested
          ? "Yes. We can mobilise by March with the Al Qusais team. Agree on a partner for station systems."
          : "No. Our transit team is fully committed until Q3 and we have no station references."}
      </Note>
      <Actions main={interested ? "Approve or reject" : "Review & decide"} />
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 6. Bid Analyst: approved */

export function LeadApprovedEmail() {
  return (
    <EmailShell
      subject={`Approved: ${SAMPLE.title}`}
      to={PEOPLE.analyst}
      tone="success"
      icon={
        <>
          <CircleCheck aria-hidden className="size-4" /> Opportunity {SAMPLE.oppId} created in D365
        </>
      }
      why="You receive this because you created the lead."
    >
      <p>Dear {first(PEOPLE.analyst.name)},</p>
      <Muted>
        {PEOPLE.bd.name} approved lead {SAMPLE.leadId}. We created opportunity {SAMPLE.oppId} in D365, so the bid can start.
      </Muted>
      <TenderCard withPrequal={false} extra={<p className="mt-3 text-xs text-zinc-500">Lead {SAMPLE.leadId} → Opportunity {SAMPLE.oppId}</p>} />
      <Actions main="Open opportunity in D365" second="View in Tender Intelligence" />
      <Deadline>
        The tender closes on <span className="font-semibold text-zinc-800">{SAMPLE.deadline}</span>.
      </Deadline>
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 7. Bid Analyst: rejected */

export function LeadRejectedEmail() {
  return (
    <EmailShell
      subject={`Not bidding: ${SAMPLE.title}`}
      to={PEOPLE.analyst}
      tone="danger"
      icon={
        <>
          <CircleX aria-hidden className="size-4" /> {PEOPLE.bd.name} rejected lead {SAMPLE.leadId}
        </>
      }
      why="You receive this because you created the lead."
    >
      <p>Dear {first(PEOPLE.analyst.name)},</p>
      <Muted>We will not bid for this tender. The lead is closed in D365 with the reason below.</Muted>
      <TenderCard withPrequal={false} />
      <Note from={`Reason from ${PEOPLE.bd.name}`} tone="danger">
        Integrated FM has no capacity until Q3 and we lack transit references. Revisit next cycle.
      </Note>
      <Actions main="View lead" />
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 8. Bid Analyst: daily scan */

const DRAFTS = [
  ["Integrated FM for metro stations & depots", "Capital Transit Authority", "Yes"],
  ["Soft services for a four-mall retail portfolio", "Oasis Retail Holdings", "Yes"],
  ["Pest control for hospital group, 6 sites", "Northern Health Cluster", "No"],
];

export function DailyScanEmail() {
  return (
    <EmailShell
      subject="3 new lead drafts ready to review"
      to={PEOPLE.analyst}
      icon={
        <>
          <Inbox aria-hidden className="size-4" /> Today&rsquo;s scan · 42 emails read · 3 tenders found
        </>
      }
      why="You receive this because you review leads for the connected mailboxes."
    >
      <p>Good morning {first(PEOPLE.analyst.name)},</p>
      <Muted>The AI read the connected mailboxes and drafted a lead for each tender. Check the details and create them in D365.</Muted>
      <ul className="divide-y divide-[#e1dfdd] rounded-lg border border-[#e1dfdd]">
        {DRAFTS.map(([t, b, fit]) => (
          <li key={t} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-zinc-900">{t}</div>
              <div className="truncate text-xs text-zinc-500">{b}</div>
            </div>
            <PrequalBadge yes={fit === "Yes"} />
          </li>
        ))}
      </ul>
      <Actions main="Review drafts" />
      <Deadline>2 emails were not tenders and 1 was already a lead. Nothing was created without you.</Deadline>
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ 9. Bid Analyst: mailbox disconnected */

export function MailboxDisconnectedEmail() {
  return (
    <EmailShell
      subject="Action needed: reconnect tenders@agfs.demo.example"
      to={PEOPLE.analyst}
      tone="warning"
      icon={
        <>
          <MailWarning aria-hidden className="size-4" /> The AI can&rsquo;t read this mailbox
        </>
      }
      why="You receive this because you connected this mailbox."
    >
      <p>Dear {first(PEOPLE.analyst.name)},</p>
      <Muted>
        Microsoft 365 stopped our access to tenders@agfs.demo.example on 14 Dec 2026. This usually happens after a password
        change. Until you reconnect, new tender emails in this mailbox are not read.
      </Muted>
      <Actions main="Reconnect mailbox" />
      <Deadline>Your other mailboxes are still read as usual.</Deadline>
    </EmailShell>
  );
}

/* ------------------------------------------------------------------ overview */

export const EMAILS = [
  { n: 1, name: "Approval needed", to: "BD Head", when: "The Bid Analyst creates a lead in D365", action: "Review & decide", story: "approval-needed" },
  { n: 2, name: "Decision reminder", to: "BD Head", when: "1 day before the 3-day decision date, and once overdue", action: "Review & decide", story: "decision-reminder" },
  { n: 3, name: "Ask the HoD", to: "HoD", when: "The BD Head asks the service line first", action: "Interested / Not interested", story: "ask-hod" },
  { n: 4, name: "HoD reminder", to: "HoD", when: "4 hours before the 24 h reply time ends", action: "Interested / Not interested", story: "hod-reminder" },
  { n: 5, name: "HoD replied", to: "BD Head", when: "The HoD answers; the lead returns to BD Head review", action: "Review & decide", story: "hod-replied" },
  { n: 6, name: "Lead approved", to: "Bid Analyst", when: "The BD Head approves; the opportunity is created", action: "Open opportunity in D365", story: "lead-approved" },
  { n: 7, name: "Lead rejected", to: "Bid Analyst", when: "The BD Head rejects, with a reason", action: "View lead", story: "lead-rejected" },
  { n: 8, name: "Daily scan", to: "Bid Analyst", when: "The daily scan finds new tenders", action: "Review drafts", story: "daily-scan" },
  { n: 9, name: "Mailbox disconnected", to: "Bid Analyst", when: "Microsoft 365 access to a mailbox stops", action: "Reconnect mailbox", story: "mailbox-disconnected" },
];
