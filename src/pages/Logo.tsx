import { Divider, Label, Section } from "../components/Page";
import { ShineLogo } from "../components/kit/ShineLogo";
import { SymbolConstruction, WordmarkConstruction } from "../components/Construction";

const USAGE = [
  { name: "Flat", use: "Stickers, print", note: "One blue, no effects. Anywhere ink or vinyl can’t do gradients." },
  { name: "Edged", use: "On blue backgrounds", note: "White letters with a soft blue edge. The blob drops away; the blue is the background." },
  { name: "3D", use: "On gradients", note: "The full gashapon render. Only on sky gradients, where it has light to sit in." },
];

export function Logo() {
  return (
    <>
      <Divider title="Logo" />

      <Section title="Wordmark" notes={<p>The primary logo. Two stacked lines, HARD over LAUNCH, sharing one rounded container. Click the 3D logo to run the shine.</p>}>
        <div className="logo-pair">
          <figure className="logo-tile">
            <ShineLogo width="78%" />
            <Label>3D · primary</Label>
          </figure>
          <figure className="logo-tile">
            <img src="/brand/logo/wordmark-flat.svg" alt="Hard Launch wordmark, flat" style={{ width: "78%" }} />
            <Label>Flat</Label>
          </figure>
        </div>
      </Section>

      <Section
        title="Clearspace"
        notes={<p>Keep a margin of at least <strong>x</strong> on every side, where x is the container’s offset around the letters: about 15% of the logo’s height. Nothing else enters this area.</p>}
      >
        <Clearspace src="/brand/logo/wordmark-flat.svg" ratio={726.37 / 309.64} unit={46.8 / 309.64} width="62%" />
      </Section>

      <Section
        title="Construction"
        notes={
          <p>
            Every letter is one square cell, drawn on a 4 × 4 module grid. The container follows the letters at a fixed offset of 1.8 modules, so
            the outline steps where LAUNCH runs wider than HARD.
          </p>
        }
      >
        <WordmarkConstruction />
      </Section>

      <Section title="One-liner" notes={<p>For wide, short spaces: nav bars, footers, banners. A dot separates the two words.</p>}>
        <div className="logo-stack">
          <figure className="logo-row">
            <Label>3D</Label>
            <img src="/brand/logo/oneliner-3d.svg" alt="Hard Launch one-line wordmark, 3D" />
          </figure>
          <figure className="logo-row">
            <Label>Flat</Label>
            <img src="/brand/logo/oneliner-flat.svg" alt="Hard Launch one-line wordmark, flat" />
          </figure>
        </div>
      </Section>

      <Section title="Symbol" notes={<p>HL, from the same letters. For avatars, favicons, stickers, and anywhere the wordmark won’t fit.</p>}>
        <div className="logo-pair">
          <figure className="logo-tile">
            <img src="/brand/logo/symbol-3d.svg" alt="HL symbol, 3D" style={{ width: "62%" }} />
            <Label>3D</Label>
          </figure>
          <figure className="logo-tile">
            <img src="/brand/logo/symbol-flat.svg" alt="HL symbol, flat" style={{ width: "62%" }} />
            <Label>Flat</Label>
          </figure>
        </div>
      </Section>

      <Section title="Symbol clearspace" notes={<p>Keep half the symbol’s height clear on every side.</p>}>
        <Clearspace src="/brand/logo/symbol-flat.svg" ratio={543.729 / 312.465} unit={0.5} width="30%" />
      </Section>

      <Section
        title="Symbol construction"
        notes={<p>H and L are each 8 × 8 modules. Corners and notches use three radii: 1u, 1.2u and 2u. The container is the letters grown by 2u.</p>}
      >
        <SymbolConstruction />
      </Section>

      <Section title="Application" notes={<p>Pick the version by what’s behind it, not by taste.</p>}>
        <div className="usage-grid">
          {USAGE.map((u, i) => (
            <figure key={u.name} className="usage-card">
              <img src={`/brand/logo/wordmark-tile-${["flat", "edged", "3d"][i]}.png`} alt={`${u.name} wordmark: ${u.use}`} />
              <figcaption>
                <span className="mono-label">
                  {u.name} · {u.use}
                </span>
                <span>{u.note}</span>
              </figcaption>
            </figure>
          ))}
          {USAGE.map((u, i) => (
            <figure key={`s${u.name}`} className="usage-card">
              <img src={`/brand/logo/symbol-tile-${["flat", "edged", "3d"][i]}.png`} alt={`${u.name} symbol: ${u.use}`} />
            </figure>
          ))}
        </div>
      </Section>
    </>
  );
}

// Dotted guides at the logo's edges and at the clearspace edges, with a
// filled square of size x in each corner (the deck's clearspace slide).
function Clearspace({ src, ratio, unit, width }: { src: string; ratio: number; unit: number; width: string }) {
  return (
    <div className="clearspace">
      <div className="clearspace-box" style={{ width, aspectRatio: String(ratio), "--x": `${((unit / ratio) * 100).toFixed(3)}cqw` } as React.CSSProperties}>
        <img src={src} alt="" />
        <span className="cs-line cs-top" />
        <span className="cs-line cs-bottom" />
        <span className="cs-line cs-left" />
        <span className="cs-line cs-right" />
        <span className="cs-line cs-top cs-out" />
        <span className="cs-line cs-bottom cs-out" />
        <span className="cs-line cs-left cs-out" />
        <span className="cs-line cs-right cs-out" />
        {["tl", "tr", "bl", "br"].map((c) => (
          <span key={c} className={`cs-square cs-${c}`} />
        ))}
      </div>
    </div>
  );
}
