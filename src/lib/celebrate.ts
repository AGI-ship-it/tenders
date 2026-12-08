/**
 * "Lead created" celebration: a swarm of pastel confetti capsules lifts off the lead heading and streams along gentle
 * curves into the Lead pipeline step, each piece pointing the way it travels; the step pulses as they land. Plain DOM + Web Animations, so it survives the form re-rendering
 * underneath. Skipped entirely for people who prefer reduced motion.
 */
const COLORS = ["#6f9de8", "#8fd18f", "#e79bc3", "#f0cd6a", "#9b8be0", "#b8a9f0"];
const PIECES = 56;
const FLIGHT_MS = 1000;
const STAGGER_MS = 14;

export function celebrateLeadCreated(from: HTMLElement) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target =
    document.querySelector<HTMLElement>('[data-step-target="/pipeline"]') ??
    document.querySelector<HTMLElement>('header a[href="/pipeline"]');
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const sx = a.left + a.width / 2;
  const sy = a.top + a.height / 2;
  const ex = b.left + b.width / 2;
  const ey = b.top + b.height / 2;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "100", overflow: "hidden" });
  document.body.appendChild(layer);

  const flights: Promise<unknown>[] = [];
  for (let i = 0; i < PIECES; i++) {
    // Capsules of varied length and weight, like the reference confetti.
    const h = 3 + Math.random() * 4;
    const w = h * (1.8 + Math.random() * 2.2);
    const piece = document.createElement("span");
    Object.assign(piece.style, {
      position: "absolute",
      left: "0",
      top: "0",
      width: `${w}px`,
      height: `${h}px`,
      borderRadius: "999px",
      background: COLORS[i % COLORS.length],
      opacity: "0",
    });
    layer.appendChild(piece);

    // Start scattered along the heading; each piece bends its own way, so the stream reads as a loose swarm.
    const ox = sx + (Math.random() - 0.5) * Math.max(a.width, 120);
    const oy = sy + (Math.random() - 0.5) * 40;
    const cx = (ox + ex) / 2 + (Math.random() - 0.5) * 420;
    const cy = (oy + ey) / 2 + (Math.random() - 0.5) * 260 - 80;
    const at = (p: number) => ({
      x: (1 - p) ** 2 * ox + 2 * (1 - p) * p * cx + p ** 2 * ex,
      y: (1 - p) ** 2 * oy + 2 * (1 - p) * p * cy + p ** 2 * ey,
    });
    const wobble = (Math.random() - 0.5) * 50;
    const frames: Keyframe[] = [];
    const steps = 20;
    for (let k = 0; k <= steps; k++) {
      const p = k / steps;
      const { x, y } = at(p);
      // Point along the path (tangent), with a little wobble so it does not look mechanical.
      const ahead = at(Math.min(1, p + 0.02));
      const behind = at(Math.max(0, p - 0.02));
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI + wobble * Math.sin(p * Math.PI * 2);
      frames.push({
        transform: `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${angle}deg) scale(${1 - 0.45 * p})`,
        opacity: p < 0.06 ? p / 0.06 : p > 0.9 ? (1 - p) / 0.1 : 1,
        offset: p,
      });
    }
    flights.push(
      piece.animate(frames, {
        duration: FLIGHT_MS + Math.random() * 400,
        delay: i * STAGGER_MS + Math.random() * 60,
        easing: "cubic-bezier(0.45, 0, 0.3, 1)",
        fill: "forwards",
      }).finished,
    );
  }

  // The step pulses as the first pieces arrive.
  window.setTimeout(() => {
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }], {
      duration: 500,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    });
  }, FLIGHT_MS * 0.85);

  window.setTimeout(() => Promise.all(flights).finally(() => layer.remove()), FLIGHT_MS);
}
