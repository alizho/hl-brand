// Geometry for a roll-end tuck-front mailer box (the "10 × 8 × 4 in Mailer Box
// Template" style): a bottom with rolled, double-thick side walls that lock
// into slots, a front and back wall with dust flaps, and a lid with ear flaps
// and a tuck flap. Everything is in inches; the dieline is the printed
// (outside) face of the flat sheet.
//
//   L = length (left to right, seen from the front)
//   W = width  (front to back)
//   D = depth  (height of the walls)
//   t = board thickness allowance (flute caliper)

export type Dims = { L: number; W: number; D: number; t: number };
export type Pt = [number, number];
export type Seg = [number, number, number, number];
export type Rot = 0 | 90 | 180 | 270;
export type Unit = "in" | "mm";

export type PartId =
  | "lid"
  | "front"
  | "back"
  | "right"
  | "left"
  | "bottom"
  | "tuck"
  | "innerRight"
  | "innerLeft"
  | "dust"
  | "ears";

export type Where = "Outside" | "Inside" | "Hidden";

export type Panel = {
  id: string;
  part: PartId;
  /** The panel's face on the sheet (locking tabs stick out past it). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Cut outline (tabs and tapers included). */
  shape: Pt[];
  /** Corner radius per vertex of `shape`. */
  round?: number[];
  /** Turn (clockwise) that takes the art from upright-on-the-box to its place on the sheet. */
  rot: Rot;
  /** Which sides are cut edges the art bleeds past: top, right, bottom, left. Tapered flaps bleed all round. */
  bleed: [boolean, boolean, boolean, boolean];
  rect: boolean;
};

export type Dieline = {
  dims: Dims;
  panels: Panel[];
  folds: Seg[];
  slots: Pt[][];
  /** Column edges along x and the extent of the sheet. */
  xs: number[];
  top: number;
  bottom: number;
  width: number;
  height: number;
};

export const BLEED = 0.125;
export const TAB = 0.125;
export const GAP = 1 / 16;
export const DPI = 300;

export const PRESETS = [
  { id: "6x4x2", L: 6, W: 4, D: 2 },
  { id: "8x6x2", L: 8, W: 6, D: 2 },
  { id: "9x6x3", L: 9, W: 6, D: 3 },
  { id: "10x8x4", L: 10, W: 8, D: 4 },
  { id: "12x9x4", L: 12, W: 9, D: 4 },
  { id: "12x12x4", L: 12, W: 12, D: 4 },
  { id: "14x10x4", L: 14, W: 10, D: 4 },
  { id: "16x12x6", L: 16, W: 12, D: 6 },
] as const;

export const FLUTES = [
  { id: "F", label: "F-flute", t: 1 / 32, note: "1/32 in · thin, retail" },
  { id: "E", label: "E-flute", t: 1 / 16, note: "1/16 in · the usual mailer" },
  { id: "B", label: "B-flute", t: 1 / 8, note: "1/8 in · heavy shipping" },
] as const;

export const PARTS: { id: PartId; name: string; where: Where; note: string }[] = [
  { id: "lid", name: "Lid", where: "Outside", note: "The top of the closed box" },
  { id: "front", name: "Front wall", where: "Outside", note: "Faces you; the tuck flap slides behind it" },
  { id: "back", name: "Back wall", where: "Outside", note: "The lid hinges off its top edge" },
  { id: "right", name: "Right side", where: "Outside", note: "Outer layer of the rolled right wall" },
  { id: "left", name: "Left side", where: "Outside", note: "Outer layer of the rolled left wall" },
  { id: "bottom", name: "Bottom", where: "Outside", note: "Underneath; often left plain" },
  { id: "tuck", name: "Tuck flap", where: "Inside", note: "Seen when the lid is open" },
  { id: "innerRight", name: "Inner right wall", where: "Inside", note: "Rolls over into the box; seen when open" },
  { id: "innerLeft", name: "Inner left wall", where: "Inside", note: "Rolls over into the box; seen when open" },
  { id: "dust", name: "Dust flaps", where: "Hidden", note: "Fold inside the rolled side walls" },
  { id: "ears", name: "Lid ear flaps", where: "Hidden", note: "Fold down inside the sides when closed" },
];

const rect = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export function buildDieline(dims: Dims): Dieline {
  const { L, W, D, t } = dims;
  const x0 = 0;
  const x1 = D;
  const x2 = D + W;
  const x3 = 2 * D + W;
  const x4 = 2 * D + 2 * W;
  const tuck = D - t;
  const x5 = x4 + tuck;
  const inner = D - t; // the rolled inner wall, a board shy so it folds square
  const dust = Math.max(0.75, Math.min(D - t, W / 2 - 0.875)); // stops short of meeting in the middle
  const ear = D - t;
  const earIn = Math.min(1.5, W * 0.18);
  const tuckIn = Math.min(1.5, tuck * 0.38, L * 0.2);
  const r = Math.min(0.35, D * 0.1);

  // Two locking tabs on each inner wall, and the slots they key into.
  const tw = Math.min(1.6, W * 0.22);
  const tabXs = [x1 + W * 0.3 - tw / 2, x1 + W * 0.7 - tw / 2];

  const panels: Panel[] = [];
  const add = (p: Omit<Panel, "shape" | "rect"> & { shape?: Pt[] }) =>
    panels.push({ ...p, shape: p.shape ?? rect(p.x, p.y, p.w, p.h), rect: !p.shape });

  // Main row
  add({ id: "front", part: "front", x: x0, y: 0, w: D, h: L, rot: 270, bleed: [false, false, false, true] });
  add({ id: "bottom", part: "bottom", x: x1, y: 0, w: W, h: L, rot: 270, bleed: [false, false, false, false] });
  add({ id: "back", part: "back", x: x2, y: 0, w: D, h: L, rot: 90, bleed: [false, false, false, false] });
  add({ id: "lid", part: "lid", x: x3, y: 0, w: W, h: L, rot: 270, bleed: [false, false, false, false] });

  // Tuck flap, tapered at both ends.
  add({
    id: "tuck",
    part: "tuck",
    x: x4,
    y: 0,
    w: tuck,
    h: L,
    rot: 270,
    bleed: [true, true, true, true],
    shape: [
      [x4, 0],
      [x5, tuckIn],
      [x5, L - tuckIn],
      [x4, L],
    ],
    round: [0, r, r, 0],
  });

  // Side walls and their rolled inner walls, above (right) and below (left).
  add({ id: "right", part: "right", x: x1, y: -D, w: W, h: D, rot: 0, bleed: [false, true, false, true] });
  add({ id: "left", part: "left", x: x1, y: L, w: W, h: D, rot: 180, bleed: [false, true, false, true] });

  const tabs = (edge: number, dir: -1 | 1): Pt[] =>
    tabXs.flatMap((a): Pt[] => [
      [a, edge],
      [a + 0.06, edge + dir * TAB],
      [a + tw - 0.06, edge + dir * TAB],
      [a + tw, edge],
    ]);
  const yi = -D - inner;
  add({
    id: "innerRight",
    part: "innerRight",
    x: x1,
    y: yi,
    w: W,
    h: inner,
    rot: 180,
    bleed: [true, true, false, true],
    shape: [[x1, -D], [x1, yi], ...tabs(yi, -1), [x2, yi], [x2, -D]],
  });
  const yo = L + D + inner;
  add({
    id: "innerLeft",
    part: "innerLeft",
    x: x1,
    y: L + D,
    w: W,
    h: inner,
    rot: 0,
    bleed: [false, true, true, true],
    shape: [[x1, L + D], [x2, L + D], [x2, yo], ...tabs(yo, 1).reverse(), [x1, yo]],
  });

  // Dust flaps on the front and back walls.
  const dw = D - GAP;
  add({ id: "dust-fr", part: "dust", x: x0, y: -dust, w: dw, h: dust, rot: 0, bleed: [true, true, false, true] });
  add({ id: "dust-fl", part: "dust", x: x0, y: L, w: dw, h: dust, rot: 180, bleed: [false, true, true, true] });
  add({ id: "dust-br", part: "dust", x: x2 + GAP, y: -dust, w: dw, h: dust, rot: 0, bleed: [true, true, false, true] });
  add({ id: "dust-bl", part: "dust", x: x2 + GAP, y: L, w: dw, h: dust, rot: 180, bleed: [false, true, true, true] });

  // Ear flaps on the lid, tapered.
  add({
    id: "ear-r",
    part: "ears",
    x: x3,
    y: -ear,
    w: W,
    h: ear,
    rot: 0,
    bleed: [true, true, true, true],
    shape: [
      [x3, 0],
      [x3 + earIn, -ear],
      [x4 - earIn, -ear],
      [x4, 0],
    ],
    round: [0, r, r, 0],
  });
  add({
    id: "ear-l",
    part: "ears",
    x: x3,
    y: L,
    w: W,
    h: ear,
    rot: 180,
    bleed: [true, true, true, true],
    shape: [
      [x3, L],
      [x4, L],
      [x4 - earIn, L + ear],
      [x3 + earIn, L + ear],
    ],
    round: [0, 0, r, r],
  });

  const folds: Seg[] = [
    [x1, 0, x1, L],
    [x2, 0, x2, L],
    [x3, 0, x3, L],
    [x4, 0, x4, L],
    [x1, 0, x2, 0],
    [x1, L, x2, L],
    [x1, -D, x2, -D],
    [x1, L + D, x2, L + D],
    [x0, 0, x0 + dw, 0],
    [x0, L, x0 + dw, L],
    [x2 + GAP, 0, x3, 0],
    [x2 + GAP, L, x3, L],
    [x3, 0, x4, 0],
    [x3, L, x4, L],
  ];

  // Slots on the bottom's folds, cut into the side wall, for the tabs to lock into.
  const sd = Math.max(t, 1 / 16) * 1.5;
  const slots: Pt[][] = tabXs.flatMap((a) => [
    [[a, 0], [a + 0.06, -sd], [a + tw - 0.06, -sd], [a + tw, 0]] as Pt[],
    [[a, L], [a + 0.06, L + sd], [a + tw - 0.06, L + sd], [a + tw, L]] as Pt[],
  ]);

  const top = yi - TAB;
  const bottom = yo + TAB;
  return { dims, panels, folds, slots, xs: [x0, x1, x2, x3, x4, x5], top, bottom, width: x5, height: bottom - top };
}

/** The part's finished face size, upright as it reads on the box: [width, height]. */
export function partSize(d: Dieline, part: PartId): [number, number] {
  const p = d.panels.find((q) => q.part === part)!;
  return p.rot === 90 || p.rot === 270 ? [p.h, p.w] : [p.w, p.h];
}

export function partCount(d: Dieline, part: PartId) {
  return d.panels.filter((p) => p.part === part).length;
}

export function fmt(v: number, unit: Unit) {
  if (unit === "mm") return (v * 25.4).toFixed(1).replace(/\.0$/, "");
  return String(Number(v.toFixed(3)));
}

/** Path for a polygon, rounding the corners named in `round`. */
export function roundedPath(points: Pt[], round?: number[]) {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const [x, y] = points[i];
    const r = round?.[i] ?? 0;
    if (!r) {
      d += `${i ? "L" : "M"}${x} ${y} `;
      continue;
    }
    const [px, py] = points[(i - 1 + n) % n];
    const [nx, ny] = points[(i + 1) % n];
    const toward = (ax: number, ay: number) => {
      const len = Math.hypot(ax - x, ay - y) || 1;
      const k = Math.min(r, len / 2) / len;
      return [x + (ax - x) * k, y + (ay - y) * k];
    };
    const [ax, ay] = toward(px, py);
    const [bx, by] = toward(nx, ny);
    d += `${i ? "L" : "M"}${ax} ${ay} Q${x} ${y} ${bx} ${by} `;
  }
  return d + "Z";
}
