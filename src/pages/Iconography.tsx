import { Divider, Section } from "../components/Page";
import { IconButton } from "../components/kit/IconButton";
import { launches } from "../data/companies";

const ICONS = ["archive", "news", "team", "x", "linkedin", "mail", "sound-on", "sound-off", "play", "video", "calendar", "globe", "cursor", "chat", "sparkle", "heart", "star", "arrow-up-right"];

const SHAPES = [
  ["videos", "Videos"],
  ["sites", "Sites"],
  ["design", "Design"],
  ["events", "Events"],
  ["marketing", "Marketing"],
  ["burst", "Burst"],
  ["burst-yellow", "Burst, yellow"],
  ["burst-pink", "Burst, pink"],
  ["sparkles", "Sparkles"],
  ["sparkles-yellow", "Sparkles, yellow"],
  ["sparkles-pink", "Sparkles, pink"],
];

const CURSORS = [
  ["arrow", "Default"],
  ["point", "Links"],
  ["open", "Can be dragged"],
  ["grab", "Dragging"],
  ["prev", "Previous"],
  ["next", "Next"],
];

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

      <Section title="Menu" notes={<p>The site’s menu icons. Each has its own color: pink for launches, green for the blog, orange for about.</p>}>
        <div className="icon-row">
          {[
            ["menu-launches", "Launches"],
            ["menu-news", "Blog"],
            ["menu-about", "About"],
          ].map(([file, label]) => (
            <div key={file} className="icon-cell">
              <IconButton icon={`/brand/icons/${file}.svg`} label={label} size={64} />
              <span className="caption">{label}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons" notes={<p>The small blue set for links and controls. The outline swells round the glyph, so each one has its own shape.</p>}>
        <div className="icon-row">
          {[
            ["x", "X"],
            ["linkedin", "LinkedIn"],
            ["mail", "Email"],
            ["heart", "Heart"],
            ["sound-on", "Sound on"],
            ["sound-off", "Sound off"],
            ["arrow-down", "Scroll"],
          ].map(([file, label]) => (
            <div key={file} className="icon-cell">
              <IconButton icon={`/brand/icons/${file}.svg`} label={label} size={44} />
              <span className="caption">{label}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Shapes"
        notes={<p>One for each kind of work, plus bursts and sparkles to scatter round a headline. Every shape comes glossy and as a halftone print; hover one to see its print.</p>}
      >
        <div className="icon-grid">
          {SHAPES.map(([file, label]) => (
            <div key={file} className="icon-cell">
              <span className="shape">
                <img src={`/brand/shapes/${file}.svg`} alt={label} loading="lazy" />
                <img src={`/brand/shapes/halftone/${file}.svg`} alt="" loading="lazy" />
              </span>
              <span className="caption">{label}</span>
            </div>
          ))}
        </div>
        <div className="icon-grid shape-prints">
          {["videos", "sites", "design", "events", "marketing"].map((file) => (
            <div key={file} className="icon-cell">
              <span className="shape">
                <img src={`/brand/shapes/halftone/${file}.svg`} alt={`${file}, halftone print`} loading="lazy" />
              </span>
              <span className="caption">{file} print</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Cursors" notes={<p>The site’s own pointers, in the same blue and white. They’re live on this page too.</p>}>
        <div className="icon-row">
          {CURSORS.map(([file, label]) => (
            <div key={file} className="icon-cell">
              <img className="cursor-art" src={`/brand/cursors/${file}.svg`} alt="" loading="lazy" />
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
    </>
  );
}
