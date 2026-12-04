import { Divider, Section } from "../components/Page";
import { IconButton } from "../components/kit/IconButton";
import { LogoPlayground } from "../components/kit/LogoPlayground";
import { launches } from "../data/companies";

const ICONS = ["archive", "news", "team", "x", "linkedin", "mail", "sound-on", "sound-off", "play", "video", "calendar", "globe", "cursor", "chat", "sparkle", "heart", "star", "arrow-up-right"];

const SHADOWS = [
  { kind: "Inner shadow", x: 7, y: -3, blur: 26, color: "#000000", alpha: 38 },
  { kind: "Inner shadow", x: 0, y: 3, blur: 3, color: "#000000", alpha: 25 },
  { kind: "Inner shadow", x: -5, y: 24, blur: 17, color: "#FFFFFF", alpha: 63 },
  { kind: "Drop shadow", x: -6, y: 4, blur: 13, color: "#000000", alpha: 21 },
];

export function Iconography() {
  return (
    <>
      <Divider title="Iconography" />

      <Section title="General" notes={<p>Eighteen icons for the site and decks. Hover one to tilt it: it’s the same parallax as the social buttons.</p>}>
        <div className="icon-grid">
          {ICONS.map((name) => (
            <div key={name} className="icon-cell">
              <IconButton icon={`/brand/icons/3d-${name}.svg`} label={name} size={64} />
              <span className="caption">{name}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="On the site" notes={<p>The small set the website ships with: socials, sound, and the scroll arrow. Same treatment, drawn at 32px.</p>}>
        <div className="icon-row">
          {[
            ["x", "X"],
            ["linkedin", "LinkedIn"],
            ["mail", "Email"],
            ["arrow-down", "Scroll"],
          ].map(([file, label]) => (
            <div key={file} className="icon-cell">
              <IconButton icon={`/brand/icons/${file}.svg`} label={label} size={40} />
              <span className="caption">{label}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Company logo treatment"
        notes={<p>Client logos get the same plastic finish so they sit together on the site: three inner shadows and one drop shadow, in each company’s own color.</p>}
      >
        <div className="treatment-split">
          <figure className="treatment-figure">
            <img src="/brand/icons/company-treatment.png" alt="Ghost logo with the 3D treatment applied" />
          </figure>
          <div className="shadow-specs">
            {SHADOWS.map((s, i) => (
              <div key={i} className="shadow-spec">
                <span className="mono-label">{s.kind}</span>
                <span className="shadow-values">
                  x {s.x} · y {s.y} · blur {s.blur}
                </span>
                <span className="shadow-color">
                  <span className="shadow-chip" style={{ background: s.color, opacity: s.alpha / 100 }} />
                  {s.color} {s.alpha}%
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="company-grid">
          {launches.map((c) => (
            <a key={c.id} className="company-cell" href={c.link} target="_blank" rel="noreferrer" title={c.name}>
              <img src={c.logo.replace(".directory", "")} alt={c.name} loading="lazy" />
            </a>
          ))}
        </div>
      </Section>

      <Section
        wide
        title="Playground"
        notes={<p>The client logos as they float on the landing page. Grab one and throw it, or sweep the cursor through them quickly to knock them about.</p>}
      >
        <LogoPlayground />
      </Section>
    </>
  );
}
