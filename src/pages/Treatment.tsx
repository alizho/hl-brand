import { useRef, useState, type PointerEvent } from "react";
import { CodeBlock, CopyButton } from "../components/CodeBlock";
import { Divider, Label, Section } from "../components/Page";
import { Button } from "../components/kit/Button";
import { Deboss } from "../components/kit/Plate";
import { SkyShader } from "../components/kit/SkyShader";
import { RISO_DEFAULTS, RISO_SLIDERS, setRiso, useRiso } from "../lib/riso";

const STEPS = [
  { n: "01", title: "Sky", body: "Brand blue at the top, soft white clouds rising from the bottom. Drawn by the cloud shader." },
  { n: "02", title: "Screen", body: "The haze becomes a halftone: blue dots on a grid turned 27°, shrinking to nothing as the sky turns white." },
  { n: "03", title: "Paper", body: "A layer of white specks at 6% sits over the sky, like ink that didn’t quite take." },
  { n: "04", title: "Type stays clean", body: "Text is never screened or grained. Logos and icons sit above the sky, untouched by default." },
];

// The surfaces that carry debossed words, and the shade each one is pressed in.
const DEBOSSED = [
  { surface: "Plate, polaroid", word: "2026", fill: "#fffefe", ink: "#a8a8a8" },
  { surface: "Video chin", word: "2026", fill: "#ebebeb", ink: "#a3a3a3" },
  { surface: "Site bar", word: "2026", fill: "#a6e2ff", ink: "#0089c8" },
  { surface: "Menu pill", word: "Launches", fill: "#f7fcff", ink: "#00aeff" },
];

export function Treatment() {
  const riso = useRiso();

  return (
    <>
      <Divider title="Treatment" />

      <Section title="Playground" notes={<p>The live shader from hardlaunch.company with every control exposed. Changes apply to every sky on this site until you reset.</p>}>
        <div className="riso-play">
          <SkyShader top={0.28} className="riso-stage">
            <div className="riso-stage-inner">
              <img src="/brand/logo/wordmark-3d.svg" alt="" className="riso-stage-logo" />
            </div>
          </SkyShader>
          <div className="riso-controls">
            <label className="riso-switch">
              <span className="mono-label">Riso effect</span>
              <input type="checkbox" checked={riso.enabled} onChange={(e) => setRiso({ enabled: e.target.checked })} />
            </label>
            <fieldset disabled={!riso.enabled}>
              {RISO_SLIDERS.map(({ key, label, min, max, step, unit }) => (
                <label key={key} className="riso-slider">
                  <span className="riso-slider-row">
                    <span className="caption">{label}</span>
                    <span className="mono-label">
                      {unit ? riso[key] : Math.round(riso[key] * 100)}
                      {unit ?? "%"}
                    </span>
                  </span>
                  <input type="range" min={min} max={max} step={step} value={riso[key]} onChange={(e) => setRiso({ [key]: Number(e.target.value) })} />
                </label>
              ))}
            </fieldset>
            <div className="riso-actions">
              <Button variant="white" onClick={() => setRiso({ ...RISO_DEFAULTS })}>
                Reset
              </Button>
              <CopyButton text={JSON.stringify(riso, null, 2)} label="Copy settings" />
            </div>
          </div>
        </div>
      </Section>

      <Section title="Before / after" notes={<p>Drag across. Left is the smooth shader, right is the same sky with the treatment.</p>}>
        <Compare />
      </Section>

      <Section title="Recipe" notes={<p>Four layers, back to front.</p>}>
        <ol className="recipe">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="recipe-n">{s.n}</span>
              <strong>{s.title}</strong>
              <span>{s.body}</span>
            </li>
          ))}
        </ol>
        <CodeBlock
          title="lib/riso.ts · the look every visitor gets"
          code={`export const RISO_DEFAULTS: RisoSettings = {
  enabled: true,
  halftone: 0.55,   // 0 leaves the clouds smooth, 1 is all dots
  cell: 3,          // distance between dots, in CSS px
  angle: 27,        // screen angle, in degrees
  softness: 0.37,   // 0 is crisp dots, 1 is blurry ones
  density: 1,       // below 1 lets paper show between dots
  grain: 0.06,      // paper specks over the sky
  grainSize: 0.9,   // size of one speck, in CSS px
  assetGrain: 0,    // specks cut out of logos and icons
};`}
        />
      </Section>

      <Section
        title="Deboss"
        notes={
          <p>
            Small mono words pressed into plastic and paper. Fill the letters with a darker shade of the surface, then lay a soft white highlight just below
            them. Never on photos or the sky.
          </p>
        }
      >
        <div className="deboss-grid">
          {DEBOSSED.map((d) => (
            <figure key={d.surface}>
              <div className="deboss-sample" style={{ background: d.fill }}>
                <Deboss color={d.ink} size={30}>
                  {d.word}
                </Deboss>
              </div>
              <figcaption className="caption">
                {d.surface} · {d.ink}
              </figcaption>
            </figure>
          ))}
        </div>
        <CodeBlock
          title="CSS"
          code={`.deboss {
  color: transparent;
  background-color: #a8a8a8; /* a darker shade of the surface */
  background-clip: text;
  text-shadow: 0 0.067em 0.027em rgb(255 255 255 / 0.6);
}`}
        />
      </Section>

      <Section title="In Figma" notes={<p>Static gradients for decks and posters get the same look from the risograph Figma plugin, at the same 27° screen.</p>}>
        <div className="riso-swatches">
          {["sky", "horizon", "glow", "prism", "depth", "haze"].map((g) => (
            <img key={g} src={`/brand/gradients/${g}.png`} alt={`${g} gradient`} loading="lazy" />
          ))}
        </div>
        <Label>Gradient set, risograph plugin output</Label>
      </Section>
    </>
  );
}

// Two skies stacked; the top one is clipped from the left. clip-path is
// composited, so dragging stays smooth.
function Compare() {
  const [at, setAt] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setAt(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={box}
      className="compare"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && drag(e)}
      role="slider"
      aria-label="Before and after"
      aria-valuenow={Math.round(at)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setAt((v) => Math.max(0, v - 5));
        if (e.key === "ArrowRight") setAt((v) => Math.min(100, v + 5));
      }}
    >
      <SkyShader top={0.3} riso={false} grain={false} className="compare-layer" />
      <div className="compare-top" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
        <SkyShader top={0.3} riso className="compare-layer" />
      </div>
      <span className="compare-handle" style={{ left: `${at}%` }} />
      <span className="mono-label compare-tag compare-tag-l">Smooth</span>
      <span className="mono-label compare-tag compare-tag-r">Riso</span>
    </div>
  );
}
