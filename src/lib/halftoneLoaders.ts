import { UNICORN_COLS, UNICORN_FRAMES, UNICORN_ROWS } from "../data/unicornFrames";

// The halftone loading indicators: brand blue dots with nothing behind them.
// Three are a tone that changes over time, seen through the sky's halftone
// screen (each dot sized by the tone where it sits); the unicorn is ten drawn
// frames. Drawn live by HalftoneLoader.tsx, or saved as a looping SVG.
export type LoaderName = "wave" | "cloud" | "sparkles" | "unicorn";
export type Dot = { x: number; y: number; r: number };

type Loader = {
  label: string;
  width: number; // px it's drawn at; also the saved SVG's size
  height: number;
  fills?: boolean; // takes the box's own size and shape instead of scaling to it
  seconds: number; // one loop
  fps: number;
};

export const LOADERS: Record<LoaderName, Loader> = {
  wave: { label: "Dot wave", width: 320, height: 200, fills: true, seconds: 1.96, fps: 30 },
  cloud: { label: "Cloud", width: 150, height: 100, seconds: 4.2, fps: 30 },
  sparkles: { label: "Sparkles", width: 150, height: 136, seconds: 2.24, fps: 30 },
  unicorn: { label: "Running unicorn", width: 136, height: 84, seconds: UNICORN_FRAMES.length / 10, fps: 10 },
};

export const LOADER_NAMES = Object.keys(LOADERS) as LoaderName[];

const ANGLE = (-27 * Math.PI) / 180; // the sky's screen angle (lib/riso.ts)
const PITCH = { wave: 6, cloud: 4.5, sparkles: 4.5 }; // px between dots
const FAINTEST = 0.3; // px; smaller dots aren't drawn
const RADIUS = 16; // the saved wave's corner rounding
const UNICORN_DOT = 0.42; // a unicorn dot's radius, as a share of the spacing

const clamp = (value: number) => Math.min(1, Math.max(0, value));
// 0 to 1 and back, once every whole turn.
const swing = (turns: number) => 0.5 + 0.5 * Math.sin(turns * Math.PI * 2);

// How much ink there is at a point (px from the middle), `at` 0 to 1 of the way
// through the loop.
type Tone = (x: number, y: number, at: number) => number;

const wave: Tone = (x, y, at) => 0.05 + 0.75 * swing((x + y * 0.45) / 214 - at) ** 3;

const PUFFS = [
  [-36, 14, 22],
  [-14, -6, 29],
  [18, -2, 25],
  [40, 15, 20],
  [0, 17, 22],
];
const cloud: Tone = (x, y, at) => {
  const up = y - Math.sin(at * Math.PI * 2) * 4; // bobs once a loop, shimmers twice
  let ink = 0;
  for (const [cx, cy, r] of PUFFS) ink = Math.max(ink, clamp((r - Math.hypot(x - cx, up - cy)) / 6));
  if (up > 32) ink *= clamp((37 - up) / 5); // flat underneath
  return ink * (0.3 + 0.65 * swing(x / 126 + up / 163 - at * 2));
};

const STARS = [
  { x: -13, y: 4, r: 56, turn: 0 },
  { x: 39, y: -32, r: 30, turn: 1 / 3 },
  { x: 37, y: 38, r: 23, turn: 2 / 3 },
];
const sparkles: Tone = (x, y, at) => {
  let ink = 0;
  for (const star of STARS) {
    const r = star.r * (0.3 + 0.7 * swing(at - star.turn));
    ink = Math.max(ink, clamp((1.06 - (Math.abs(x - star.x) / r) ** 0.55 - (Math.abs(y - star.y) / r) ** 0.55) * 4));
  }
  return ink * 0.95;
};

const TONES = { wave, cloud, sparkles };

// The turned grid's dots that fit whole inside a box, from its middle.
function grid(pitch: number, width: number, height: number, radius: number) {
  const halfW = width / 2 - pitch / 2;
  const halfH = height / 2 - pitch / 2;
  const corner = Math.max(0, Math.min(radius, halfW, halfH));
  const reach = Math.ceil(Math.hypot(width, height) / 2 / pitch);
  const spots: { x: number; y: number }[] = [];
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      const x = (i * Math.cos(ANGLE) - j * Math.sin(ANGLE)) * pitch;
      const y = (i * Math.sin(ANGLE) + j * Math.cos(ANGLE)) * pitch;
      const outX = Math.abs(x) - halfW + corner;
      const outY = Math.abs(y) - halfH + corner;
      if (outX > corner || outY > corner || Math.hypot(Math.max(outX, 0), Math.max(outY, 0)) > corner) continue;
      spots.push({ x, y });
    }
  }
  return spots;
}

const unicorn = UNICORN_FRAMES.map((rows) => {
  const pitch = LOADERS.unicorn.width / UNICORN_COLS;
  const dots: Dot[] = [];
  rows.forEach((row, r) => {
    for (let c = 0; c < UNICORN_COLS; c++) {
      if (!((parseInt(row[c >> 2], 16) >> (3 - (c & 3))) & 1)) continue;
      dots.push({ x: (c + 0.5 - UNICORN_COLS / 2) * pitch, y: (r + 0.5 - UNICORN_ROWS / 2) * pitch, r: UNICORN_DOT * pitch });
    }
  });
  return dots;
});

// A loader laid out for a box: call it with how far through the loop it is, 0
// to 1, for the dots to draw, in px from the box's middle.
export function layOut(name: LoaderName, width: number, height: number, radius = RADIUS): (at: number) => Dot[] {
  const { fills, width: own, height: tall } = LOADERS[name];
  const scale = fills ? 1 : Math.min(width / own, height / tall);
  if (name === "unicorn") {
    const frames = unicorn.map((dots) => dots.map(({ x, y, r }) => ({ x: x * scale, y: y * scale, r: r * scale })));
    return (at) => frames[Math.floor(at * frames.length) % frames.length];
  }
  // Only the figure scales; its dots stay as far apart as ever.
  const pitch = PITCH[name];
  const tone = TONES[name];
  const spots = grid(pitch, width, height, fills ? radius : 0);
  return (at) => spots.map(({ x, y }) => ({ x, y, r: Math.sqrt(clamp(tone(x / scale, y / scale, at))) * 0.5 * pitch }));
}

// The loader as a standalone SVG that loops on its own: works in an <img>, on a
// slide, anywhere. Its background is clear.
export function loaderSvg(name: LoaderName, color = "#00AFFF") {
  const { width, height, seconds } = LOADERS[name];
  const dotsAt = layOut(name, width, height);
  const px = (value: number) => String(+value.toFixed(2));
  const loop = `dur="${seconds}s" repeatCount="indefinite"`;
  let body = "";

  if (name === "unicorn") {
    // One path a frame, its dots zero-length strokes with round ends; each shows for its turn.
    const count = UNICORN_FRAMES.length;
    body = UNICORN_FRAMES.map((_, i) => {
      const dots = dotsAt((i + 0.5) / count);
      const d = dots.map(({ x, y }) => `M${px(x)} ${px(y)}h0`).join("");
      const turns = Array.from({ length: count }, (_, turn) => (turn === i ? "visible" : "hidden")).join(";");
      return (
        `<path d="${d}" stroke="${color}" stroke-width="${px(dots[0].r * 2)}" stroke-linecap="round" visibility="${i ? "hidden" : "visible"}">` +
        `<animate attributeName="visibility" calcMode="discrete" values="${turns}" ${loop}/></path>`
      );
    }).join("\n");
  } else {
    const steps = name === "cloud" ? 32 : 20;
    const frames = Array.from({ length: steps + 1 }, (_, i) => dotsAt((i % steps) / steps));
    const circles = frames[0].map(({ x, y, r }, i) => {
      const sizes = frames.map((dots) => (dots[i].r < FAINTEST ? "0" : px(dots[i].r)));
      if (sizes.every((size) => size === "0")) return "";
      return `<circle cx="${px(x)}" cy="${px(y)}" r="${px(r)}"><animate attributeName="r" values="${sizes.join(";")}" ${loop}/></circle>`;
    });
    body = `<g fill="${color}">\n${circles.filter(Boolean).join("\n")}\n</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${-width / 2} ${-height / 2} ${width} ${height}" fill="none">\n${body}\n</svg>\n`;
}
