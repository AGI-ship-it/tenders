import { ExternalLink } from "lucide-react";

/** The design system (Storybook), published next to the app on GitHub Pages. */
const DESIGN_SYSTEM_URL = "https://agi-ship-it.github.io/tenders/design-system/";

export default function DesignSystemPage() {
  return (
    <div className="flex min-h-[75vh] flex-1 flex-col overflow-hidden rounded-2xl bg-card shadow-soft sm:rounded-3xl lg:min-h-0">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <h1 className="truncate text-base font-semibold">Design system</h1>
        <a
          href={DESIGN_SYSTEM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-primary transition-colors hover:bg-muted"
        >
          Open in new tab
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      </div>
      <iframe src={DESIGN_SYSTEM_URL} title="Prospects to Lead design system" className="w-full flex-1 border-0 bg-white" />
    </div>
  );
}
