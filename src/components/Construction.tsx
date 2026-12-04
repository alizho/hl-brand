import type { ReactNode } from "react";
import { MARK, WORDMARK } from "../data/logoGeometry";

// Construction drawings for the logo, drawn from the real outlines so every
// guide lands on an actual edge. Coordinates are in the master artwork's units.

type Dim = { x1: number; y1: number; x2: number; y2: number; label: string; side?: "above" | "below" | "left" | "right" };

// A dimension: a thin line with end ticks and a label beside it.
function Dimension({ x1, y1, x2, y2, label, side = "above" }: Dim) {
  const horizontal = y1 === y2;
  const t = 5;
  const lx = (x1 + x2) / 2;
  const ly = (y1 + y2) / 2;
  const off = 9;
  const tx = horizontal ? lx : side === "left" ? x1 - off : x1 + off;
  const ty = horizontal ? (side === "below" ? y1 + off + 8 : y1 - off) : ly + 4;
  const anchor = horizontal ? "middle" : side === "left" ? "end" : "start";
  return (
    <g className="cx-dim">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {horizontal ? (
        <>
          <line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} />
          <line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} />
        </>
      ) : (
        <>
          <line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} />
          <line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} />
        </>
      )}
      <text x={tx} y={ty} textAnchor={anchor}>
        {label}
      </text>
    </g>
  );
}

// A corner or notch radius: the full circle, dashed, with its centre marked.
function Radius({ cx, cy, r, label, dx = 0, dy = 18 }: { cx: number; cy: number; r: number; label: string; dx?: number; dy?: number }) {
  return (
    <g className="cx-radius">
      <circle cx={cx} cy={cy} r={r} />
      <circle cx={cx} cy={cy} r={2} className="cx-centre" />
      <text x={cx + dx} y={cy + dy + 4} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function Spec({ rows }: { rows: [string, string, string][] }) {
  return (
    <dl className="cx-spec">
      {rows.map(([k, v, note]) => (
        <div key={k}>
          <dt className="mono-label">{k}</dt>
          <dd>{v}</dd>
          <dd className="cx-spec-note">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

function Frame({ viewBox, children, label }: { viewBox: string; children: ReactNode; label: string }) {
  return (
    <svg className="cx" viewBox={viewBox} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

// ─── Wordmark ────────────────────────────────────────────────────────────

const CELL = 102.9; // one letter's square
const U = CELL / 4; // the module the letters are drawn on
const OFFSET = 46.8; // container to letters
const ROWS = [46.8, 160]; // top of each line
const COLS = [
  [152.8, 258.8, 364.8, 470.7], // HARD
  [46.8, 152.8, 258.8, 364.7, 470.7, 576.7], // LAUNCH
];

export function WordmarkConstruction() {
  const { width: W, height: H } = WORDMARK;
  const m = 64;
  return (
    <div className="cx-wrap">
      <Frame viewBox={`${-m} ${-m} ${W + m * 2} ${H + m * 2}`} label="Wordmark construction: letters on a four-by-four module grid inside a container offset 1.8 modules">
        {/* Line guides, run past the artwork */}
        {[0, ROWS[0], ROWS[0] + CELL, ROWS[1], ROWS[1] + CELL, H].map((y) => (
          <line key={`h${y}`} className="cx-guide" x1={-m} x2={W + m} y1={y} y2={y} />
        ))}
        {[0, OFFSET, W - OFFSET, W].map((x) => (
          <line key={`v${x}`} className="cx-guide" x1={x} x2={x} y1={-m} y2={H + m} />
        ))}

        <path d={WORDMARK.container} fillRule="evenodd" className="cx-blob" />
        {WORDMARK.letters.map((l, i) => (
          <path key={i} d={l.d} fillRule={l.evenodd ? "evenodd" : undefined} className="cx-letter" />
        ))}
        {WORDMARK.counters.map((d, i) => (
          <path key={i} d={d} className="cx-counter" />
        ))}

        {/* Every letter is one cell, split into a 4 × 4 module grid */}
        {COLS.map((row, r) =>
          row.map((x) => (
            <g key={`${r}-${x}`} className="cx-cell">
              <rect x={x} y={ROWS[r]} width={CELL} height={CELL} />
              {[1, 2, 3].map((k) => (
                <g key={k}>
                  <line x1={x + U * k} x2={x + U * k} y1={ROWS[r]} y2={ROWS[r] + CELL} />
                  <line x1={x} x2={x + CELL} y1={ROWS[r] + U * k} y2={ROWS[r] + U * k} />
                </g>
              ))}
            </g>
          )),
        )}

        <Dimension x1={152.8} y1={-22} x2={152.8 + CELL} y2={-22} label="L" />
        <Dimension x1={258.8} y1={-22} x2={258.8 + U} y2={-22} label="u" />
        <Dimension x1={0} y1={H + 22} x2={OFFSET} y2={H + 22} label="1.8u" side="below" />
        <Dimension x1={W + 22} y1={ROWS[0] + CELL} x2={W + 22} y2={ROWS[1]} label="0.4u" side="right" />
        <Dimension x1={W + 22} y1={0} x2={W + 22} y2={OFFSET} label="1.8u" side="right" />
        <Dimension x1={-22} y1={ROWS[1]} x2={-22} y2={ROWS[1] + CELL} label="L" side="left" />
      </Frame>
      <Spec
        rows={[
          ["L · Cell", "102.9", "Every letter fills one square cell, HARD centred over LAUNCH."],
          ["u · Module", "L / 4", "Stems, bars and counters snap to a 4 × 4 grid inside the cell."],
          ["Counter", "≈ 1u", "The square counters in A, R and the H are one module."],
          ["Tracking", "0.12u", "Letters nearly touch, so the word reads as one block."],
          ["Leading", "0.4u", "The gap between HARD and LAUNCH."],
          ["Container", "1.8u", "The blob follows the letters at one fixed offset, all the way round."],
        ]}
      />
    </div>
  );
}

// ─── Symbol ──────────────────────────────────────────────────────────────

const SU = MARK.height / 8; // 26.04: each letter is 8 × 8 modules

export function SymbolConstruction() {
  const { width: W, height: H } = MARK;
  const o = SU * 2; // the blob's offset
  const m = o + 56;
  const lx = 231.264; // the L's left edge
  // H's columns from its left edge, L's from its own (the gap isn't a whole module).
  const grid: number[] = [];
  for (let k = -2; k <= 8; k++) grid.push(k * SU);
  for (let k = 0; k <= 10; k++) grid.push(lx + k * SU);
  const gridY: number[] = [];
  for (let k = -2; k <= 10; k++) gridY.push(k * SU);
  return (
    <div className="cx-wrap">
      <Frame viewBox={`${-m} ${-m} ${W + m * 2} ${H + m * 2}`} label="Symbol construction: H and L on an eight-by-eight module grid, blob offset two modules">
        {/* Module grid, H's columns and L's columns separately (the gap is not a whole module) */}
        {grid.map((x) => (
          <line key={`g${x}`} className="cx-grid" x1={x} x2={x} y1={-o} y2={H + o} />
        ))}
        {gridY.map((y) => (
          <line key={`gy${y}`} className="cx-grid" x1={-o} x2={W + o} y1={y} y2={y} />
        ))}

        {/* The blob: the letters grown by 2u, round joins */}
        <g className="cx-blob-stroke">
          <path d={MARK.h} strokeWidth={o * 2} />
          <path d={MARK.l} strokeWidth={o * 2} />
        </g>
        <g className="cx-blob-fill">
          <path d={MARK.h} strokeWidth={o * 2 - 3} />
          <path d={MARK.l} strokeWidth={o * 2 - 3} />
        </g>
        <path d={MARK.h} className="cx-letter" />
        <path d={MARK.l} className="cx-letter" />

        {/* Letter boxes */}
        <rect className="cx-box" x={0} y={0} width={MARK.height} height={H} />
        <rect className="cx-box" x={lx} y={0} width={W - lx} height={H} />

        <Radius cx={130.19} cy={26.04} r={SU} label="1u" dy={-36} />
        <Radius cx={130.19} cy={182.27} r={SU} label="1u" dy={40} />
        <Radius cx={31.6} cy={31.6} r={31.6} label="1.2u" />
        <Radius cx={283.34} cy={52.08} r={SU * 2} label="2u" />
        <Radius cx={367.03} cy={72.54} r={31.6} label="1.2u" />
        <Radius cx={387.5} cy={156.23} r={SU * 2} label="2u" />

        <Dimension x1={0} y1={-o - 22} x2={MARK.height} y2={-o - 22} label="8u" />
        <Dimension x1={MARK.height} y1={-o - 22} x2={lx} y2={-o - 22} label="0.9u" />
        <Dimension x1={lx} y1={-o - 22} x2={W} y2={-o - 22} label="8u" />
        <Dimension x1={lx} y1={H + o + 22} x2={lx + SU * 4} y2={H + o + 22} label="4u" side="below" />
        <Dimension x1={-o - 22} y1={0} x2={-o - 22} y2={H} label="8u" side="left" />
        <Dimension x1={W + o + 22} y1={H / 2} x2={W + o + 22} y2={H} label="4u" side="right" />
        <Dimension x1={W} y1={H + 18} x2={W + o} y2={H + 18} label="2u" side="below" />
      </Frame>
      <Spec
        rows={[
          ["u · Module", "Letter / 8", "H and L are each an 8 × 8 square of modules."],
          ["Counters", "2u wide", "The H’s notches are 2u across with a 1u round end."],
          ["Stems", "4u", "The L’s upright and foot are half the letter."],
          ["Corners", "1.2u · 2u", "Small radius on outside corners, 2u where the L turns."],
          ["Gap", "0.9u", "Just under a module between H and L."],
          ["Blob", "2u", "The container is the letters grown by 2u with round joins."],
        ]}
      />
    </div>
  );
}
