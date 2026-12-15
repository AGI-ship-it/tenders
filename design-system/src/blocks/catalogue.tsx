import type { FC } from "react";
import * as Buttons from "../components/buttons.stories";
import * as Inputs from "../components/inputs.stories";
import * as Select from "../components/select-and-dropdown.stories";
import * as Checkbox from "../components/checkbox-and-radio.stories";
import * as DatePicker from "../components/date-picker.stories";
import * as Tabs from "../components/tabs.stories";
import * as Chips from "../components/status-chips.stories";
import * as Pagination from "../components/pagination.stories";
import * as Tables from "../components/tables-and-data-grids.stories";
import * as Cards from "../components/cards.stories";
import * as Badges from "../components/badges-and-tags.stories";
import * as Avatars from "../components/avatars.stories";
import * as Progress from "../components/progress-indicators.stories";
import * as Toasts from "../components/toast-notifications.stories";
import * as Empty from "../components/empty-states.stories";
import * as Dialogs from "../components/dialogs-and-modals.stories";
import * as Tooltips from "../components/tooltips.stories";
import * as Notifications from "../components/notifications.stories";
import * as Ai from "../components/ai-marks.stories";

/* Catalogue in the portal layout: one card per component with a live preview of the app's real component. */
type Item = [name: string, group: string, summary: string, preview: unknown, scale?: number];
const ITEMS: Item[] = [
  ["Buttons", "Actions", "Start an action: create a lead, approve, reject, export.", Buttons.VVariants],
  ["Inputs", "Forms", "Text fields with the label on top and the hint or error below.", Inputs.VIcon],
  ["Select and dropdown", "Forms", "A custom listbox for one choice, and an action menu.", Select.VGrouped],
  ["Checkbox and radio", "Forms", "Pick any number of options, such as the folders the AI reads.", Checkbox.VFolders],
  ["Date picker", "Forms", "A range calendar for the closing-date filter.", DatePicker.VRange, 0.7],
  ["Tabs", "Navigation", "Switch between views of the same thing.", Tabs.VDefault],
  ["Status chips", "Navigation", "Dashed status chips with counts above a list.", Chips.VList, 0.6],
  ["Pagination", "Navigation", "The range and page buttons under a table.", Pagination.VMany, 0.6],
  ["Tables and data grids", "Data display", "Leads and tenders, one row each, with sortable headers.", Tables.VSimple, 0.5],
  ["Cards", "Data display", "A white surface for one thing: a lead, a stat.", Cards.VLead, 0.75],
  ["Badges and tags", "Data display", "Lead status, AI pre-qualification, service line.", Badges.VStatus],
  ["Avatars", "Data display", "Initials of the people in the flow.", Avatars.VPeople],
  ["Progress indicators", "Feedback", "How far the AI scan is, or that something is working.", Progress.VSteps],
  ["Toast notifications", "Feedback", "A short message after an action.", Toasts.VKinds],
  ["Empty states", "Feedback", "When a list has nothing: what happened and one way back.", Empty.VNoResults, 0.6],
  ["Dialogs and modals", "Overlays", "Stop for one decision, such as a rejection reason.", Dialogs.VConfirm],
  ["Tooltips", "Overlays", "A short hint on hover or focus.", Tooltips.VHover],
  ["Notifications", "Overlays", "The bell with a pink unread count, and what needs you.", Notifications.VClosed],
  ["AI marks", "AI", "The AI spark, the fit pill and the star on AI-filled fields.", Ai.VFit],
];
const GROUPS = ["Actions", "Forms", "Navigation", "Data display", "Feedback", "Overlays", "AI"];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function Catalogue() {
  return (
    <div className="dsdoc-html">
      <div className="ds-cat-tools">
        <label className="sr-only" htmlFor="ds-cat-q">Search components</label>
        <input id="ds-cat-q" className="ds-cat-search h-9 w-full max-w-sm rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50" type="search" placeholder={`Search ${ITEMS.length} components…`} />
        <span className="ds-hint ds-cat-count" aria-live="polite">{ITEMS.length} components</span>
      </div>
      {GROUPS.map((g) => (
        <section key={g} className="ds-cat-group">
          <h2 className="ds-cat-h">{g}</h2>
          <div className="ds-cat-grid">
            {ITEMS.filter((i) => i[1] === g).map(([name, group, summary, story, scale]) => {
              const Render = (story as { render?: FC }).render;
              return (
                <div key={name} className="ds-cat-card" data-name={`${name} ${summary} ${group}`.toLowerCase()}>
                  <div className="ds-cat-prev" inert>
                    <div className="ds-cat-inner" style={scale ? { transform: `scale(${scale})` } : undefined}>{Render && <Render />}</div>
                  </div>
                  <div className="ds-cat-meta">
                    <div className="ds-cat-row">
                      <a className="ds-cat-link" href={`./?path=/docs/components-${slug(group)}-${slug(name)}--docs`} target="_top">{name}</a>
                    </div>
                    <p>{summary}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <p className="ds-hint ds-cat-empty" hidden>No component matches. Try another word.</p>
    </div>
  );
}
