import guidelines from "../content/guidelines.json";

/* Pattern guidance in the portal's markup (ds-dd, ds-do, ds-dont, ds-list), from the global guidance. */
export function PatternRules({ type, extraDo = [], extraDont = [] }: { type?: keyof typeof guidelines.patterns; extraDo?: string[]; extraDont?: string[] }) {
  const p = type ? guidelines.patterns[type] : { do: [], dont: [] };
  return (
    <div className="dsdoc-html">
      <div className="ds-dd">
        <div className="ds-do">
          <h4>Do</h4>
          <ul>{[...extraDo, ...p.do].map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="ds-dont">
          <h4>Don&rsquo;t</h4>
          <ul>{[...extraDont, ...p.dont].map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

export function Lead({ type }: { type: keyof typeof guidelines.patterns }) {
  return <p className="dsdoc-lead">{guidelines.patterns[type].lead}</p>;
}

export function Checks({ items }: { items: string[] }) {
  return (
    <div className="dsdoc-html">
      <ul className="ds-list ds-checks">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}
