import { Divider, Label, Section } from "../components/Page";
import { ColorWaves } from "../components/kit/ColorWaves";
import { MediaFrame } from "../components/kit/MediaFrame";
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

const PHOTOS = [
  { file: "camp", alt: "Everyone at Camp Hard Launch in matching blue shirts", focus: "50% 100%", turn: -5 },
  { file: "peace", alt: "Three friends holding up peace signs in front of a wall of photos", focus: "50% 100%", turn: 3 },
  { file: "field", alt: "Four people with cameras in a field of dry grass", focus: "50% 75%", turn: -2 },
  { file: "pool", alt: "Three friends by a pool, under tall trees", focus: "50% 62%", turn: 5 },
];

const STICKERS = [
  ["hearts.svg", "Hearts"],
  ["i-heart-hl.svg", "I heart HL"],
  ["katakana.svg", "Hard Launch in katakana"],
  ["script.svg", "HL script"],
  ["bubble.svg", "Less-than-three bubble"],
  ["rooting.webp", "We’re rooting for you"],
];

const DO = [
  "Soft, airbrushed skies: blue fading to white",
  "A visible halftone: you should see the dots",
  "Chunky, glossy 3D objects that look like toys",
  "Bright, clean color with lots of paper around it",
];
const DONT = [
  "Stock photography or dark, moody scenes",
  "Hard drop shadows",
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

      <Section title="Cloud shader" notes={<p>On screen the sky is alive: the same clouds drawn in WebGL, drifting slowly.</p>}>
        <SkyShader top={0.35} className="cloud-live" />
      </Section>

      <Section title="Color waves" notes={<p>Light blue, yellow and pink across the top of the blog and about pages. Three soft bands on the clouds’ halftone screen, always in that order.</p>}>
        <ColorWaves className="waves-live" />
        <Label>#86E0FF · #FFF28A · #FFA8EA</Label>
      </Section>

      <Section title="Photos" notes={<p>Real people from our own events, printed as polaroids. Turn each one a few degrees and let them overlap. A blank chin is fine; client work gets a label.</p>}>
        <div className="photo-scatter">
          {PHOTOS.map((p) => (
            <div key={p.file} style={{ rotate: `${p.turn}deg` }}>
              <MediaFrame kind="polaroid">
                <img src={`/brand/photos/${p.file}.webp`} alt={p.alt} style={{ objectPosition: p.focus }} loading="lazy" />
              </MediaFrame>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Stickers" notes={<p>Stuck on top of polaroids and in margins. One or two at a time, turned a little. All are in Downloads.</p>}>
        <div className="sticker-row">
          {STICKERS.map(([file, label]) => (
            <img key={file} src={`/brand/stickers/${file}`} alt={label} loading="lazy" />
          ))}
        </div>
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
