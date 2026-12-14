import "@fontsource-variable/geist";
import "./preview.css";
import { useEffect } from "react";
import type { Decorator, Preview } from "@storybook/nextjs-vite";
import { ThemeProvider } from "next-themes";
import { createIcons, icons } from "lucide";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { mountIconGallery } from "../src/shell/icons/gallery.js";
import LUCIDE_NAMES, { version as LUCIDE_VERSION } from "../src/shell/icons/lucide-names.js";
import { init } from "./interactions.js";

/* ---- Portal behaviour from the design-system builder: icons, icon gallery, copy buttons, catalogue search. ---- */
if (typeof window !== "undefined" && !(window as { __dsPortal?: boolean }).__dsPortal) {
  (window as { __dsPortal?: boolean }).__dsPortal = true;
  let t: number | undefined;
  const mountGalleries = () =>
    document.querySelectorAll<HTMLElement>("[data-lucide-gallery]:not([data-ready])").forEach((el) => {
      el.dataset.ready = "";
      mountIconGallery(el, { icons, names: LUCIDE_NAMES, version: LUCIDE_VERSION });
    });
  new MutationObserver(() => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      mountGalleries();
      createIcons({ icons });
      if (document.querySelector("[data-select]:not([data-bound]),[data-datepicker]:not([data-bound])")) init();
    }, 60);
  }).observe(document.documentElement, { childList: true, subtree: true });
  // Design principles: cards scroll to their section on the same page.
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-pr]");
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      const id = a.dataset.pr!;
      const el =
        document.getElementById(id) ||
        document.getElementById("pr-" + id) ||
        [...document.querySelectorAll("h2")].find((h) => h.textContent!.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") === id);
      el?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    },
    true,
  );
  document.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-copy]");
    if (!b) return;
    navigator.clipboard?.writeText(b.dataset.copy!);
    b.classList.add("ds-copied");
    const old = b.tagName === "BUTTON" && b.classList.contains("ds-copy") ? b.textContent : null;
    if (old) b.textContent = "Copied";
    setTimeout(() => {
      b.classList.remove("ds-copied");
      if (old) b.textContent = old;
    }, 1200);
  });
  document.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.matches(".ds-cat-search")) return;
    const q = el.value.trim().toLowerCase();
    let n = 0;
    document.querySelectorAll<HTMLElement>(".ds-cat-card").forEach((c) => {
      const on = !q || c.dataset.name!.includes(q);
      c.hidden = !on;
      if (on) n++;
    });
    document.querySelectorAll<HTMLElement>(".ds-cat-group").forEach((g) => {
      g.hidden = !g.querySelector(".ds-cat-card:not([hidden])");
    });
    const cnt = document.querySelector(".ds-cat-count");
    if (cnt) cnt.textContent = n + (n === 1 ? " component" : " components");
    const empty = document.querySelector<HTMLElement>(".ds-cat-empty");
    if (empty) empty.hidden = n > 0;
  });
}

/* ---- App providers, theme and direction ---- */
const withApp: Decorator = (Story, ctx) => {
  const theme = ctx.args.theme && ctx.args.theme !== "auto" ? ctx.args.theme : ctx.globals.theme === "dark" ? "dark" : "light";
  const dir = ctx.args.dir && ctx.args.dir !== "auto" ? ctx.args.dir : ctx.globals.direction === "rtl" ? "rtl" : "ltr";
  useEffect(() => {
    if (ctx.viewMode !== "story") return;
    const html = document.documentElement;
    html.classList.toggle("dark", theme === "dark");
    html.dataset.theme = theme;
    document.body.dataset.theme = theme;
    html.dir = dir;
    html.lang = dir === "rtl" ? "ar" : "en";
  }, [theme, dir, ctx.viewMode]);
  return (
    <ThemeProvider attribute="class" forcedTheme={ctx.viewMode === "story" ? theme : undefined} enableSystem={false}>
      <TooltipProvider delay={200}>
        <div dir={dir} data-theme={theme} className={theme === "dark" ? "dark bg-background p-4 text-foreground" : undefined}>
          <Story />
        </div>
        <Toaster position="top-right" />
      </TooltipProvider>
    </ThemeProvider>
  );
};

const preview: Preview = {
  decorators: [withApp],
  globalTypes: {
    direction: {
      description: "Text direction",
      toolbar: { title: "Direction", icon: "transfer", items: [{ value: "ltr", title: "LTR (English)" }, { value: "rtl", title: "RTL (Arabic)" }], dynamicTitle: true },
    },
    theme: {
      description: "Theme",
      toolbar: { title: "Theme", icon: "mirror", items: [{ value: "light", title: "Light" }, { value: "dark", title: "Dark" }], dynamicTitle: true },
    },
  },
  initialGlobals: { direction: "ltr", theme: "light" },
  parameters: {
    layout: "padded",
    // Only the documented properties: hide Base UI internals and the preview-only args from the code.
    controls: { expanded: true, sort: "none", exclude: /^(className|render|style|nativeButton|focusableWhenDisabled|children|ref|key)$/ },
    a11y: { test: "todo" },
    nextjs: { appDirectory: true },
    docs: {
      // The code under the playground is the JSX the story renders, so it follows the properties.
      source: { type: "dynamic", excludeDecorators: true },
      toc: {
        headingSelector: "h2, h3",
        ignoreSelector: ".docs-story h2, .docs-story h3, .ds-preview h2, .ds-preview h3, .ds-cat-prev h2, .ds-cat-prev h3",
        title: "On this page",
        disable: false,
      },
    },
    backgrounds: {
      options: { light: { name: "Light", value: "#FFFFFF" }, muted: { name: "Muted", value: "#F4F4F5" }, dark: { name: "Dark", value: "#0B0F14" } },
    },
  },
};

export default preview;
