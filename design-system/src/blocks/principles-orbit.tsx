import { useEffect, useState } from "react";
import { Accessibility, Brain, Ear, Eye, Globe, Hand, Heart, Keyboard, Languages, Layers, Ruler, ShieldCheck, Target, type LucideIcon } from "lucide-react";

/* The eight principles orbiting the system, drawn live so it can move.
   Light lavender scene, purple orbits, white icon dots with label pills, a purple planet at the centre. */

const W = 1884;
const H = 835;
const C = { x: 942, y: 420 };

type Orbit = { rx: number; ry: number; rot: number; dashed?: boolean; dur: number };
const ORBITS: Orbit[] = [
  { rx: 290, ry: 112, rot: -9, dur: 22 },
  { rx: 525, ry: 212, rot: -9, dashed: true, dur: 34 },
  { rx: 745, ry: 298, rot: -12, dur: 48 },
];

/** A point on an orbit; angle in degrees, counter-clockwise from the right. */
function at(o: Orbit, deg: number) {
  const t = (deg * Math.PI) / 180;
  const r = (o.rot * Math.PI) / 180;
  const x = o.rx * Math.cos(t);
  const y = -o.ry * Math.sin(t);
  return { x: C.x + x * Math.cos(r) - y * Math.sin(r), y: C.y + x * Math.sin(r) + y * Math.cos(r) };
}

type Node = [string, LucideIcon, number, number];

const NODES: Node[] = [
  ["Purpose", Target, 0, 182],
  ["Control", Hand, 0, 8],
  ["Consistency", Layers, 1, 128],
  ["Inclusion", Globe, 1, 36],
  ["Trust", ShieldCheck, 1, 258],
  ["Warmth", Heart, 2, 74],
  ["Clarity", Eye, 2, 336],
  ["Craft", Ruler, 2, 206],
];

/** Accessibility: the six areas around the person. */
const A11Y_NODES: Node[] = [
  ["Vision", Eye, 0, 182],
  ["Hearing", Ear, 0, 8],
  ["Mobility", Hand, 1, 132],
  ["Speech and input", Keyboard, 1, 40],
  ["Cognition", Brain, 1, 256],
  ["Arabic and RTL", Languages, 2, 300],
];

const SPARKS: [number, number, number][] = [
  [680, 112, 1], [1578, 142, 0.9], [152, 528, 0.9], [1692, 556, 0.8], [1226, 738, 0.8], [430, 230, 0.6],
];

/** Ellipse as a path (two arcs), starting at angle 0 and running counter-clockwise. */
const ellipsePath = (o: Orbit) =>
  `M ${C.x + o.rx} ${C.y} A ${o.rx} ${o.ry} 0 1 0 ${C.x - o.rx} ${C.y} A ${o.rx} ${o.ry} 0 1 0 ${C.x + o.rx} ${C.y}`;

const sparkPath = (s: number) =>
  `M0 ${-22 * s} C ${3 * s} ${-6 * s} ${6 * s} ${-3 * s} ${22 * s} 0 C ${6 * s} ${3 * s} ${3 * s} ${6 * s} 0 ${22 * s} C ${-3 * s} ${6 * s} ${-6 * s} ${3 * s} ${-22 * s} 0 C ${-6 * s} ${-3 * s} ${-3 * s} ${-6 * s} 0 ${-22 * s} Z`;

export function PrinciplesOrbit({
  nodes = NODES,
  center,
  label = "Design principles: Purpose, Control, Trust, Consistency, Inclusion, Clarity, Craft and Warmth orbit the design system",
}: { nodes?: Node[]; center?: LucideIcon; label?: string } = {}) {
  const Center = center;
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setMotion(!q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  return (
    <div
      className={`pl-orbit${motion ? " is-moving" : ""}`}
      role="img"
      aria-label={label}
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="pl-sphere" cx="35%" cy="30%" r="70%">
            <stop offset="0" stopColor="#f1e4ff" />
            <stop offset=".45" stopColor="#b57cf2" />
            <stop offset="1" stopColor="#6a1fc4" />
          </radialGradient>
          <radialGradient id="pl-core" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#8a2fe0" />
            <stop offset="1" stopColor="#3b0a78" />
          </radialGradient>
          <radialGradient id="pl-halo">
            <stop offset="0" stopColor="#b98af5" stopOpacity=".55" />
            <stop offset="1" stopColor="#b98af5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pl-line" x1="0" x2="1">
            <stop offset="0" stopColor="#c9a2f5" />
            <stop offset="1" stopColor="#9a5be6" />
          </linearGradient>
        </defs>

        {/* soft corner shapes */}
        <path d={`M0 0 H520 C380 40 220 90 0 210 Z`} fill="#efe6fb" opacity=".8" />
        <path d={`M${W} ${H} H1290 C1520 760 1700 680 ${W} 600 Z`} fill="#efe6fb" opacity=".8" />

        {/* faint guide circle and the three orbits */}
        <ellipse cx={C.x} cy={C.y} rx="390" ry="390" fill="none" stroke="#d9c6f3" strokeOpacity=".6" strokeWidth="1.5" />
        {ORBITS.map((o, i) => (
          <g key={i} transform={`rotate(${o.rot} ${C.x} ${C.y})`}>
            <path
              className={o.dashed ? "pl-dash" : undefined}
              d={ellipsePath(o)}
              fill="none"
              stroke="url(#pl-line)"
              strokeWidth={o.dashed ? 2.5 : 3}
              strokeDasharray={o.dashed ? "9 11" : undefined}
              strokeLinecap="round"
              opacity={o.dashed ? 0.8 : 0.9}
            />
            {/* travelling spheres */}
            {[0, 0.5].slice(0, i === 0 ? 1 : 2).map((phase) => (
              <circle
                key={phase}
                r={i === 0 ? 12 : 15}
                fill="url(#pl-sphere)"
                cx={motion ? 0 : C.x + o.rx * (phase ? -1 : 1)}
                cy={motion ? 0 : C.y}
              >
                {motion && (
                  <animateMotion dur={`${o.dur}s`} begin={`-${phase * o.dur}s`} repeatCount="indefinite" path={ellipsePath(o)} />
                )}
              </circle>
            ))}
          </g>
        ))}

        {/* centre planet */}
        <circle className="pl-halo" cx={C.x} cy={C.y} r="150" fill="url(#pl-halo)" />
        <circle cx={C.x} cy={C.y} r="95" fill="url(#pl-core)" />
        {!Center && (
          <g transform={`rotate(-22 ${C.x} ${C.y})`} fill="none" stroke="#fff" strokeLinecap="round">
            <circle cx={C.x} cy={C.y} r="40" strokeWidth="11" />
            <ellipse cx={C.x} cy={C.y} rx="70" ry="24" strokeWidth="9" strokeDasharray="150 42" strokeDashoffset="-62" />
          </g>
        )}

        {/* sparkles */}
        {SPARKS.map(([x, y, s], i) => (
          <path key={i} className="pl-spark" style={{ animationDelay: `${i * 0.7}s`, transformOrigin: `${x}px ${y}px` }} transform={`translate(${x} ${y})`} d={sparkPath(s)} fill="#a875ec" />
        ))}
      </svg>

      {Center && (
        <span className="pl-center" aria-hidden="true">
          <Center strokeWidth={2} />
        </span>
      )}

      {nodes.map(([name, Icon, oi, deg], i) => {
        const p = at(ORBITS[oi], deg);
        const left = p.x < C.x;
        return (
          <span
            key={name}
            className={`pl-node${left ? " is-left" : ""}`}
            style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, animationDelay: `${-i * 0.9}s` }}
            aria-hidden="true"
          >
            <span className="pl-dot">
              <Icon strokeWidth={2} />
            </span>
            <span className="pl-name">{name}</span>
          </span>
        );
      })}
    </div>
  );
}

/** The same scene for Foundations › Accessibility. */
export const AccessibilityOrbit = () => (
  <PrinciplesOrbit
    nodes={A11Y_NODES}
    center={Accessibility}
    label="Accessibility at the centre, with Vision, Hearing, Mobility, Speech and input, Cognition, Arabic and RTL orbiting it"
  />
);
