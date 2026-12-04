import { useRef, useState } from "react";
import { Demo, Divider, Section } from "../components/Page";
import { Button } from "../components/kit/Button";
import { Directory } from "../components/kit/Directory";
import { IconButton } from "../components/kit/IconButton";
import { Pill } from "../components/kit/Pill";
import { ShineLogo } from "../components/kit/ShineLogo";
import { SoundToggle } from "../components/kit/SoundToggle";
import { launches } from "../data/companies";
import { easings } from "../data/tokens";

// y(x) samples for an easing, for drawing its curve.
function sample(easing: string, n = 80): [number, number][] {
  const lin = easing.match(/^linear\((.*)\)$/);
  if (lin) {
    const stops = lin[1].split(",").map((s, i, all) => {
      const [v, p] = s.trim().split(/\s+/);
      return [p ? parseFloat(p) / 100 : i / (all.length - 1), parseFloat(v)] as [number, number];
    });
    return stops;
  }
  const [x1, y1, x2, y2] = easing.match(/-?\d*\.?\d+/g)!.map(Number);
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push([3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3, 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3]);
  }
  return pts;
}

const CURVES = [
  { name: "ease-out", value: easings["ease-out"], use: "Everything that enters or settles: fades, slides, the outline’s fade, popovers sliding between words.", ms: "140–900ms" },
  { name: "ease-spring", value: easings["ease-spring"], use: "Things you touch springing back: buttons, icons after hover, the sound icon swap.", ms: "340–600ms" },
  { name: "ease-pop", value: easings["ease-pop"], use: "A gentle overshoot for things that pop open: the example image under the tagline.", ms: "480ms" },
  { name: "ease-shine", value: easings["ease-shine"], use: "Slow to leave, quick through the middle, soft to land. Only for the logo’s light.", ms: "2400ms" },
];

const TIMINGS = [
  ["Press in", "120ms", "ease-out", "scale 0.94–0.96"],
  ["Let go", "340ms", "ease-spring", "back to 1"],
  ["Hover tilt (tracking)", "140ms", "ease-out", "5px shift, 14° tilt"],
  ["Hover tilt (release)", "600ms", "ease-spring", "back to rest"],
  ["Popover open", "480ms", "ease-pop", "scale .95 → 1, blur 6px → 0"],
  ["Popover close", "140–160ms", "ease-out", "no bounce"],
  ["Row entrance", "900ms", "ease-out", "+10px, blur 8px, 80ms stagger"],
  ["Outline dots", "600ms / step", "linear", "clockwise march"],
  ["Logo shine", "2400ms", "ease-shine", "second band 200ms behind"],
  ["Scroll arrow tug", "3.6s loop", "custom", "pulled 5px, springs back"],
];

function Curve({ value }: { value: string }) {
  const pts = sample(value);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(2)} ${(100 - y * 80 - 10).toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="curve" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="90" x2="100" y2="90" className="curve-axis" />
      <line x1="0" y1="10" x2="100" y2="10" className="curve-axis" />
      <path d={d} className="curve-path" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function EasingCard({ name, value, use, ms }: (typeof CURVES)[number]) {
  const dot = useRef<HTMLSpanElement>(null);
  const play = () => {
    const el = dot.current;
    if (!el?.parentElement) return;
    const distance = el.parentElement.clientWidth - el.offsetWidth - 2 * el.offsetLeft;
    el.animate([{ transform: "translateX(0)" }, { transform: `translateX(${distance}px)` }], {
      duration: name === "ease-shine" ? 1600 : 900,
      easing: value,
      fill: "both",
    });
  };
  return (
    <div className="easing-card">
      <div className="easing-head">
        <span className="easing-name">--{name}</span>
        <span className="caption">{ms}</span>
      </div>
      <Curve value={value} />
      <button type="button" className="easing-track" onClick={play} aria-label={`Play ${name}`}>
        <span ref={dot} className="easing-dot" />
      </button>
      <p className="easing-use">{use}</p>
      <code className="easing-code">{value}</code>
    </div>
  );
}

function Entrance() {
  const [run, setRun] = useState(0);
  return (
    <div className="entrance-demo">
      <ul key={run} className="entrance-list">
        {launches.slice(0, 5).map((l, i) => (
          <li key={l.id} style={{ animationDelay: `${i * 80}ms`, color: l.color }}>
            <img src={l.logo} alt="" style={{ width: l.w * 0.8, height: l.h * 0.8 }} />
            {l.name}
          </li>
        ))}
      </ul>
      <Button variant="white" onClick={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}

export function Motion() {
  return (
    <>
      <Divider title="Motion" />

      <Section
        title="Principles"
        notes={<p>Pulled from how hardlaunch.company actually moves.</p>}
      >
        <ol className="principles">
          <li>
            <span>
              <strong>Arrive soft, leave fast.</strong> Entrances fade up from a blur over up to 900ms. Exits take 140ms and never bounce.
            </span>
          </li>
          <li>
            <span>
              <strong>Push back.</strong> Anything pressable scales down on press and springs back with one soft overshoot.
            </span>
          </li>
          <li>
            <span>
              <strong>Follow the cursor, gently.</strong> Icons lean toward the pointer (5px, 14°). Lists keep one outline that springs between rows.
            </span>
          </li>
          <li>
            <span>
              <strong>Earn the big moments.</strong> The logo shine and the intro run once. Repeated actions get quick, quiet motion.
            </span>
          </li>
          <li>
            <span>
              <strong>Respect reduced motion.</strong> Movement is replaced by short fades; nothing slides, tilts or bobs.
            </span>
          </li>
        </ol>
      </Section>

      <Section title="Easing" notes={<p>Four curves. Click a track to play one.</p>}>
        <div className="easing-grid">
          {CURVES.map((c) => (
            <EasingCard key={c.name} {...c} />
          ))}
        </div>
      </Section>

      <Section title="Timing" notes={<p>The numbers behind every interaction on the site.</p>}>
        <table className="timing-table">
          <thead>
            <tr>
              <th>Moment</th>
              <th>Duration</th>
              <th>Easing</th>
              <th>What moves</th>
            </tr>
          </thead>
          <tbody>
            {TIMINGS.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Behaviors" notes={<p>Each one live. Try them with a mouse: hover, press, sweep.</p>}>
        <div className="behavior-grid">
          <Demo label="Press + spring" tone="white">
            <Button>All launches</Button>
            <Pill tone="pink">Hold me</Pill>
          </Demo>
          <Demo label="Hover parallax" tone="white">
            <IconButton icon="/brand/icons/3d-heart.svg" label="Heart" size={56} />
            <IconButton icon="/brand/icons/3d-star.svg" label="Star" size={56} />
            <IconButton icon="/brand/icons/3d-sparkle.svg" label="Sparkle" size={56} />
          </Demo>
          <Demo label="Logo shine · click" tone="sky">
            <ShineLogo width="86%" />
          </Demo>
          <Demo label="Icon swap" tone="white">
            <SoundToggle size={56} initial />
            <span className="caption">Click to swap</span>
          </Demo>
          <Demo label="Scroll tug" tone="sky">
            <span className="tug">
              <img src="/brand/icons/arrow-down.svg" alt="" />
            </span>
          </Demo>
          <Demo label="Entrance" tone="white">
            <Entrance />
          </Demo>
        </div>
        <Demo label="Dotted outline · sweep the list fast, then slow" tone="white" center={false}>
          <div className="motion-directory">
            <Directory items={launches.slice(0, 6)} />
          </div>
        </Demo>
      </Section>
    </>
  );
}
