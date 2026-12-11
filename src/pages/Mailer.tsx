import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type PointerEvent, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../components/kit/Button";
import {
  BLEED,
  buildDieline,
  DPI,
  FLUTES,
  fmt,
  partCount,
  partSize,
  PARTS,
  PRESETS,
  roundedPath,
  type Dieline,
  type Panel,
  type PartId,
  type Unit,
} from "../lib/mailer";
import "./LaunchReel.css";
import "./Halftone.css";
import "./Mailer.css";

// Mailer box mockups: pick a size, drop art on each part, and see it both as
// the flat dieline (what the printer cuts) and folded up in rough 3D.

type Art = {
  src: string;
  name: string;
  /** Pixel size, or null for vector art (SVG), which has no resolution limit. */
  px: [number, number] | null;
  fit: "cover" | "contain";
  /** Quarter turns, counted up so each turn animates the short way. */
  turn: number;
};
type Arts = Partial<Record<PartId, Art>>;

const OUTSIDE = [
  { name: "Kraft", hex: "#c99f6e" },
  { name: "White", hex: "#ffffff" },
  { name: "Paper", hex: "#fafff6" },
  { name: "Blue", hex: "#00afff" },
  { name: "Pink", hex: "#ff98ec" },
  { name: "Navy", hex: "#044461" },
];
const BOARD = [
  { id: "kraft", label: "Kraft", hex: "#c99f6e" },
  { id: "white", label: "White", hex: "#f3f1ec" },
] as const;

const SAMPLE_COLORS: Record<PartId, [string, string]> = {
  lid: ["#00afff", "#ffffff"],
  front: ["#ff98ec", "#044461"],
  back: ["#e6ff83", "#044461"],
  right: ["#98ffc4", "#044461"],
  left: ["#abe5ff", "#044461"],
  bottom: ["#ffcdf6", "#044461"],
  tuck: ["#044461", "#ffffff"],
  innerRight: ["#fafff6", "#00afff"],
  innerLeft: ["#fafff6", "#00afff"],
  dust: ["#dfe6de", "#767b7d"],
  ears: ["#dfe6de", "#767b7d"],
};

const isVisible = (id: PartId) => PARTS.find((p) => p.id === id)!.where !== "Hidden";

// ─── Page ────────────────────────────────────────────────────────────────────

export function Mailer() {
  const [preset, setPreset] = useState<string>("10x8x4");
  const [custom, setCustom] = useState({ L: 10, W: 8, D: 4 });
  const [flute, setFlute] = useState<(typeof FLUTES)[number]["id"]>("E");
  const [unit, setUnit] = useState<Unit>("in");
  const [outside, setOutside] = useState("#ffffff");
  const [board, setBoard] = useState<(typeof BOARD)[number]["id"]>("kraft");
  const [arts, setArts] = useState<Arts>({});
  const [open, setOpen] = useState(0.45);
  const [tween, setTween] = useState(false);
  const [saved, setSaved] = useState<"print" | "blank" | null>(null);
  const [dropping, setDropping] = useState(0);
  const timers = useRef<Record<string, number>>({});
  const later = (key: string, ms: number, fn: () => void) => {
    clearTimeout(timers.current[key]);
    timers.current[key] = window.setTimeout(fn, ms);
  };
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  // The button swings the lid with a glide; the slider moves it under your hand.
  const toggleLid = () => {
    setTween(true);
    setOpen((o) => (o > 0.5 ? 0 : 1));
    later("lid", 800, () => setTween(false));
  };
  const slideLid = (v: number) => {
    setTween(false);
    setOpen(v);
  };
  const [showDims, setShowDims] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [hover, setHover] = useState<PartId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const size = preset === "custom" ? custom : PRESETS.find((p) => p.id === preset)!;
  const t = FLUTES.find((f) => f.id === flute)!.t;
  const d = useMemo(() => buildDieline({ L: size.L, W: size.W, D: size.D, t }), [size.L, size.W, size.D, t]);
  const boardHex = BOARD.find((b) => b.id === board)!.hex;

  // One hidden file input serves every part: clicking a panel or a row aims it.
  const fileRef = useRef<HTMLInputElement>(null);
  const target = useRef<PartId>("lid");
  const pick = (part: PartId) => {
    target.current = part;
    fileRef.current?.click();
  };

  async function load(part: PartId, file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) return setError(`${file.name} isn't an image.`);
    try {
      const src = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(r.error);
        r.readAsDataURL(file);
      });
      const vector = file.type === "image/svg+xml";
      const px = vector
        ? null
        : await new Promise<[number, number]>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve([img.naturalWidth, img.naturalHeight]);
            img.onerror = () => reject(new Error("unreadable"));
            img.src = src;
          });
      setArts((a) => ({ ...a, [part]: { src, name: file.name, px, fit: a[part]?.fit ?? "cover", turn: a[part]?.turn ?? 0 } }));
    } catch {
      setError(`Couldn't read ${file.name}.`);
    }
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) load(target.current, f);
    e.target.value = "";
  };
  const onDrop = (part: PartId) => (e: DragEvent) => {
    e.preventDefault();
    setDropping(0);
    const f = e.dataTransfer.files?.[0];
    if (f) load(part, f);
  };

  const update = (part: PartId, patch: Partial<Art>) =>
    setArts((a) => (a[part] ? { ...a, [part]: { ...a[part]!, ...patch } } : a));
  const remove = (part: PartId) =>
    setArts((a) => {
      const next = { ...a };
      delete next[part];
      return next;
    });

  function fillSamples() {
    const next: Arts = {};
    for (const p of PARTS) next[p.id] = { src: sampleArt(p.id, p.name, partSize(d, p.id)), name: "sample.svg", px: null, fit: "cover", turn: 0 };
    setArts(next);
  }

  function download(withArt: boolean) {
    const svg = renderToStaticMarkup(
      <DielineSvg d={d} arts={withArt ? arts : {}} outside={withArt ? outside : "#ffffff"} unit={unit} showDims showLabels={!withArt} />,
    );
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${svg}`], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mailer-${size.L}x${size.W}x${size.D}in-${withArt ? "print" : "dieline"}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setSaved(withArt ? "print" : "blank");
    later("saved", 1800, () => setSaved(null));
  }

  const u = unit === "in" ? "in" : "mm";
  const flat = `${fmt(d.width, unit)} × ${fmt(d.height, unit)} ${u}`;

  return (
    <div className="reel mb">
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />

      <div className="reel-main mb-main">
        <section className="mb-card">
          <header className="mb-card-head">
            <span className="mono-label">Mockup</span>
            <span className="caption">Drag to turn it · pinch or {MOD}-scroll to zoom</span>
          </header>
          <Box3D d={d} arts={arts} outside={outside} board={boardHex} open={open} tween={tween} hover={hover} />
          <div className="mb-open">
            <button type="button" className="ht-chip mb-lid" onClick={toggleLid}>
              <span key={open > 0.5 ? "close" : "open"} className="mb-swap-text">
                {open > 0.5 ? "Close lid" : "Open lid"}
              </span>
            </button>
            <input type="range" min={0} max={1} step={0.01} value={open} onChange={(e) => slideLid(Number(e.target.value))} aria-label="Lid angle" />
            <span className="caption mb-open-value">{open < 0.02 ? "Closed" : `${Math.round(open * 110)}°`}</span>
          </div>
        </section>

        <section className="mb-card">
          <header className="mb-card-head">
            <span className="mono-label">Dieline</span>
            <span className="mb-legend caption">
              <i style={{ "--c": "#5a4fcf" } as CSSProperties} /> Cut
              <i style={{ "--c": "#ff3b4a" } as CSSProperties} /> Fold
              <i style={{ "--c": "#4cc35a" } as CSSProperties} /> Bleed {fmt(BLEED, unit)} {u}
            </span>
          </header>
          <div
            className="mb-dieline"
            data-dropping={dropping > 0 || undefined}
            onDragEnter={() => setDropping((n) => n + 1)}
            onDragLeave={() => setDropping((n) => Math.max(0, n - 1))}
          >
            <ZoomPan resetKey={`${size.L}-${size.W}-${size.D}-${t}`}>
            <DielineSvg
              key={`${size.L}-${size.W}-${size.D}-${t}`}
              d={d}
              arts={arts}
              outside={outside}
              unit={unit}
              showDims={showDims}
              showLabels={showLabels}
              hover={hover}
              onHover={setHover}
              onPick={pick}
              onDrop={onDrop}
            />
            </ZoomPan>
          </div>
          <p className="caption mb-hint">
            Click a panel to give it art, or drop an image on it. Pinch or {MOD}-scroll to zoom, drag to pan. Flat sheet {flat}.
          </p>
        </section>

        <section className="mb-card">
          <header className="mb-card-head">
            <span className="mono-label">Parts</span>
            <span className="caption">
              Art at {DPI} dpi, {fmt(BLEED, unit)} {u} bleed all round
            </span>
          </header>
          <PartsTable d={d} arts={arts} unit={unit} hover={hover} onHover={setHover} onPick={pick} onDrop={onDrop} onUpdate={update} onRemove={remove} />
          {error && <p className="caption reel-error">{error}</p>}
        </section>
      </div>

      <aside className="reel-panel ht-panel">
        <div className="reel-group">
          <h1 className="reel-title">Mailer Box</h1>
          <p className="reel-note">A roll-end tuck-front mailer. Choose a size, give each part its art, and check it flat and folded.</p>
        </div>

        <section className="ht-section">
          <span className="mono-label ht-heading">Size · L × W × D</span>
          <div className="reel-segments mb-presets" role="radiogroup" aria-label="Box size">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={preset === p.id} onClick={() => setPreset(p.id)}>
                {p.L}×{p.W}×{p.D}
              </button>
            ))}
          </div>
          <div className="reel-segments">
            <button type="button" role="radio" aria-checked={preset === "custom"} onClick={() => setPreset("custom")}>
              Custom
            </button>
          </div>
          {preset === "custom" && (
            <div className="ht-size mb-custom">
              {(["L", "W", "D"] as const).map((k) => (
                <label key={k} className="ht-size-field">
                  <span className="caption">{k}</span>
                  <input
                    type="number"
                    min={1.5}
                    max={30}
                    step={0.125}
                    value={custom[k]}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (v > 0) setCustom((c) => ({ ...c, [k]: Math.min(30, Math.max(1.5, v)) }));
                    }}
                  />
                </label>
              ))}
            </div>
          )}
          <span className="caption">
            Inside {size.L} × {size.W} × {size.D} in{preset === "10x8x4" ? " · the template" : ""}
          </span>
        </section>

        <section className="ht-section">
          <span className="mono-label ht-heading">Board</span>
          <div className="reel-segments" role="radiogroup" aria-label="Flute">
            {FLUTES.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={flute === f.id} onClick={() => setFlute(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
          <span className="caption">{FLUTES.find((f) => f.id === flute)!.note}</span>
          <div className="reel-group">
            <span className="caption">Inside</span>
            <div className="reel-segments" role="radiogroup" aria-label="Board color">
              {BOARD.map((b) => (
                <button key={b.id} type="button" role="radio" aria-checked={board === b.id} onClick={() => setBoard(b.id)}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <div className="reel-group">
            <span className="caption">Outside, behind the art</span>
            <div className="ht-swatches" role="radiogroup" aria-label="Outside color">
              {OUTSIDE.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  role="radio"
                  aria-checked={outside === s.hex}
                  aria-label={s.name}
                  title={s.name}
                  className="ht-swatch"
                  style={{ "--swatch": s.hex } as CSSProperties}
                  onClick={() => setOutside(s.hex)}
                />
              ))}
              <label className="ht-swatch ht-swatch-custom" title="Any color">
                <input type="color" value={outside} onChange={(e) => setOutside(e.target.value)} aria-label="Any color" />
              </label>
              <span className="mono-label ht-hex">{outside.toUpperCase()}</span>
            </div>
          </div>
        </section>

        <section className="ht-section">
          <span className="mono-label ht-heading">View</span>
          <div className="reel-segments" role="radiogroup" aria-label="Units">
            {(["in", "mm"] as const).map((x) => (
              <button key={x} type="button" role="radio" aria-checked={unit === x} onClick={() => setUnit(x)}>
                {x === "in" ? "Inches" : "Millimeters"}
              </button>
            ))}
          </div>
          <label className="reel-switch">
            <span className="caption">Dimensions</span>
            <input type="checkbox" checked={showDims} onChange={(e) => setShowDims(e.target.checked)} />
          </label>
          <label className="reel-switch">
            <span className="caption">Part names on blank panels</span>
            <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
          </label>
        </section>

        <section className="ht-section">
          <span className="mono-label ht-heading">Art</span>
          <div className="ht-links">
            <button type="button" className="reel-reset mono-label" onClick={fillSamples}>
              Fill with sample art
            </button>
            {Object.keys(arts).length > 0 && (
              <button type="button" className="reel-reset mono-label" onClick={() => setArts({})}>
                Clear all
              </button>
            )}
          </div>
          <span className="caption">Samples are labeled with an arrow to the top, to check which way each panel reads.</span>
        </section>

        <div className="reel-group reel-actions">
          <Button onClick={() => download(true)}>
            <span key={saved === "print" ? "saved" : "idle"} className="mb-swap-text">
              {saved === "print" ? "Saved ✓" : "Download print SVG"}
            </span>
          </Button>
          <button type="button" className="ht-chip" onClick={() => download(false)}>
            <span key={saved === "blank" ? "saved" : "idle"} className="mb-swap-text">
              {saved === "blank" ? "Saved ✓" : "Download blank dieline"}
            </span>
          </button>
          <span className="caption">Cut, fold and bleed on their own colors, art embedded at full size. Opens in Illustrator or Figma.</span>
        </div>
      </aside>
    </div>
  );
}

// ─── Dieline ─────────────────────────────────────────────────────────────────

const CUT = "#5a4fcf";
const FOLD = "#ff3b4a";
const BLEED_LINE = "#4cc35a";
const DIM = "#5b6669";
const NAVY = "#044461";

// Text that stays readable on whatever the panel is printed in: navy on light
// colors, white on dark ones (WCAG relative luminance).
function inkOn(hex: string) {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return lum > 0.32 ? { ink: NAVY, soft: "rgb(4 68 97 / 0.7)" } : { ink: "#ffffff", soft: "rgb(255 255 255 / 0.78)" };
}

type DielineProps = {
  d: Dieline;
  arts: Arts;
  outside: string;
  unit: Unit;
  showDims: boolean;
  showLabels: boolean;
  hover?: PartId | null;
  onHover?: (p: PartId | null) => void;
  onPick?: (p: PartId) => void;
  onDrop?: (p: PartId) => (e: DragEvent) => void;
};

function DielineSvg({ d, arts, outside, unit, showDims, showLabels, hover, onHover, onPick, onDrop }: DielineProps) {
  const { L, W, D } = d.dims;
  const [, x1, x2, x3, , x5] = d.xs;
  const fs = Math.max(0.3, d.width / 48);
  const pad = showDims ? fs * 7 : fs * 2;
  const vb = [-pad, d.top - fs * 2, d.width + pad + fs * 2, d.height + pad + fs * 2];
  const u = unit === "in" ? "in" : "mm";
  const f = (v: number) => `${fmt(v, unit)} ${u}`;
  const live = !!onPick;

  // Tapered panels bleed by stroking their outline; they go down first so the
  // square panels' edges sit on top across each fold.
  const order = [...d.panels].sort((a, b) => Number(a.rect) - Number(b.rect));
  const path = (p: Panel) => roundedPath(p.shape, p.round);
  const clipRect = (p: Panel) => {
    const [t, r, b, l] = p.bleed.map((x) => (x ? BLEED : 0));
    return { x: p.x - l, y: p.y - t, width: p.w + l + r, height: p.h + t + b };
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      viewBox={vb.join(" ")}
      width={`${vb[2]}in`}
      height={`${vb[3]}in`}
      className={live ? "mb-svg mb-swap" : undefined}
      fontFamily="'Repro Mono', ui-monospace, monospace"
      letterSpacing={0}
      style={{ letterSpacing: 0, textTransform: "none" }}
    >
      <defs>
        {/* The hover hatch: the landing page's placeholder stripes over a blue tint. */}
        {live && (
          <pattern id="mb-hatch" width={0.7} height={0.7} patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <rect width={0.7} height={0.7} fill="#00aeff" fillOpacity={0.16} />
            <rect width={0.35} height={0.7} fill="#00aeff" fillOpacity={0.2} />
          </pattern>
        )}
        {order.map((p) =>
          p.rect ? (
            <clipPath key={p.id} id={`mb-clip-${p.id}`}>
              <rect {...clipRect(p)} />
            </clipPath>
          ) : (
            <mask key={p.id} id={`mb-clip-${p.id}`} maskUnits="userSpaceOnUse" x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]}>
              <path d={path(p)} fill="#fff" stroke="#fff" strokeWidth={BLEED * 2} strokeLinejoin="round" />
            </mask>
          ),
        )}
      </defs>

      {/* Bleed: the whole sheet's outline grown by the bleed, as a thin line. */}
      <g fill={BLEED_LINE} stroke={BLEED_LINE} strokeWidth={BLEED * 2 + 0.035} strokeLinejoin="round">
        {d.panels.map((p) => (
          <path key={p.id} d={path(p)} />
        ))}
      </g>
      <g fill="#fff" stroke="#fff" strokeWidth={BLEED * 2 - 0.005} strokeLinejoin="round">
        {d.panels.map((p) => (
          <path key={p.id} d={path(p)} />
        ))}
      </g>

      {/* Print: the outside color, then each part's art. */}
      <g>
        {order.map((p) => {
          const clip = p.rect ? { clipPath: `url(#mb-clip-${p.id})` } : { mask: `url(#mb-clip-${p.id})` };
          return (
            <g key={p.id} {...clip}>
              <rect x={p.x - BLEED} y={p.y - BLEED} width={p.w + BLEED * 2} height={p.h + BLEED * 2} fill={outside} />
              <ArtImage key={arts[p.part]?.src} d={d} p={p} art={arts[p.part]} />
            </g>
          );
        })}
      </g>

      {/* Cut and fold */}
      <g fill="none" stroke={CUT} strokeWidth={1.1} vectorEffect="non-scaling-stroke" strokeLinejoin="round">
        {d.panels.map((p) => (
          <path key={p.id} d={path(p)} vectorEffect="non-scaling-stroke" />
        ))}
        {d.slots.map((s, i) => (
          <polyline key={i} points={s.map((q) => q.join(",")).join(" ")} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g stroke={FOLD} strokeWidth={1.1}>
        {d.folds.map(([a, b, c, e], i) => (
          <line key={i} x1={a} y1={b} x2={c} y2={e} vectorEffect="non-scaling-stroke" />
        ))}
      </g>

      {showLabels &&
        d.panels
          .filter((p) => !arts[p.part])
          .map((p) => {
          const info = PARTS.find((q) => q.id === p.part)!;
          const [w, h] = partSize(d, p.part);
          const tall = p.h > p.w * 1.3;
          const cx = p.x + p.w / 2;
          const cy = p.y + p.h / 2;
          const s = Math.min(fs * 1.1, (tall ? p.h : p.w) / 10);
          const { ink, soft } = inkOn(outside);
          return (
            <g key={p.id} transform={`translate(${cx} ${cy}) rotate(${tall ? -90 : 0})`} textAnchor="middle" pointerEvents="none" className="mb-label">
              <text y={-s * 0.15} fontSize={s} fill={ink}>
                {info.name.toUpperCase()}
              </text>
              <text y={s * 1.15} fontSize={s * 0.8} fill={soft}>
                {fmt(w, unit)} × {fmt(h, unit)}
              </text>
            </g>
          );
        })}

      {showDims && (
        <g fill={DIM} stroke={DIM} fontSize={fs} textAnchor="middle">
          <Dim x1={-fs * 2.4} y1={0} x2={-fs * 2.4} y2={L} label={f(L)} fs={fs} ext={[0, 0]} big />
          <Dim x1={-fs * 5.2} y1={d.top} x2={-fs * 5.2} y2={d.bottom} label={f(d.height)} fs={fs} ext={[0, 0]} />
          <Dim x1={x1} y1={d.bottom + fs * 2.2} x2={x2} y2={d.bottom + fs * 2.2} label={f(W)} fs={fs} ext={[d.bottom, d.bottom]} big />
          <Dim x1={x2} y1={d.bottom + fs * 2.2} x2={x3} y2={d.bottom + fs * 2.2} label={f(D)} fs={fs} ext={[L, L]} big />
          <Dim x1={0} y1={d.bottom + fs * 5} x2={x5} y2={d.bottom + fs * 5} label={f(d.width)} fs={fs} ext={[L, L]} />
        </g>
      )}

      {live && (
        <g>
          {d.panels.map((p) => (
            <path
              key={p.id}
              d={path(p)}
              className="mb-hit"
              data-on={hover === p.part || undefined}
              onPointerEnter={() => onHover?.(p.part)}
              onPointerLeave={() => onHover?.(null)}
              onClick={() => onPick?.(p.part)}
              onDragEnter={() => onHover?.(p.part)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop?.(p.part)}
            >
              <title>{PARTS.find((q) => q.id === p.part)!.name}</title>
            </path>
          ))}
        </g>
      )}
    </svg>
  );
}

function ArtImage({ d, p, art }: { d: Dieline; p: Panel; art?: Art }) {
  if (!art) return null;
  const [uw, uh] = partSize(d, p.part);
  const bw = uw + BLEED * 2;
  const bh = uh + BLEED * 2;
  const [iw, ih] = art.turn % 2 ? [bh, bw] : [bw, bh];
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  return (
    <image
      className="mb-art-img"
      href={art.src}
      x={-iw / 2}
      y={-ih / 2}
      width={iw}
      height={ih}
      preserveAspectRatio={art.fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"}
      transform={`translate(${cx} ${cy}) rotate(${p.rot + art.turn * 90})`}
    />
  );
}

// A dimension line with end ticks and extension lines back to the sheet.
function Dim({ x1, y1, x2, y2, label, fs, ext, big }: { x1: number; y1: number; x2: number; y2: number; label: string; fs: number; ext: [number, number]; big?: boolean }) {
  const vertical = x1 === x2;
  const tick = fs * 0.5;
  const size = big ? fs * 1.25 : fs;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const gap = label.length * size * 0.36 + fs * 0.4;
  const sw = { strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" as const };
  return (
    <g>
      {vertical ? (
        <>
          <line x1={x1} y1={y1} x2={x1} y2={my - gap} {...sw} />
          <line x1={x1} y1={my + gap} x2={x1} y2={y2} {...sw} />
          <line x1={x1 - tick} y1={y1} x2={x1 + tick} y2={y1} {...sw} />
          <line x1={x1 - tick} y1={y2} x2={x1 + tick} y2={y2} {...sw} />
          <text transform={`translate(${x1 + size * 0.35} ${my}) rotate(-90)`} fontSize={size} stroke="none">
            {label}
          </text>
        </>
      ) : (
        <>
          <line x1={x1} y1={y1} x2={mx - gap} y2={y1} {...sw} />
          <line x1={mx + gap} y1={y1} x2={x2} y2={y1} {...sw} />
          <line x1={x1} y1={ext[0]} x2={x1} y2={y1 + tick} {...sw} strokeOpacity={0.5} />
          <line x1={x2} y1={ext[1]} x2={x2} y2={y1 + tick} {...sw} strokeOpacity={0.5} />
          <text x={mx} y={y1 + size * 0.35} fontSize={size} stroke="none">
            {label}
          </text>
        </>
      )}
    </g>
  );
}

// ─── Zoom ────────────────────────────────────────────────────────────────────

const MOD = typeof navigator !== "undefined" && /Mac|iP(hone|ad)/.test(navigator.platform) ? "Cmd" : "Ctrl";
const ZMIN = 1;
const ZMAX = 8;

type Zoom = { k: number; x: number; y: number };

// Zoom and pan for the flat sheet. Pinch (a trackpad sends it as ctrl-wheel)
// or ⌘/Ctrl-scroll zooms toward the pointer; once zoomed in, scrolling and
// dragging pan. The buttons zoom about the middle and glide; gestures don't,
// so they stay under the fingers. A drag never counts as a click on a panel.
function ZoomPan({ children, resetKey }: { children: ReactNode; resetKey: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [z, setZ] = useState<Zoom>({ k: 1, x: 0, y: 0 });
  const [glide, setGlide] = useState(false);
  const zr = useRef(z);
  zr.current = z;
  const pan = useRef<{ id: number; x: number; y: number; zx: number; zy: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const bound = (n: Zoom): Zoom => {
    const el = box.current;
    if (!el) return n;
    const k = Math.min(ZMAX, Math.max(ZMIN, n.k));
    const w = el.clientWidth;
    const h = el.clientHeight;
    return { k, x: Math.min(0, Math.max(w - w * k, n.x)), y: Math.min(0, Math.max(h - h * k, n.y)) };
  };
  const zoomAt = (k2: number, cx: number, cy: number, smooth: boolean) => {
    const { k, x, y } = zr.current;
    const k3 = Math.min(ZMAX, Math.max(ZMIN, k2));
    setGlide(smooth);
    setZ(bound({ k: k3, x: cx - (cx - x) * (k3 / k), y: cy - (cy - y) * (k3 / k) }));
  };
  const step = (f: number) => {
    const el = box.current!;
    zoomAt(zr.current.k * f, el.clientWidth / 2, el.clientHeight / 2, true);
  };

  useEffect(() => {
    setGlide(true);
    setZ({ k: 1, x: 0, y: 0 });
  }, [resetKey]);

  useEffect(() => {
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomAt(zr.current.k * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top, false);
      } else if (zr.current.k > 1) {
        // Zoomed in, a scroll moves around the sheet instead of the page.
        e.preventDefault();
        setGlide(false);
        setZ(bound({ ...zr.current, x: zr.current.x - e.deltaX, y: zr.current.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const down = (e: PointerEvent) => {
    if (zr.current.k <= 1 || e.button !== 0) return;
    pan.current = { id: e.pointerId, x: e.clientX, y: e.clientY, zx: zr.current.x, zy: zr.current.y, moved: false };
  };
  const move = (e: PointerEvent) => {
    const p = pan.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < 4) return;
    if (!p.moved) {
      p.moved = true;
      box.current!.setPointerCapture(e.pointerId);
      document.documentElement.classList.add("is-grabbing");
    }
    setGlide(false);
    setZ(bound({ ...zr.current, x: p.zx + dx, y: p.zy + dy }));
  };
  const up = () => {
    dragged.current = !!pan.current?.moved;
    pan.current = null;
    document.documentElement.classList.remove("is-grabbing");
  };

  return (
    <div
      ref={box}
      className="mb-zoom"
      data-zoomed={z.k > 1.001 || undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        if (dragged.current) {
          e.stopPropagation();
          dragged.current = false;
        }
      }}
    >
      <div className="mb-zoom-content" data-glide={glide || undefined} style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.k})` }}>
        {children}
      </div>
      <div className="mb-zoom-bar" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className="mb-zoom-btn" onClick={() => step(1 / 1.5)} disabled={z.k <= ZMIN} aria-label="Zoom out">
          −
        </button>
        <button type="button" className="mb-zoom-pct mono-label" onClick={() => (setGlide(true), setZ({ k: 1, x: 0, y: 0 }))} title="Fit the sheet">
          {Math.round(z.k * 100)}%
        </button>
        <button type="button" className="mb-zoom-btn" onClick={() => step(1.5)} disabled={z.k >= ZMAX} aria-label="Zoom in">
          +
        </button>
      </div>
    </div>
  );
}

// ─── 3D ──────────────────────────────────────────────────────────────────────

const VIEW = { rx: -24, ry: -34, k: 1 };
const INTRO = { rx: -10, ry: -100, k: 1 };
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (k: number) => 1 - Math.pow(1 - k, 4);
const easeInOut = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);
const clampX = (rx: number) => Math.max(-85, Math.min(85, rx));
const MAX_SPIN = 0.6; // degrees per ms a flick can start coasting at

type View = { rx: number; ry: number; k: number };

function Box3D({
  d,
  arts,
  outside,
  board,
  open,
  tween,
  hover,
}: {
  d: Dieline;
  arts: Arts;
  outside: string;
  board: string;
  open: number;
  /** The lid is being swung by the button, not dragged: let it glide. */
  tween: boolean;
  hover: PartId | null;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  // The view lives outside React: dragging, coasting and easing write the
  // transform straight to the scene, one element, every frame.
  const view = useRef<View>({ ...VIEW });
  const raf = useRef(0);
  const drag = useRef<{ x: number; y: number; at: number; vx: number; vy: number } | null>(null);

  const write = () => {
    const v = view.current;
    if (scene.current) scene.current.style.transform = `scale3d(${v.k}, ${v.k}, ${v.k}) rotateX(${v.rx}deg) rotateY(${v.ry}deg)`;
  };
  const stop = () => cancelAnimationFrame(raf.current);

  const glideTo = (to: View, ms: number, ease: (k: number) => number) => {
    stop();
    // Take the short way round.
    const from = { rx: view.current.rx, ry: to.ry + ((((view.current.ry - to.ry) % 360) + 540) % 360) - 180, k: view.current.k };
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = ease(k);
      view.current = { rx: from.rx + (to.rx - from.rx) * e, ry: from.ry + (to.ry - from.ry) * e, k: from.k + (to.k - from.k) * e };
      write();
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  // Measure before the first paint, so nothing grows from a guessed size.
  useLayoutEffect(() => {
    const el = stage.current!;
    const r = el.getBoundingClientRect();
    setBox({ w: r.width, h: r.height });
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // First look: the box swings round into its three-quarter view.
  useLayoutEffect(() => {
    if (!box || raf.current) return;
    if (reduceMotion()) {
      write();
      raf.current = -1;
      return;
    }
    view.current = { ...INTRO };
    write();
    glideTo(VIEW, 1300, easeOut);
  }, [box]);

  useEffect(() => stop, []);

  // Pinch or ⌘/Ctrl-scroll zooms the box; a plain scroll still scrolls the page.
  useEffect(() => {
    const el = stage.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      view.current = { ...view.current, k: Math.min(2.6, Math.max(0.5, view.current.k * Math.exp(-e.deltaY * 0.01))) };
      write();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const down = (e: PointerEvent) => {
    if (drag.current) return; // one finger at a time
    stop();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, at: performance.now(), vx: 0, vy: 0 };
    document.documentElement.classList.add("is-grabbing");
  };
  const move = (e: PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const now = performance.now();
    const dt = Math.max(8, now - g.at); // coalesced events report tiny gaps
    const dy = (e.clientX - g.x) * 0.4;
    const dx = -(e.clientY - g.y) * 0.4;
    // Smoothed velocity in degrees per ms, for the coast after release.
    g.vy = g.vy * 0.3 + (dy / dt) * 0.7;
    g.vx = g.vx * 0.3 + (dx / dt) * 0.7;
    g.x = e.clientX;
    g.y = e.clientY;
    g.at = now;
    view.current = { ...view.current, rx: clampX(view.current.rx + dx), ry: view.current.ry + dy };
    write();
  };
  const up = () => {
    const g = drag.current;
    drag.current = null;
    document.documentElement.classList.remove("is-grabbing");
    if (!g || reduceMotion()) return;
    // A flick keeps turning and slows to a stop; a held pointer doesn't.
    const cap = (v: number) => Math.max(-MAX_SPIN, Math.min(MAX_SPIN, v));
    let { vx, vy } = performance.now() - g.at > 80 ? { vx: 0, vy: 0 } : { vx: cap(g.vx), vy: cap(g.vy) };
    let last = performance.now();
    const coast = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      const f = Math.pow(0.92, dt / 16.7);
      vx *= f;
      vy *= f;
      const rx = clampX(view.current.rx + vx * dt);
      if (rx !== view.current.rx + vx * dt) vx = 0; // the poles are soft walls
      view.current = { ...view.current, rx, ry: view.current.ry + vy * dt };
      write();
      if (Math.hypot(vx, vy) > 0.004) raf.current = requestAnimationFrame(coast);
    };
    raf.current = requestAnimationFrame(coast);
  };

  if (!box) return <div ref={stage} className="mb-stage" />;

  const { L, W, D, t } = d.dims;
  // Fit the box with its lid open behind it.
  const s = Math.min(box.w / (Math.hypot(L, W) * 1.2), box.h / (D + W * 1.25 + Math.hypot(L, W) * 0.3));
  const X = (L / 2) * s;
  const Y = (D / 2) * s;
  const Z = (W / 2) * s;
  const tS = Math.max(1.5, t * s * 1.5);
  const inner = (D - t) * s;
  const angle = open * 110;
  const earIn = Math.min(1.5, W * 0.18) * s;
  const tuckIn = Math.min(1.5, (D - t) * 0.38, L * 0.2) * s;
  const taper = (i: number) => `polygon(0 0, 100% 0, calc(100% - ${i}px) 100%, ${i}px 100%)`;

  const face = (part: PartId | null, w: number, h: number, transform: string, opts: { shade?: number; color?: string; clip?: string; both?: boolean } = {}) => (
    <Face
      part={part}
      art={part ? arts[part] : undefined}
      w={w}
      h={h}
      s={s}
      transform={transform}
      color={opts.color ?? outside}
      shade={opts.shade ?? 0}
      clip={opts.clip}
      both={opts.both}
      lit={!!part && hover === part}
    />
  );

  return (
    <div
      ref={stage}
      className="mb-stage"
      data-tween={tween || undefined}
      style={{ "--lid-ms": open > 0.5 ? "760ms" : "520ms" } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className="mb-lift" style={{ transform: `translateY(${W * s * 0.4 * open}px)` }}>
        <div ref={scene} className="mb-scene" style={{ transform: `scale3d(${view.current.k}, ${view.current.k}, ${view.current.k}) rotateX(${view.current.rx}deg) rotateY(${view.current.ry}deg)` }}>
          <div className="mb-shadow" style={{ width: (L + 3) * s, height: (W + 3) * s, marginLeft: (-(L + 3) * s) / 2, marginTop: (-(W + 3) * s) / 2, transform: `translateY(${Y + 1}px) rotateX(90deg)` }} />

          {/* Base */}
          {face("bottom", L, W, `rotateX(-90deg) translateZ(${Y}px)`, { shade: 0.3 })}
          {face(null, L, W, `rotateX(90deg) translateZ(${-Y + 0.5}px)`, { color: board, shade: 0.22 })}
          {face("front", L, D, `translateZ(${Z}px)`, { shade: 0.02 })}
          {face(null, L, D, `rotateY(180deg) translateZ(${-Z + 0.5}px)`, { color: board, shade: 0.12 })}
          {face("back", L, D, `rotateY(180deg) translateZ(${Z}px)`, { shade: 0.1 })}
          {face(null, L, D, `translateZ(${-Z + 0.5}px)`, { color: board, shade: 0.06 })}
          {face("right", W, D, `rotateY(90deg) translateZ(${X}px)`, { shade: 0.14 })}
          {face("left", W, D, `rotateY(-90deg) translateZ(${X}px)`, { shade: 0.14 })}
          {face("innerRight", W, D - t, `translateY(${(t * s) / 2}px) rotateY(-90deg) translateZ(${-X + tS}px)`, { shade: 0.16 })}
          {face("innerLeft", W, D - t, `translateY(${(t * s) / 2}px) rotateY(90deg) translateZ(${-X + tS}px)`, { shade: 0.1 })}

          {/* Lid, hinged on the back wall's top edge */}
          <div className="mb-group" style={{ transform: `translate3d(0, ${-Y}px, ${-Z}px) rotateX(${angle}deg)` }}>
            {face("lid", L, W, `translate3d(0, 0, ${Z}px) rotateX(90deg)`)}
            {face(null, L, W, `translate3d(0, 0.5px, ${Z}px) rotateX(-90deg)`, { color: board, shade: 0.08 })}
            {face("ears", W, D - t, `translate3d(${X - tS * 2}px, ${inner / 2}px, ${Z}px) rotateY(90deg)`, { shade: 0.18, both: true, clip: taper(earIn) })}
            {face("ears", W, D - t, `translate3d(${-X + tS * 2}px, ${inner / 2}px, ${Z}px) rotateY(-90deg)`, { shade: 0.18, both: true, clip: taper(earIn) })}
            <div className="mb-group" style={{ transform: `translate3d(0, 0, ${2 * Z - tS}px) rotateX(${open * 50}deg)` }}>
              {face("tuck", L, D - t, `translate3d(0, ${inner / 2}px, 0)`, { shade: 0.06, clip: taper(tuckIn) })}
              {face(null, L, D - t, `translate3d(0, ${inner / 2}px, -0.5px) rotateY(180deg)`, { color: board, shade: 0.14, clip: taper(tuckIn) })}
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="mb-reset reel-reset mono-label"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => (reduceMotion() ? ((view.current = { ...VIEW }), write()) : glideTo(VIEW, 700, easeInOut))}
      >
        Reset view
      </button>
    </div>
  );
}

function Face({
  art,
  w,
  h,
  s,
  transform,
  color,
  shade,
  clip,
  both,
  lit,
}: {
  part: PartId | null;
  art?: Art;
  w: number;
  h: number;
  s: number;
  transform: string;
  color: string;
  shade: number;
  clip?: string;
  both?: boolean;
  lit?: boolean;
}) {
  const bw = w + BLEED * 2;
  const bh = h + BLEED * 2;
  const [iw, ih] = art && art.turn % 2 ? [bh, bw] : [bw, bh];
  return (
    <div
      className="mb-face"
      data-both={both || undefined}
      data-lit={lit || undefined}
      style={{
        width: w * s,
        height: h * s,
        marginLeft: (-w * s) / 2,
        marginTop: (-h * s) / 2,
        transform,
        backgroundColor: color,
        clipPath: clip,
      }}
    >
      {art && (
        <div
          key={art.src}
          className="mb-face-art"
          style={{
            width: iw * s,
            height: ih * s,
            left: ((w - iw) / 2) * s,
            top: ((h - ih) / 2) * s,
            transform: `rotate(${art.turn * 90}deg)`,
            backgroundImage: `url("${art.src}")`,
            backgroundSize: art.fit,
          }}
        />
      )}
      <div className="mb-face-shade" style={{ opacity: shade }} />
    </div>
  );
}

// ─── Parts ───────────────────────────────────────────────────────────────────

function PartsTable({
  d,
  arts,
  unit,
  hover,
  onHover,
  onPick,
  onDrop,
  onUpdate,
  onRemove,
}: {
  d: Dieline;
  arts: Arts;
  unit: Unit;
  hover: PartId | null;
  onHover: (p: PartId | null) => void;
  onPick: (p: PartId) => void;
  onDrop: (p: PartId) => (e: DragEvent) => void;
  onUpdate: (p: PartId, patch: Partial<Art>) => void;
  onRemove: (p: PartId) => void;
}) {
  const u = unit === "in" ? "in" : "mm";
  return (
    <div className="mb-table-wrap">
      <table className="mb-table">
        <thead>
          <tr className="caption">
            <th>Art</th>
            <th>Part</th>
            <th>Qty</th>
            <th>Finished ({u})</th>
            <th>Art file, with bleed</th>
            <th>Side</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {PARTS.map((p) => {
            const [w, h] = partSize(d, p.id);
            const bw = w + BLEED * 2;
            const bh = h + BLEED * 2;
            const art = arts[p.id];
            return (
              <tr
                key={p.id}
                data-on={hover === p.id || undefined}
                onPointerEnter={() => onHover(p.id)}
                onPointerLeave={() => onHover(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop(p.id)}
              >
                <td>
                  <button
                    type="button"
                    className="mb-thumb"
                    style={{ aspectRatio: `${bw} / ${bh}` }}
                    data-filled={!!art || undefined}
                    onClick={() => onPick(p.id)}
                    aria-label={`${art ? "Replace" : "Add"} art for ${p.name}`}
                  >
                    {art ? (
                      <span
                        key={art.src}
                        className="mb-thumb-art"
                        style={{ backgroundImage: `url("${art.src}")`, backgroundSize: art.fit }}
                      />
                    ) : (
                      "+"
                    )}
                  </button>
                </td>
                <td>
                  <span className="mb-part">{p.name}</span>
                  <span className="caption mb-note">{p.note}</span>
                </td>
                <td className="mono-label">{partCount(d, p.id)}</td>
                <td className="mono-label mb-num">
                  <span key={`${fmt(w, unit)}x${fmt(h, unit)}`} className="mb-fresh">
                    {fmt(w, unit)} × {fmt(h, unit)}
                  </span>
                  {p.id === "ears" || p.id === "tuck" ? <span className="caption mb-note">tapered</span> : null}
                  {p.id === "innerRight" || p.id === "innerLeft" ? <span className="caption mb-note">+ {fmt(0.125, unit)} tabs</span> : null}
                </td>
                <td className="mono-label mb-num">
                  <span key={`${fmt(bw, unit)}x${fmt(bh, unit)}`} className="mb-fresh">
                    {fmt(bw, unit)} × {fmt(bh, unit)} {u}
                    <span className="caption mb-note">
                      {Math.round(bw * DPI)} × {Math.round(bh * DPI)} px
                    </span>
                  </span>
                </td>
                <td>
                  <span className="mb-where" data-where={p.where}>
                    {p.where}
                  </span>
                </td>
                <td>
                  {art ? (
                    <div className="mb-actions">
                      <Quality art={art} w={bw} h={bh} />
                      <button type="button" className="ht-chip" onClick={() => onUpdate(p.id, { fit: art.fit === "cover" ? "contain" : "cover" })} title="Fill the panel, or fit inside it">
                        {art.fit === "cover" ? "Fill" : "Fit"}
                      </button>
                      <button type="button" className="ht-chip" onClick={() => onUpdate(p.id, { turn: art.turn + 1 })} title="Turn 90°">
                        ↻ {(art.turn % 4) * 90}°
                      </button>
                      <button type="button" className="ht-chip" onClick={() => onRemove(p.id)} title="Remove">
                        ✕
                      </button>
                    </div>
                  ) : (
                    <span className="caption">{isVisible(p.id) ? "Plain" : "Usually blank"}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// How sharp the art prints at this size.
function Quality({ art, w, h }: { art: Art; w: number; h: number }): ReactNode {
  if (!art.px) return <span className="caption mb-q" data-ok>Vector</span>;
  const [bw, bh] = art.turn % 2 ? [h, w] : [w, h];
  const [iw, ih] = art.px;
  const dpi = Math.round(art.fit === "cover" ? Math.min(iw / bw, ih / bh) : Math.max(iw / bw, ih / bh));
  return (
    <span className="caption mb-q" data-ok={dpi >= 240 || undefined} data-low={dpi < 150 || undefined} title={`${iw} × ${ih} px`}>
      {dpi} dpi
    </span>
  );
}

// ─── Sample art ──────────────────────────────────────────────────────────────

// A labeled card per part, sized to its art file, with an arrow to the top,
// so you can see which way every panel reads once folded.
function sampleArt(id: PartId, name: string, [w, h]: [number, number]) {
  const [bg, fg] = SAMPLE_COLORS[id];
  const bw = w + BLEED * 2;
  const bh = h + BLEED * 2;
  const fs = Math.min(bh * 0.22, (bw * 0.85) / (name.length * 0.62));
  const a = Math.min(bh * 0.14, bw * 0.1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${bw} ${bh}">
<rect width="${bw}" height="${bh}" fill="${bg}"/>
<rect x="${BLEED + 0.12}" y="${BLEED + 0.12}" width="${w - 0.24}" height="${h - 0.24}" fill="none" stroke="${fg}" stroke-opacity=".35" stroke-width="0.03" stroke-dasharray="0.12 0.08"/>
<path d="M${bw / 2} ${BLEED + 0.2}l${a * 0.7} ${a}h${-a * 1.4}z" fill="${fg}"/>
<text x="${bw / 2}" y="${bh / 2 + fs * 0.35}" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${fs}" text-anchor="middle" fill="${fg}">${name.toUpperCase()}</text>
<text x="${BLEED + 0.25}" y="${bh - BLEED - 0.25}" font-family="Helvetica, Arial, sans-serif" font-size="${Math.min(0.32, bh * 0.08)}" fill="${fg}" fill-opacity=".6">${Number(w.toFixed(3))} × ${Number(h.toFixed(3))} in</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
