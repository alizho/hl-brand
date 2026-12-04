import { Divider, Label, Section } from "../components/Page";
import "../components/kit/Button.css";
import { SkyShader } from "../components/kit/SkyShader";
import { routeClick } from "../lib/router";

const GRADIENTS = [
  { name: "Sky", note: "Paper fading into solid blue" },
  { name: "Horizon", note: "A cloud bank rolling in" },
  { name: "Glow", note: "A white sun in a blue field" },
  { name: "Prism", note: "Blue breaking into lime and pink" },
  { name: "Depth", note: "Deep blue overhead, cyan haze" },
  { name: "Haze", note: "Blue thinning to paper, a pink floor" },
];

const DO = [
  "Soft, airbrushed skies: blue fading to white",
  "A visible halftone: you should see the dots",
  "Chunky, glossy 3D objects that look like toys",
  "Bright, clean color with lots of paper around it",
];
const DONT = [
  "Stock photography or dark, moody scenes",
  "Hard drop shadows or flat vector clip art",
  "Muddy gradients that pass through grey",
  "Filling every corner: leave room to breathe",
];

export function Imagery() {
  return (
    <>
      <Divider title="Imagery" />

      <Section
        title="Gradients"
        notes={
          <p>
            Six sky gradients, each run through the risograph treatment. See{" "}
            <a href="/treatment" onClick={routeClick}>
              Treatment
            </a>{" "}
            for how the halftone is made.
          </p>
        }
      >
        <div className="gradient-grid">
          {GRADIENTS.map((g) => (
            <figure key={g.name} className="gradient-card">
              <img src={`/brand/gradients/${g.name.toLowerCase()}.png`} alt={`${g.name} gradient`} loading="lazy" />
              <figcaption>
                <span className="mono-label">gradient/{g.name.toLowerCase()}</span>
                <span>{g.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Cloud shader" notes={<p>On screen the sky is alive: the same clouds drawn in WebGL, drifting slowly. Left is the deck render, right is the live shader.</p>}>
        <div className="cloud-pair">
          <figure>
            <img src="/brand/gradients/cloud-shader.png" alt="Cloud shader render from the deck" />
            <Label>Deck render</Label>
          </figure>
          <figure>
            <SkyShader top={0.35} className="cloud-live" />
            <Label>Live</Label>
          </figure>
        </div>
      </Section>

      <Section
        title="Light bursts"
        notes={
          <p>
            Refraction Studio makes sun flares and prism bursts in the brand colors, with the same risograph print over the
            top. Export PNGs up to 4096px.
          </p>
        }
      >
        <a href="/refraction.html" className="hl-button hl-button-solid imagery-tool-link">
          Open Refraction Studio
        </a>
      </Section>

      <Section title="Direction" notes={<p>What makes an image feel like Hard Launch.</p>}>
        <div className="do-dont">
          <div className="do">
            <span className="mono-label">Do</span>
            <ul>
              {DO.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div className="dont">
            <span className="mono-label">Don’t</span>
            <ul>
              {DONT.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
