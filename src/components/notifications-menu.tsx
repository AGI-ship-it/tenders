"use client";

import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import { Bell, CheckCheck, CircleCheck, CircleX, Hourglass, Inbox, MessageSquareReply } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { actingPerson } from "@/lib/mock-data";
import type { DemoState, Tender } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Note {
  /** Changes when the tender moves on, so a new step shows as unread again. */
  key: string;
  icon: LucideIcon;
  title: string;
  detail: string;
  href: string;
}

const first = (name: string) => name.split(" ")[0];

/** Read items live in localStorage; this event tells the bell to re-read them. */
const READ_EVENT = "p2l-notifications-read";
function subscribe(cb: () => void) {
  window.addEventListener(READ_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(READ_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** What each role needs to know, built from the demo data. */
function notesFor(demo: DemoState): Note[] {
  const notes: Note[] = [];
  const vp = actingPerson("vp");
  const me = actingPerson(demo.role, demo.opsLine);
  const byDue = [...demo.tenders].sort((a, b) => a.deadline.localeCompare(b.deadline));
  const add = (t: Tender, icon: LucideIcon, title: string, detail: string, href: string) =>
    notes.push({ key: `${t.id}:${t.status}:${t.opsInput?.reply ?? ""}`, icon, title, detail, href });

  for (const t of byDue) {
    if (demo.role === "vp") {
      if (t.status === "BD Head review" && t.opsInput?.reply) {
        add(t, MessageSquareReply, `${first(t.opsInput.person)} replied: ${t.opsInput.reply.toLowerCase()}`, t.title, `/approvals?id=${t.id}`);
      } else if (t.status === "BD Head review") {
        add(t, Inbox, "New lead to review", t.title, `/approvals?id=${t.id}`);
      }
    } else if (demo.role === "ops") {
      if (t.status === "Awaiting HoD" && t.opsInput?.person === me.name) {
        add(t, Hourglass, `${first(vp.name)} asks: interested in bidding?`, t.title, `/approvals?id=${t.id}`);
      }
    } else if (t.approval?.decision === "Approved") {
      add(t, CircleCheck, "Approved · opportunity created", t.title, `/opportunity?id=${t.id}`);
    } else if (t.approval?.decision === "Rejected") {
      add(t, CircleX, "Rejected by the BD Head", t.title, "/pipeline");
    }
  }
  return notes;
}

/** The bell before the profile: what needs you, with a count of unread items. */
export function NotificationsMenu({ demo }: { demo: DemoState }) {
  const router = useRouter();
  const storeKey = `p2l-read-${demo.role}-${demo.opsLine ?? ""}`;
  const notes = useMemo(() => notesFor(demo), [demo]);
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storeKey) ?? "[]",
    () => "[]",
  );
  const read = useMemo<string[]>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, [raw]);

  function save(next: string[]) {
    localStorage.setItem(storeKey, JSON.stringify(next));
    window.dispatchEvent(new Event(READ_EVENT));
  }

  const unread = notes.filter((n) => !read.includes(n.key)).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
          />
        }
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-magenta px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-card">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-xl p-1.5">
        <div className="flex items-center justify-between gap-2 px-2.5 py-2">
          <span className="text-sm font-semibold">Notifications</span>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => save(notes.map((n) => n.key))}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
            >
              <CheckCheck className="size-3.5" /> Mark all as read
            </button>
          )}
        </div>
        {notes.length === 0 ? (
          <p className="px-2.5 pt-1 pb-3 text-sm text-muted-foreground">Nothing new. You&apos;re all caught up.</p>
        ) : (
          <div className="max-h-96 space-y-0.5 overflow-y-auto">
            {notes.map((n) => {
              const isNew = !read.includes(n.key);
              const Icon = n.icon;
              return (
                <DropdownMenuItem
                  key={n.key}
                  onClick={() => {
                    if (isNew) save([...read, n.key]);
                    router.push(n.href);
                  }}
                  className="items-start gap-3 rounded-lg px-2.5 py-2"
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm", isNew ? "font-semibold" : "font-medium")}>{n.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{n.detail}</span>
                  </span>
                  {isNew && <span aria-label="Unread" className="mt-2 size-2 shrink-0 rounded-full bg-magenta" />}
                </DropdownMenuItem>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
