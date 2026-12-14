import path from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/nextjs-vite";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, "../..");

// The app's own components (src/components) and theme (src/app/globals.css), documented in Storybook.
// Global guidance (principles, accessibility, usage rules) comes from design-system/src/content/guidelines.json.
const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // Sidebar order, as in the design-system builder portal.
  storySorts: [{ order: [
          "Welcome",
          "Catalogue",
          "Getting started",
          ["Design principles", "*"],
          "Foundations",
          ["Accessibility", "Colors", "Typography", "Spacing", "Grid and layout", "Elevation and shadows", "Border radius", "Iconography", "Design tokens"],
          "Components",
          ["Actions", "Forms", "Navigation", "Data display", "Feedback", "Overlays", "AI", "*"],
          "Patterns",
          ["App shell", "Search and filters", "Email templates", "AI and Copilot interactions", "Forms", "Error handling", "Loading experiences", "*"],
          "Resources",
          ["Installation", "Figma library", "Developer resources", "Release notes", "Contribution guidelines"],
          "*",
        ] }],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/nextjs-vite",
    options: { nextConfigPath: path.join(root, "next.config.ts") },
  },
  staticDirs: [
    { from: "../static", to: "/static" },
    { from: "../src/shell/brand", to: "/brand" },
    { from: "../src/shell/tokens", to: "/tokens" },
  ],
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  core: { disableTelemetry: true },
  // Stories behind the docs pages (playgrounds, variants) stay out of the sidebar, also in the built site.
  // They still open from "Open playground".
  tags: { playground: { hideFromSidebar: true } },
  
  async viteFinal(cfg) {
    cfg.resolve ??= {};
    cfg.resolve.alias = { ...(cfg.resolve.alias as Record<string, string>), "@": path.join(root, "src") };
    // Relative asset URLs, so the build works from any sub-folder (GitHub Pages: /tenders/design-system/).
    cfg.base = "./";
    return cfg;
  },
};

export default config;
