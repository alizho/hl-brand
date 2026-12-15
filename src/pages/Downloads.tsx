import { Divider, Section } from "../components/Page";
import { tokensCss, tokensJson } from "../data/tokens";

type File = { name: string; href: string; kind: string; preview?: string; bg?: "sky" | "blue" | "paper" };

const LOGOS: File[] = [
  { name: "Wordmark · 3D", href: "/brand/logo/wordmark-3d.svg", kind: "SVG", preview: "/brand/logo/wordmark-3d.svg", bg: "sky" },
  { name: "Wordmark · Flat", href: "/brand/logo/wordmark-flat.svg", kind: "SVG", preview: "/brand/logo/wordmark-flat.svg" },
  { name: "One-liner · 3D", href: "/brand/logo/oneliner-3d.svg", kind: "SVG", preview: "/brand/logo/oneliner-3d.svg", bg: "sky" },
  { name: "One-liner · Flat", href: "/brand/logo/oneliner-flat.svg", kind: "SVG", preview: "/brand/logo/oneliner-flat.svg" },
  { name: "Symbol · 3D", href: "/brand/logo/symbol-3d.svg", kind: "SVG", preview: "/brand/logo/symbol-3d.svg", bg: "sky" },
  { name: "Symbol · Flat", href: "/brand/logo/symbol-flat.svg", kind: "SVG", preview: "/brand/logo/symbol-flat.svg" },
  { name: "Symbol · Edged", href: "/brand/logo/symbol-edged.svg", kind: "SVG", preview: "/brand/logo/symbol-edged.svg", bg: "blue" },
  { name: "Symbol · Outline", href: "/brand/logo/symbol-outline.svg", kind: "SVG", preview: "/brand/logo/symbol-outline.svg" },
  { name: "Wordmark tile · Flat", href: "/brand/logo/wordmark-tile-flat.png", kind: "PNG", preview: "/brand/logo/wordmark-tile-flat.png" },
  { name: "Wordmark tile · Edged", href: "/brand/logo/wordmark-tile-edged.png", kind: "PNG", preview: "/brand/logo/wordmark-tile-edged.png" },
  { name: "Wordmark tile · 3D", href: "/brand/logo/wordmark-tile-3d.png", kind: "PNG", preview: "/brand/logo/wordmark-tile-3d.png" },
  { name: "Symbol tile · Flat", href: "/brand/logo/symbol-tile-flat.png", kind: "PNG", preview: "/brand/logo/symbol-tile-flat.png" },
  { name: "Symbol tile · Edged", href: "/brand/logo/symbol-tile-edged.png", kind: "PNG", preview: "/brand/logo/symbol-tile-edged.png" },
  { name: "Symbol tile · 3D", href: "/brand/logo/symbol-tile-3d.png", kind: "PNG", preview: "/brand/logo/symbol-tile-3d.png" },
];

const ICONS = ["archive", "news", "team", "x", "linkedin", "mail", "sound-on", "sound-off", "play", "video", "calendar", "globe", "cursor", "chat", "sparkle", "heart", "star", "arrow-up-right"];

const GRADIENTS = ["sky", "horizon", "glow", "prism", "depth", "haze"];

const BANNERS = [
  { slug: "confetti-corner", name: "1" },
  { slug: "unicorn-confetti", name: "2" },
  { slug: "clouds-badge", name: "3" },
  { slug: "confetti-center", name: "4" },
  { slug: "clouds-pattern", name: "5" },
  { slug: "unicorn-sky", name: "6" },
];

function saveText(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function FileCard({ f }: { f: File }) {
  return (
    <a className="file-card" href={f.href} download>
      <span className={`file-preview file-preview-${f.bg ?? "paper"}`}>{f.preview && <img src={f.preview} alt="" loading="lazy" />}</span>
      <span className="file-name">{f.name}</span>
      <span className="mono-label file-kind">{f.kind} ↓</span>
    </a>
  );
}

export function Downloads() {
  return (
    <>
      <Divider title="Downloads" />

      <Section id="downloads-logos" title="Logos" notes={<p>Vector SVGs. The 3D versions use SVG filters; for tools that don’t support them, use the flat versions.</p>}>
        <div className="file-grid">
          {LOGOS.map((f) => (
            <FileCard key={f.href} f={f} />
          ))}
        </div>
      </Section>

      <Section id="downloads-icons" title="Icons" notes={<p>The 3D icon set as SVGs.</p>}>
        <div className="file-grid file-grid-small">
          {ICONS.map((n) => (
            <FileCard key={n} f={{ name: n, href: `/brand/icons/3d-${n}.svg`, kind: "SVG", preview: `/brand/icons/3d-${n}.svg` }} />
          ))}
        </div>
      </Section>

      <Section id="downloads-gradients" title="Gradients" notes={<p>The risograph gradient set, 2× PNG.</p>}>
        <div className="file-grid file-grid-small">
          {GRADIENTS.map((n) => (
            <a key={n} className="file-card file-card-full" href={`/brand/gradients/${n}.png`} download>
              <img src={`/brand/gradients/${n}.png`} alt="" loading="lazy" />
              <span className="file-name">{n}</span>
              <span className="mono-label file-kind">PNG ↓</span>
            </a>
          ))}
        </div>
      </Section>

      <Section id="downloads-banners" title="Banners" notes={<p>Personal profile banners for LinkedIn, X and the like, PNG at 4:1.</p>}>
        <div className="file-grid file-grid-banners">
          {BANNERS.map((b) => (
            <a key={b.slug} className="file-card file-card-full" href={`/brand/banners/${b.slug}.png`} download={`hard-launch-banner-${b.slug}.png`}>
              <img src={`/brand/banners/${b.slug}.png`} alt="" loading="lazy" />
              <span className="file-name">{b.name}</span>
              <span className="mono-label file-kind">PNG ↓</span>
            </a>
          ))}
        </div>
      </Section>

      <Section id="downloads-fonts" title="Fonts" notes={<p>Hardlaunch is open source. Allo is by Josh Puckett, open source under the SIL OFL. Repro Mono is a commercial font from Dinamo: get a license before using it.</p>}>
        <div className="font-downloads">
          <a className="font-card" href="/fonts/Hardlaunch-Regular.woff2" download>
            <span className="font-card-sample" style={{ fontFamily: "var(--font-display)" }}>
              Aa
            </span>
            <span className="file-name">Hardlaunch</span>
            <span className="mono-label file-kind">WOFF2 ↓</span>
          </a>
          <a className="font-card" href="https://github.com/alizho/hard-launch-font" target="_blank" rel="noreferrer">
            <span className="font-card-sample" style={{ fontFamily: "var(--font-display)" }}>
              Gh
            </span>
            <span className="file-name">Hardlaunch source + OTF</span>
            <span className="mono-label file-kind">GitHub ↗</span>
          </a>
          <a className="font-card" href="/fonts/AlloVariable.woff2" download>
            <span className="font-card-sample">Aa</span>
            <span className="file-name">Allo Variable</span>
            <span className="mono-label file-kind">WOFF2 ↓</span>
          </a>
          <a className="font-card" href="https://abcdinamo.com" target="_blank" rel="noreferrer">
            <span className="font-card-sample" style={{ fontFamily: "var(--font-mono)" }}>
              Aa
            </span>
            <span className="file-name">Repro Mono</span>
            <span className="mono-label file-kind">License ↗</span>
          </a>
        </div>
      </Section>

      <Section id="downloads-tokens" title="Tokens" notes={<p>Every color, font stack and easing as CSS custom properties or JSON, generated from the same data as this site.</p>}>
        <div className="token-downloads">
          <button type="button" className="file-card" onClick={() => saveText("hard-launch-tokens.css", tokensCss(), "text/css")}>
            <span className="file-preview file-preview-code">--hl-brand: #00AFFF;</span>
            <span className="file-name">tokens.css</span>
            <span className="mono-label file-kind">CSS ↓</span>
          </button>
          <button type="button" className="file-card" onClick={() => saveText("hard-launch-tokens.json", tokensJson(), "application/json")}>
            <span className="file-preview file-preview-code">{'{ "brand": "#00AFFF" }'}</span>
            <span className="file-name">tokens.json</span>
            <span className="mono-label file-kind">JSON ↓</span>
          </button>
        </div>
      </Section>
    </>
  );
}
