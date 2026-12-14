import { useEffect, useState, type FC, type ReactNode } from "react";
import { Canvas, Controls, Source } from "@storybook/addon-docs/blocks";
import type { ArgTypes } from "@storybook/nextjs-vite";
import guidelines from "../content/guidelines.json";

/*
 * Component page in the design-system builder's portal layout (same markup and classes as its generated pages,
 * styled by .storybook/docs.css): header band with breadcrumb, status, title, summary and links, then the tabs
 * Overview · Playground · Variants · Anatomy · Guidelines · Accessibility · Code.
 * The previews are the app's own React components; the guidance is the global guidance in guidelines.json.
 */

type StoryRef = unknown;
type Guide = { title: string; when: string[]; do: string[]; dont: string[]; a11y: string[]; keys: string[][] };
const GITHUB = "https://github.com/AGI-ship-it/tenders/blob/main/";

export interface ComponentDocProps {
  title: string;
  group: string;
  status?: "Stable" | "Beta" | "Experimental" | "Deprecated";
  summary: string;
  /** The stories module (import * as S from "./x.stories"). Needs Playground; States is optional. */
  stories: { default: { title?: string; argTypes?: Partial<ArgTypes> }; Playground: StoryRef; States?: StoryRef };
  /** Variant stories, each shown under its own heading on the Variants tab. */
  variants?: [string, StoryRef][];
  /** Overview gallery: captioned previews. Defaults to the variant stories. */
  gallery?: [string, ReactNode][];
  /** Wide gallery tiles (tables, navigation). */
  wide?: boolean;
  /** Guidance key in guidelines.json (components). */
  guide?: keyof typeof guidelines.components;
  when?: string[];
  related?: [string, string][];
  parts: string[];
  /** Element, property, token (and an optional swatch colour). */
  style: [string, string, string, string?][];
  extraDo?: string[];
  extraDont?: string[];
  extraA11y?: string[];
  keys?: string[][];
  /** Source file(s) in the repo, e.g. src/components/ui/button.tsx */
  source: string;
  importCode: string;
  /** CSS custom properties this component uses. Values are read live from the app's theme. */
  tokens: string[];
}

/** A token's value as the browser resolves it right now (light or dark), with a swatch for colours. */
export function TokenValue({ name }: { name: string }) {
  const [v, setV] = useState("");
  useEffect(() => {
    const read = () => setV(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => mo.disconnect();
  }, [name]);
  const colour = /^(#|rgb|oklch|oklab|hsl|color)/.test(v);
  return (
    <>
      {colour && <span className="ds-sw" style={{ background: `var(${name})` }} />}
      <code>{v || "—"}</code>
    </>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function List({ items, className = "ds-list" }: { items: string[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

/** Properties table (Code tab) from the Playground story's argTypes, grouped by category. */
function PropsTable({ argTypes }: { argTypes: Partial<ArgTypes> }) {
  const rows = Object.entries(argTypes).filter(([k, a]) => a && !["dir", "theme"].includes(k) && a.table?.disable !== true);
  const cats = [...new Set(rows.map(([, a]) => a!.table?.category ?? "Properties"))];
  return (
    <table className="ds-table ds-props">
      <thead>
        <tr>
          <th>Property</th>
          <th>Type / options</th>
          <th>Default</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {cats.map((c) => [
          <tr key={c} className="ds-props-cat">
            <td colSpan={4}>{c}</td>
          </tr>,
          ...rows
            .filter(([, a]) => (a!.table?.category ?? "Properties") === c)
            .map(([k, a]) => (
              <tr key={k}>
                <td>
                  <code className="ds-prop">{k}</code>
                </td>
                <td>
                  {a!.options ? (
                    (a!.options as string[]).map((o) => (
                      <span key={String(o)} className="ds-opt">
                        {String(o)}
                      </span>
                    ))
                  ) : (
                    <code>{a!.table?.type?.summary ?? "—"}</code>
                  )}
                </td>
                <td>
                  <code>{a!.table?.defaultValue?.summary ?? "—"}</code>
                </td>
                <td>{a!.description}</td>
              </tr>
            )),
        ])}
      </tbody>
    </table>
  );
}

export function ComponentDoc(p: ComponentDocProps) {
  const g = p.guide ? (guidelines.components[p.guide] as Guide) : undefined;
  const when = p.when ?? g?.when ?? [];
  const keys = p.keys ?? g?.keys ?? [];
  const storyId = slug(p.stories.default.title ?? "");
  const gallery =
    p.gallery ??
    (p.variants ?? []).map(([t, s]) => {
      // Rendered as a component, so stories that use hooks work here too.
      const Render = (s as { render?: FC }).render;
      return [t, Render ? <Render /> : null] as [string, ReactNode];
    });
  const tabs = ["Overview", "Playground", "Variants", "Anatomy", "Guidelines", "Accessibility", "Code"];
  return (
    <div className="dsdoc">
      <div className="dstabs">
        {tabs.map((t, i) => (
          <input key={t} type="radio" name="dstab" id={`dst-${slug(t)}`} defaultChecked={i === 0} />
        ))}
        <div className="dsband">
          <div className="dsband-top">
            <p className="dsband-eyebrow">
              <span>Components</span>
              <span aria-hidden="true">/</span>
              <span>{p.group}</span>
              <span className={`ds-status ds-status--${(p.status ?? "Stable").toLowerCase()}`}>{p.status ?? "Stable"}</span>
            </p>
            <h1 className="dsband-title">{p.title}</h1>
            <p className="dsband-lead">{p.summary}</p>
            <p className="dsband-meta">
              <a href={`./?path=/story/${storyId}--playground`} target="_top">
                <i data-lucide="square-play" aria-hidden="true" />
                Open playground
              </a>
              <a href={GITHUB + p.source} target="_blank" rel="noopener">
                <i data-lucide="github" aria-hidden="true" />
                Source
              </a>
            </p>
          </div>
          <div className="dstabs-bar" role="presentation">
            {tabs.map((t) => (
              <label key={t} htmlFor={`dst-${slug(t)}`}>
                {t}
              </label>
            ))}
          </div>
        </div>

        <div className="dstabs-panels">
          {/* Overview */}
          <div className="dstabs-panel p-overview">
            <h2>All variants</h2>
            <div className="dsdoc-html">
              <div className={p.wide ? "ds-gallery ds-gallery--wide" : "ds-gallery"} style={p.wide ? { gridTemplateColumns: "1fr" } : undefined}>
                {gallery.map(([cap, node]) => (
                  <figure key={cap} className="ds-gallery__item">
                    <div className="ds-gallery__stage sb-unstyled">{node}</div>
                    <figcaption>{cap}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
            {when.length > 0 && (
              <>
                <h2>When to use</h2>
                <div className="dsdoc-html">
                  <List items={when} />
                </div>
              </>
            )}
            {p.related && (
              <>
                <h2>Related components</h2>
                <div className="dsdoc-html">
                  <ul className="ds-list">
                    {p.related.map(([label, path]) => (
                      <li key={label}>
                        <a href={`./?path=/docs/${path}--docs`} target="_top">
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>

          {/* Playground */}
          <div className="dstabs-panel p-playground">
            <div className="ds-play">
              <div className="ds-play-stage">
                <Canvas of={p.stories.Playground} sourceState="shown" />
                <p className="ds-hint">
                  The preview and the code update as you change properties. For viewport, background and fullscreen, open
                  the full playground.
                </p>
              </div>
              <div className="ds-play-props">
                <p className="ds-play-h">Properties</p>
                <Controls of={p.stories.Playground} />
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="dstabs-panel p-variants">
            {!!p.stories.States && (
              <>
                <h2>Interaction states</h2>
                <Canvas of={p.stories.States} />
              </>
            )}
            {p.variants && p.variants.length > 0 && (
              <>
                <h2>Variants and sizes</h2>
                {p.variants.map(([t, s]) => (
                  <div key={t}>
                    <h3>{t}</h3>
                    <Canvas of={s} />
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Anatomy */}
          <div className="dstabs-panel p-anatomy">
            <Canvas of={p.stories.Playground} sourceState="none" />
            <h2>Parts</h2>
            <div className="dsdoc-html">
              <ol className="ds-list ds-anatomy">
                {p.parts.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </div>
            <h2>Style</h2>
            <div className="dsdoc-html">
              <table className="ds-table ds-style">
                <thead>
                  <tr>
                    <th>Element</th>
                    <th>Property</th>
                    <th>Token</th>
                  </tr>
                </thead>
                <tbody>
                  {p.style.map(([el, prop, tok, sw], i) => (
                    <tr key={i}>
                      <td>{el}</td>
                      <td>{prop}</td>
                      <td>
                        {sw && <span className="ds-sw" style={{ background: sw }} />}
                        <code className="ds-token">{tok}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Guidelines */}
          <div className="dstabs-panel p-guidelines">
            <h2>Usage</h2>
            <div className="dsdoc-html">
              <List items={when} />
            </div>
            <h2>Do&rsquo;s and Don&rsquo;ts</h2>
            <div className="dsdoc-html">
              <div className="ds-dd">
                <div className="ds-do">
                  <h4>Do</h4>
                  <List items={[...(p.extraDo ?? []), ...(g?.do ?? [])]} className="" />
                </div>
                <div className="ds-dont">
                  <h4>Don&rsquo;t</h4>
                  <List items={[...(p.extraDont ?? []), ...(g?.dont ?? [])]} className="" />
                </div>
              </div>
            </div>
          </div>

          {/* Accessibility */}
          <div className="dstabs-panel p-accessibility">
            <h2>Requirements</h2>
            <div className="dsdoc-html">
              <List items={[...(p.extraA11y ?? []), ...(g?.a11y ?? []), "Meets WCAG 2.2 AA colour contrast.", "Checked in RTL."]} className="ds-list ds-checks" />
            </div>
            {keys.length > 0 && (
              <>
                <h2>Keyboard</h2>
                <div className="dsdoc-html">
                  <table className="ds-table">
                    <thead>
                      <tr>
                        <th>Key</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keys.map(([k, a]) => (
                        <tr key={k}>
                          <td>
                            <kbd>{k}</kbd>
                          </td>
                          <td>{a}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Code */}
          <div className="dstabs-panel p-code">
            <h2>React (synced with the playground)</h2>
            <Source of={p.stories.Playground} />
            <h2>Import</h2>
            <Source language="tsx" code={p.importCode} />
            <h2>Properties</h2>
            <div className="dsdoc-html">
              <PropsTable argTypes={p.stories.default.argTypes ?? {}} />
            </div>
            <h2>Design tokens</h2>
            <div className="dsdoc-html">
              <table className="ds-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Value</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {p.tokens.map((t) => (
                    <tr key={t}>
                      <td>
                        <code>{t}</code>
                      </td>
                      <td>
                        <TokenValue name={t} />
                      </td>
                      <td>
                        <button className="ds-copy" data-copy={`var(${t})`}>
                          Copy
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2>Source</h2>
            <div className="dsdoc-html">
              <p className="ds-classes">
                <a href={GITHUB + p.source} target="_blank" rel="noopener">
                  <code>{p.source}</code>
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** argType helper in the portal's format: description, type, default and category for the Properties table. */
export function arg(
  description: string,
  category: string,
  def: unknown,
  control: "text" | "boolean" | "select" | "inline-radio" | "number",
  options?: readonly string[],
) {
  return {
    description,
    control,
    ...(options ? { options } : {}),
    table: {
      category,
      type: { summary: options ? options.map((o) => `'${o}'`).join(" | ") : control === "boolean" ? "boolean" : control === "number" ? "number" : "string" },
      defaultValue: { summary: def === undefined ? "—" : JSON.stringify(def) },
    },
  };
}

/** The portal's preview-only args: direction and theme as properties of the playground. */
export const previewArgTypes = {
  dir: { description: "Preview direction", control: "inline-radio", options: ["auto", "ltr", "rtl"], table: { category: "Preview" } },
  theme: { description: "Preview theme", control: "inline-radio", options: ["auto", "light", "dark"], table: { category: "Preview" } },
} as const;

/** JSX as text, for the playground's code panel: strings as attributes, true as a bare flag, false/empty dropped. */
export function jsx(tag: string, props: Record<string, unknown> = {}, children?: string | string[]) {
  const attrs = Object.entries(props)
    .filter(([, v]) => v !== false && v !== undefined && v !== "" && v !== null)
    .map(([k, v]) => (v === true ? k : typeof v === "string" ? `${k}="${v}"` : `${k}={${JSON.stringify(v)}}`));
  const open = `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  const kids = Array.isArray(children) ? children.filter(Boolean) : children ? [children] : [];
  if (!kids.length) return `${open} />`;
  const inner = kids.join("\n").split("\n").map((l) => "  " + l).join("\n");
  return `${open}>\n${inner}\n</${tag}>`;
}

/** Story parameters that show generated code for the playground. */
export const code = <A,>(fn: (args: A) => string) => ({
  docs: { source: { transform: (_src: string, ctx: { args: A }) => fn(ctx.args) } },
});
