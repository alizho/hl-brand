import { useState } from "react";
import { Demo, Divider, Section } from "../components/Page";
import { Button } from "../components/kit/Button";
import { Directory } from "../components/kit/Directory";
import { IconButton } from "../components/kit/IconButton";
import { NavMenu } from "../components/kit/NavMenu";
import { Pill } from "../components/kit/Pill";
import { ShineLogo } from "../components/kit/ShineLogo";
import { launches } from "../data/companies";

const MENU = [
  { icon: "/brand/icons/menu-launches.svg", label: "Launches" },
  { icon: "/brand/icons/menu-news.svg", label: "Blog" },
  { icon: "/brand/icons/menu-about.svg", label: "About" },
];

const TIMINGS = [
  ["Press in", "120ms", "scale 0.94–0.96"],
  ["Let go", "340ms", "back to 1"],
  ["Hover tilt (tracking)", "140ms", "5px shift, 14° tilt"],
  ["Hover tilt (release)", "600ms", "back to rest"],
  ["Popover open", "480ms", "scale .95 → 1, blur 6px → 0"],
  ["Popover close", "140–160ms", "no bounce"],
  ["Menu pill slide", "260ms", "position and width together"],
  ["Zine page turn", "560ms", "six strips, bending 14° at each hinge"],
  ["Row opening", "420ms", "height, with the outline stretching along"],
  ["Row entrance", "900ms", "+10px, blur 8px, 80ms stagger"],
  ["Outline dots", "600ms / step", "clockwise march"],
  ["Logo shine", "2400ms", "second band 200ms behind"],
  ["Scroll arrow tug", "3.6s loop", "pulled 5px, springs back"],
];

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

      <Section title="Timing" notes={<p>The numbers behind every interaction on the site.</p>}>
        <table className="timing-table">
          <thead>
            <tr>
              <th>Moment</th>
              <th>Duration</th>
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
          <Demo label="Press + spring" tone="plain">
            <Button>All launches</Button>
            <Pill tone="pink">Hold me</Pill>
          </Demo>
          <Demo label="Hover parallax" tone="plain">
            <IconButton icon="/brand/icons/3d-heart.svg" label="Heart" size={56} />
            <IconButton icon="/brand/icons/3d-star.svg" label="Star" size={56} />
            <IconButton icon="/brand/icons/3d-sparkle.svg" label="Sparkle" size={56} />
          </Demo>
          <Demo label="Logo shine · click" tone="sky">
            <ShineLogo width="86%" />
          </Demo>
          <Demo label="Sliding pill" tone="plain">
            <NavMenu items={MENU} />
          </Demo>
          <Demo label="Scroll tug" tone="sky">
            <span className="tug">
              <img src="/brand/icons/arrow-down.svg" alt="" />
            </span>
          </Demo>
          <Demo label="Entrance" tone="plain">
            <Entrance />
          </Demo>
        </div>
        <Demo label="Dotted outline · sweep the list fast, then slow" tone="plain" center={false}>
          <div className="motion-directory">
            <Directory items={launches.slice(0, 6)} />
          </div>
        </Demo>
      </Section>
    </>
  );
}
