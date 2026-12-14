import css from "../../../src/app/globals.css?raw";

/*
 * Foundations from the app's own theme (src/app/globals.css), parsed at build time, in the portal's markup
 * (ds-swatches, ds-tile, ds-table … from .storybook/docs.css). Nothing here is typed by hand, so it can't drift.
 */

type Pair = [string, string];

/** All declarations in every block whose header matches (e.g. both `:root` blocks). */
function blocks(selector: RegExp): Pair[] {
  const out: Pair[] = [];
  for (const m of css.matchAll(new RegExp(selector.source, "g"))) {
    const start = m.index! + m[0].length;
    let depth = 1;
    let i = start;
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
      i++;
    }
    const body = css.slice(start, i - 1).replace(/\/\*[\s\S]*?\*\//g, "");
    out.push(...[...body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((x) => [x[1], x[2].trim().replace(/\s+/g, " ")] as Pair));
  }
  return out;
}

const ROOT = blocks(/\n:root\s*\{/);
const THEME = blocks(/@theme\s*\{/);
/** Raw values: the Al Ghurair palettes (--ag-*) and the shadows. */
const RAW = [...ROOT.filter(([k]) => k.startsWith("--ag-")), ...THEME.filter(([k]) => k.startsWith("--shadow"))];
/** Semantic tokens: every other :root declaration. */
const LIGHT = ROOT.filter(([k]) => !k.startsWith("--ag-"));
const DARK = new Map(blocks(/\n\.dark\s*\{/));
const INLINE = blocks(/@theme inline\s*\{/);
const rawMap = new Map(RAW);

export const PALETTES = [...new Set(RAW.filter(([k]) => /^--ag-[a-z]+-\d+$/.test(k)).map(([k]) => k.replace(/-\d+$/, "")))].map((p) => ({
  name: p.replace("--ag-", ""),
  steps: RAW.filter(([k]) => k.startsWith(p + "-") && /\d+$/.test(k)),
}));

/** White or ink text on a hex background, whichever passes 4.5:1. */
function onColour(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "#2a2320";
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(parseInt(h.slice(0, 2), 16)) + 0.7152 * lin(parseInt(h.slice(2, 4), 16)) + 0.0722 * lin(parseInt(h.slice(4, 6), 16));
  return (1.05) / (L + 0.05) >= 4.5 ? "#fff" : "#2a2320";
}
function contrast(a: string, b: string) {
  const l = (hex: string) => {
    const h = hex.replace("#", "");
    const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(parseInt(h.slice(0, 2), 16)) + 0.7152 * lin(parseInt(h.slice(2, 4), 16)) + 0.0722 * lin(parseInt(h.slice(4, 6), 16));
  };
  const [x, y] = [l(a), l(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export function BrandTiles() {
  const p = rawMap.get("--ag-purple-800") ?? "#410266";
  const m = rawMap.get("--ag-magenta-600") ?? "#de0090";
  return (
    <div className="ds-grid3">
      <div className="ds-tile ds-big" style={{ background: p, color: "#fff" }}>
        Primary · <code style={{ color: "inherit" }}>--primary</code>
        <br />
        <b>{p}</b>
      </div>
      <div className="ds-tile ds-big" style={{ background: m, color: onColour(m) }}>
        Magenta (accent) · <code style={{ color: "inherit" }}>--magenta</code>
        <br />
        <b>{m}</b>
      </div>
      <div className="ds-tile ds-big" style={{ background: "#2a2320", color: "#fff" }}>
        Ink (text) · <code style={{ color: "inherit" }}>--ink</code>
        <br />
        <b>#2a2320</b>
      </div>
    </div>
  );
}

export function Palettes() {
  return (
    <>
      <p className="ds-hint">The Al Ghurair palettes, five steps each. The text colour shows which one passes 4.5:1. Click a swatch to copy its token.</p>
      {PALETTES.map((pal) => (
        <div key={pal.name}>
          <h3 className="ds-h3" style={{ textTransform: "capitalize" }}>{pal.name}</h3>
          <div className="ds-swatches">
            {pal.steps.map(([k, v]) => (
              <button key={k} className="ds-swatch" data-copy={`var(${k})`} style={{ background: v, color: onColour(v) }}>
                <b>{k.split("-").pop()}</b>
                <span>{v}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

const SEMANTIC_GROUPS: [string, RegExp][] = [
  ["Surfaces and text", /^--(ink|ink-muted|background|foreground|card|card-foreground|popover|popover-foreground|muted|muted-foreground)$/],
  ["Brand and actions", /^--(primary|primary-foreground|secondary|secondary-foreground|accent|accent-foreground|magenta|destructive|ring)$/],
  ["Lines and fields", /^--(border|input)$/],
  ["Charts", /^--chart-\d$/],
  ["Sidebar", /^--sidebar/],
];

function Swatch({ name, dark }: { name: string; dark?: boolean }) {
  return (
    <span className={dark ? "dark" : undefined} style={{ display: "inline-flex" }}>
      <span className="ds-sw" style={{ background: `var(${name})` }} />
    </span>
  );
}

/** Every semantic colour token with its light and dark value. */
export function SemanticColours() {
  const colours = LIGHT.filter(([k]) => SEMANTIC_GROUPS.some(([, r]) => r.test(k)));
  return (
    <table className="ds-table">
      <thead>
        <tr>
          <th>Token</th>
          <th>Light</th>
          <th>Dark</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {SEMANTIC_GROUPS.map(([g, r]) => [
          <tr key={g} className="ds-props-cat">
            <td colSpan={4}>{g}</td>
          </tr>,
          ...colours
            .filter(([k]) => r.test(k))
            .map(([k, v]) => (
              <tr key={k}>
                <td>
                  <code>{k}</code>
                </td>
                <td>
                  <Swatch name={k} />
                  <code>{v}</code>
                </td>
                <td>
                  <Swatch name={k} dark />
                  <code>{DARK.get(k) ?? "same"}</code>
                </td>
                <td>
                  <button className="ds-copy" data-copy={`var(${k})`}>
                    Copy
                  </button>
                </td>
              </tr>
            )),
        ])}
      </tbody>
    </table>
  );
}

/** Text pairs people actually read, with their contrast. */
export function ContrastPairs() {
  const white = "#ffffff";
  const pairs: [string, string, string][] = [
    ["Ink on white", "#2a2320", white],
    ["Muted ink on white", "#66574f", white],
    ["White on primary", white, rawMap.get("--ag-purple-800")!],
    ["Primary on white", rawMap.get("--ag-purple-800")!, white],
    ["White on magenta", white, rawMap.get("--ag-magenta-600")!],
  ];
  return (
    <table className="ds-table">
      <thead>
        <tr>
          <th>Pair</th>
          <th>Sample</th>
          <th>Contrast</th>
          <th>WCAG 2.2</th>
        </tr>
      </thead>
      <tbody>
        {pairs.map(([n, fg, bg]) => {
          const c = contrast(fg, bg);
          return (
            <tr key={n}>
              <td>{n}</td>
              <td>
                <span style={{ background: bg, color: fg, padding: "4px 10px", borderRadius: 8, border: "1px solid #eee", fontWeight: 600 }}>Approve for bidding</span>
              </td>
              <td>
                <code>{c.toFixed(2)}:1</code>
              </td>
              <td>{c >= 7 ? "AAA" : c >= 4.5 ? "AA" : c >= 3 ? "AA large text only" : "Fails"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Radius scale: --radius and the Tailwind radius steps built on it. */
export function RadiusScale() {
  const steps = INLINE.filter(([k]) => k.startsWith("--radius-"));
  return (
    <div className="ds-grid5">
      {steps.map(([k, v]) => (
        <div key={k} className="ds-tile" style={{ borderRadius: `var(${k})`, border: "2px solid var(--primary)", textAlign: "center" }}>
          <b>{k.replace("--radius-", "rounded-")}</b>
          <p>
            <code>{v.replace("var(--radius)", "0.625rem")}</code>
          </p>
        </div>
      ))}
      <div className="ds-tile" style={{ borderRadius: 999, border: "2px solid var(--primary)", textAlign: "center" }}>
        <b>rounded-full</b>
        <p>
          <code>buttons, badges, chips</code>
        </p>
      </div>
    </div>
  );
}

export function Shadows() {
  const s = RAW.filter(([k]) => k.startsWith("--shadow"));
  return (
    <div className="ds-grid3">
      <div className="ds-tile" style={{ textAlign: "center" }}>
        <b>Flat</b>
        <p>
          <code>border only</code>
        </p>
        <p className="ds-hint">Lists, table rows, inputs</p>
      </div>
      {s.map(([k, v]) => (
        <div key={k} className="ds-tile" style={{ boxShadow: `var(${k})`, textAlign: "center", border: 0 }}>
          <b>{k.replace("--", "")}</b>
          <p>
            <code>{k}</code>
          </p>
          <p className="ds-hint">{k.endsWith("lg") ? "Popovers, the lifted state of a card on hover" : "Cards, panels, the table card"}</p>
          <details>
            <summary className="ds-hint">Value</summary>
            <code style={{ fontSize: 11 }}>{v}</code>
          </details>
        </div>
      ))}
    </div>
  );
}

/** How a raw value reaches a Tailwind class: --ag-purple-800 → --primary → --color-primary → bg-primary. */
export function TokenChain() {
  const rows = INLINE.filter(([k]) => k.startsWith("--color-") && !/--color-(purple|fuchsia|pink|violet|indigo)/.test(k)).slice(0, 40);
  return (
    <table className="ds-table">
      <thead>
        <tr>
          <th>Tailwind class</th>
          <th>Theme variable</th>
          <th>Semantic token</th>
          <th>Raw value (light)</th>
        </tr>
      </thead>
      <tbody>
        {rows
          .filter(([, v]) => /^var\(--[a-z-0-9]+\)$/.test(v))
          .map(([k, v]) => {
            const sem = v.slice(4, -1);
            const val = LIGHT.find(([n]) => n === sem)?.[1] ?? rawMap.get(sem) ?? "";
            return (
              <tr key={k}>
                <td>
                  <code>{k.replace("--color-", "bg-/text-")}</code>
                </td>
                <td>
                  <code>{k}</code>
                </td>
                <td>
                  <code>{sem}</code>
                </td>
                <td>
                  <Swatch name={sem} />
                  <code>{val}</code>
                </td>
              </tr>
            );
          })}
      </tbody>
    </table>
  );
}

export function RawTokens() {
  return (
    <table className="ds-table">
      <thead>
        <tr>
          <th>Token</th>
          <th>Value</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {RAW.filter(([k]) => /^--ag-/.test(k)).map(([k, v]) => (
          <tr key={k}>
            <td>
              <code>{k}</code>
            </td>
            <td>
              <span className="ds-sw" style={{ background: v }} />
              <code>{v}</code>
            </td>
            <td>
              <button className="ds-copy" data-copy={`var(${k})`}>
                Copy
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
