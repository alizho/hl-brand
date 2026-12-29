import { useState, type CSSProperties } from "react";
import { Divider, Section } from "../components/Page";
import { mainPalette, scales, stepNames, type ScaleName } from "../data/tokens";

// WCAG relative luminance and contrast, for the pairing notes.
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const inkFor = (hex: string) => (luminance(hex) > 0.45 ? "#4A4540" : "#FFFFFF");

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied((c) => (c === text ? null : c)), 1100);
    } catch {
      // Clipboard blocked.
    }
  };
  return { copied, copy };
}

export function Color() {
  const { copied, copy } = useCopy();
  const [show, setShow] = useState<"hex" | "token">("hex");

  return (
    <>
      <Divider title="Color" />

      <Section title="Main palette" notes={<p>The six colors that make the brand. Click any of them to copy its hex.</p>}>
        <div className="palette-bento">
          {mainPalette.map((c, i) => (
            <button
              key={c.token}
              type="button"
              className={`palette-card palette-${i}`}
              style={{ "--c": c.hex, "--ink": inkFor(c.hex) } as CSSProperties}
              onClick={() => copy(c.hex)}
            >
              <span className="palette-name">{c.name}</span>
              <span className="palette-meta">
                <span className="mono-label">{c.token}</span>
                <span className="mono-label palette-hex">
                  <span data-hidden={copied === c.hex ? "" : undefined}>{c.hex}</span>
                  <span data-hidden={copied === c.hex ? undefined : ""}>Copied</span>
                </span>
              </span>
              <span className="palette-role">{c.role}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section
        title="Scales"
        notes={
          <>
            <p>Seven steps per hue, light to dark. 400 is the hue at its brightest; 600 and up hold white text.</p>
            <div className="seg" role="radiogroup" aria-label="Label swatches by">
              {(["hex", "token"] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={show === v} onClick={() => setShow(v)}>
                  {v}
                </button>
              ))}
            </div>
          </>
        }
      >
        <div className="scales">
          <div className="scales-row scales-head" aria-hidden="true">
            <span />
            {[100, 200, 300, 400, 500, 600, 700].map((n) => (
              <span key={n} className="caption">
                {n}
              </span>
            ))}
          </div>
          {(Object.keys(scales) as ScaleName[]).map((name) => (
            <div key={name} className="scales-row">
              <span className="scales-name">{name === "gray" ? "Gray + bg" : name}</span>
              {scales[name].map((hex, i) => {
                const token = stepNames(name)[i];
                const dotted = name === "gray" && i < 2;
                return (
                  <button
                    key={token}
                    type="button"
                    className={`swatch${dotted ? " swatch-dotted" : ""}`}
                    style={{ "--c": hex, "--ink": inkFor(hex) } as CSSProperties}
                    onClick={() => copy(hex)}
                    aria-label={`${token} ${hex}, copy`}
                  >
                    <span className="swatch-label" data-hidden={copied === hex ? "" : undefined}>
                      {show === "hex" ? hex.slice(1) : token.split("/")[1]}
                    </span>
                    <span className="swatch-label" data-hidden={copied === hex ? undefined : ""}>
                      Copied
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Pairings"
        notes={<p>Blue on white, white on blue. Brand blue is for anything big. For paragraphs on paper, use the warm dark gray.</p>}
      >
        <div className="pairings">
          {[
            { bg: "#FFFFFF", fg: "#00AFFF", name: "Blue on white", use: "Display, titles, labels, outlines" },
            { bg: "#00AFFF", fg: "#FFFFFF", name: "White on blue", use: "Display, titles, labels, buttons" },
            { bg: "#FAFFF6", fg: "#4A4540", name: "Warm gray on paper", use: "Body copy, long reading" },
            { bg: "#044461", fg: "#ABE5FF", name: "Sky on blue/700", use: "Rare: dark moments, code" },
          ].map((p) => {
            const ratio = contrast(p.bg, p.fg);
            return (
              <div key={p.name} className="pairing" style={{ background: p.bg, color: p.fg }}>
                <span className="pairing-big">Aa</span>
                <span className="pairing-name">{p.name}</span>
                <span className="mono-label">{p.use}</span>
                <span className="mono-label pairing-ratio">
                  {ratio.toFixed(1)}:1 · {ratio >= 4.5 ? "Any size" : ratio >= 3 ? "Large only" : "Display only"}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

    </>
  );
}
