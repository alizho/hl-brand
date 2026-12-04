import { useState, type CSSProperties } from "react";
import { Divider, Label, Section } from "../components/Page";
import { Pill } from "../components/kit/Pill";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789 ! ? . … ~ & : ; ‘ , “ ” — _ @ $ < > [ ] ( ) { } / \\ # + - * % =";

const HIERARCHY = [
  { role: "Display", sample: "Type", font: "Hardlaunch", spec: "Hardlaunch · 121 / 1.12 · −4%", style: { fontFamily: "var(--font-display)", fontSize: "clamp(56px, 8vw, 121px)", letterSpacing: "-0.04em", lineHeight: 1.12, textTransform: "uppercase" } },
  { role: "Title", sample: "Something is coming", font: "Allo SemiBold", spec: "Allo 600 · 64 / auto · −7%", style: { fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: "clamp(36px, 5vw, 64px)", letterSpacing: "-0.07em", lineHeight: 1.05 } },
  { role: "Body", sample: "We get the world to root for you & your company", font: "Allo Regular", spec: "Allo 400 · 24 / auto · −7% (−2% for long copy)", style: { fontFamily: "var(--font-sans)", fontSize: 24, letterSpacing: "-0.07em" } },
  { role: "Label", sample: "New edition", font: "Repro Mono", spec: "Repro Mono · 24 · uppercase", style: { fontFamily: "var(--font-mono)", fontSize: 24, letterSpacing: "-0.01em", textTransform: "uppercase" } },
] satisfies { role: string; sample: string; font: string; spec: string; style: CSSProperties }[];

export function Typography() {
  const [text, setText] = useState("Hard launch");
  const [size, setSize] = useState(120);
  const [weight, setWeight] = useState(500);
  const [round, setRound] = useState(50);

  return (
    <>
      <Divider title="Typography" />

      <Section title="Typefaces" notes={<p>Display is custom made and open source. <a href="https://github.com/joshpuckett/allo" target="_blank" rel="noreferrer">Allo</a> is by Josh Puckett, open source under the SIL OFL. Repro Mono is licensed from Dinamo.</p>}>
        <div className="faces">
          <div className="face">
            <span className="caption">Display</span>
            <span className="face-sample face-display">Hard launch</span>
            <span className="face-meta">
              <span>Hardlaunch Regular</span>
              <a href="https://github.com/alizho/hard-launch-font" target="_blank" rel="noreferrer">Custom · open source ↗</a>
            </span>
          </div>
          <div className="face">
            <span className="caption">Primary</span>
            <span className="face-sample face-allo">Allo</span>
            <span className="face-weights">
              <span style={{ fontWeight: 400 }}>Regular</span>
              <span style={{ fontWeight: 500 }}>Medium</span>
              <span style={{ fontWeight: 600 }}>Semibold</span>
              <span style={{ fontWeight: 700 }}>Bold</span>
            </span>
            <span className="face-meta">
              <span>Variable: wght, opsz, ROND</span>
              <a href="https://github.com/joshpuckett/allo" target="_blank" rel="noreferrer">By Josh Puckett · open source ↗</a>
            </span>
          </div>
          <div className="face">
            <span className="caption">Supporting</span>
            <span className="face-sample face-mono">Repro Mono</span>
            <span className="face-meta">
              <span>Regular, uppercase</span>
              <a href="https://abcdinamo.com" target="_blank" rel="noreferrer">From Dinamo Typefaces ↗</a>
            </span>
          </div>
        </div>
      </Section>

      <Section title="Hierarchy" notes={<p>Four levels, from the deck. Allo is always set tight. Long paragraphs on screen can open to −2% so they stay easy to read.</p>}>
        <div className="hierarchy">
          {HIERARCHY.map((h) => (
            <div key={h.role} className="hierarchy-row">
              <div className="hierarchy-side">
                <span className="hierarchy-role">{h.role}</span>
                <span className="caption">{h.spec}</span>
              </div>
              <span className="hierarchy-sample" style={h.style}>
                {h.sample}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Hardlaunch" notes={<p>Single weight, all caps, blocky letters with soft corners. Big announcements only: headlines, logos, section titles. Never for sentences.</p>}>
        <div className="tester">
          <div className="tester-controls">
            <label className="tester-field">
              <span className="caption">Text</span>
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={40} spellCheck={false} />
            </label>
            <label className="tester-field">
              <span className="caption">Size · {size}px</span>
              <input type="range" min={32} max={220} value={size} onChange={(e) => setSize(Number(e.target.value))} />
            </label>
          </div>
          <div className="tester-stage">
            <span className="tester-display" style={{ fontSize: size }}>
              {text || " "}
            </span>
          </div>
          <p className="glyphs">{GLYPHS}</p>
        </div>
      </Section>

      <Section title="Allo" notes={<p>Allo’s variable axes. The brand always sets ROND at 50: soft corners that still read as type.</p>}>
        <div className="tester">
          <div className="tester-controls">
            <label className="tester-field">
              <span className="caption">Weight · {weight}</span>
              <input type="range" min={100} max={900} step={10} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
            </label>
            <label className="tester-field">
              <span className="caption">Roundness · {round}</span>
              <input type="range" min={0} max={100} value={round} onChange={(e) => setRound(Number(e.target.value))} />
            </label>
          </div>
          <p className="allo-sample" style={{ fontWeight: weight, fontVariationSettings: `"ROND" ${round}` }}>
            Everyone wants to root for someone. We’ll make them root for your hard launch.
          </p>
        </div>
      </Section>

      <Section title="Labels" notes={<p>Repro Mono, uppercase, for running heads, dates, captions and pills. Short: two or three words.</p>}>
        <div className="label-demo">
          <div className="running-head label-head">
            <span>Brand guidelines</span>
            <span>Typography</span>
            <span>Dec 2026</span>
          </div>
          <div className="label-pills">
            <Pill tone="white">Ghost</Pill>
            <Pill tone="yellow">Tomo</Pill>
            <Pill tone="green">Eigen</Pill>
            <Pill tone="blue">2026</Pill>
            <Pill tone="pink">2026</Pill>
          </div>
        </div>
      </Section>

      <Section title="Application" notes={<p>From the deck: the big type sits on sky, the small type stays out of its way.</p>}>
        <div className="type-apps">
          {["type-cover", "type-hl", "type-recap"].map((f) => (
            <figure key={f}>
              <img src={`/brand/applications/${f}.png`} alt="" loading="lazy" />
            </figure>
          ))}
        </div>
        <Label>Cover · Poster · Editorial</Label>
      </Section>
    </>
  );
}
