import { CLOUD_VERTEX } from "../components/kit/SkyShader";
import { grainTile, type Art } from "./reel";
import type { RisoSettings } from "./riso";

// The halftone tool: a graphic over the riso sky, printed as a screen of
// round dots that pop in one by one.
//
// Two halves. sampleDots() reads the graphic once per settings change and
// turns it into a list of dots (where, how big, when). createStage() draws a
// frame of that list over the sky for any time t, so the preview, the PNG and
// the recorded video are the same frames.

export type Fit = "contain" | "cover" | "stretch";
// What prints: the graphic's shape (alpha), its light parts, or its dark parts.
export type Source = "shape" | "light" | "dark";

export type HalftoneSettings = {
  // Placement
  scale: number; // the graphic's box, as a share of the frame
  x: number; // offset of its center, as a share of the frame's width
  y: number; // and height
  fit: Fit;
  source: Source;
  // Preprocessing
  blur: number; // design px
  gamma: number; // 1 is neutral; higher swells the midtones
  contrast: number; // 1 is neutral; S-curve that keeps black and white put
  // Dots
  cell: number; // grid spacing, design px
  dotSize: number; // largest dot, as a share of half the spacing (1 = touching)
  angle: number; // screen angle, degrees
  clampMin: number; // dots below this share of the largest are dropped
  clampMax: number; // dots above it are capped
  color: string;
  softness: number; // 0 is crisp; 1 blurs a dot's edge by a third of the spacing
};

export type Motion = {
  duration: number; // seconds until the last dot has landed
  pop: number; // seconds one dot takes to grow; 0 is no growth, it just appears
  overshoot: number; // 0 is a sharp ease-out; up to 1 swells past full size
  edgeNoise: number; // 0–1, how much the dot edges wobble while playing
  fps: number; // 0 is smooth; otherwise the dots move on this many frames a second, like stop motion
  syncSky: boolean; // step the cloud drift on the dots' frames too
};

export const HALFTONE_DEFAULTS: HalftoneSettings = {
  scale: 0.44,
  x: 0,
  y: 0,
  fit: "contain",
  source: "shape",
  blur: 0,
  gamma: 1.95,
  contrast: 1,
  cell: 14,
  dotSize: 0.75,
  angle: 0,
  clampMin: 0.77,
  clampMax: 1,
  color: "#ffffff",
  softness: 0.1,
};

export const MOTION_DEFAULTS: Motion = {
  duration: 2.4,
  pop: 0,
  overshoot: 0,
  edgeNoise: 0.35,
  fps: 12,
  syncSky: true,
};

// Sizes: 1 design px per this many frame px, as in the launch reel, so a look
// carries across formats.
export const designUnit = (w: number, h: number) => Math.min(w, h) / 1000;

// The riso screen and grain are set in CSS px; the frame is a 2x screen (lib/reel.ts).
const RISO_PX = 2;
const SKY = "#00aeff";

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// A steady pseudo-random value in [0, 1) for a lattice point.
function hash(i: number, j: number, salt: number) {
  const v = Math.sin(i * 127.1 + j * 311.7 + salt * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

// ─── Dots ────────────────────────────────────────────────────────────────────

export type Dots = {
  count: number;
  x: Float32Array;
  y: Float32Array;
  r: Float32Array; // final radius, frame px
  start: Float32Array; // when it starts to grow, as a share of the reveal (0–1)
  phase: Float32Array; // three per dot, for the edge wobble
};

type Rect = { x: number; y: number; w: number; h: number };

/** Where the graphic lands in the frame, and what it's clipped to (cover only). */
export function placement(art: Art, width: number, height: number, s: HalftoneSettings) {
  const box: Rect = { w: width * s.scale, h: height * s.scale, x: 0, y: 0 };
  const cx = width / 2 + s.x * width;
  const cy = height / 2 + s.y * height;
  box.x = cx - box.w / 2;
  box.y = cy - box.h / 2;
  let w = box.w;
  let h = box.h;
  if (s.fit !== "stretch") {
    const k = (s.fit === "contain" ? Math.min : Math.max)(box.w / art.w, box.h / art.h);
    w = art.w * k;
    h = art.h * k;
  }
  const image: Rect = { x: cx - w / 2, y: cy - h / 2, w, h };
  return { image, clip: s.fit === "cover" ? box : null };
}

// Contrast as an S-curve through (0,0), (½,½), (1,1): unlike a straight
// stretch about the middle, empty paper stays empty at any setting.
const curve = (v: number, c: number) => {
  if (c === 1 || v <= 0 || v >= 1) return v;
  const a = v ** c;
  return a / (a + (1 - v) ** c);
};

export function sampleDots(art: Art, width: number, height: number, s: HalftoneSettings, seed: number): Dots {
  const unit = designUnit(width, height);
  const cell = Math.max(2, s.cell * unit);
  const blur = s.blur * unit;
  const { image, clip } = placement(art, width, height, s);

  // The region worth reading: the visible graphic, plus room for the blur to spill.
  const shown = clip ?? image;
  const margin = blur * 2 + cell;
  const left = Math.max(0, Math.floor(shown.x - margin));
  const top = Math.max(0, Math.floor(shown.y - margin));
  const right = Math.min(width, Math.ceil(shown.x + shown.w + margin));
  const bottom = Math.min(height, Math.ceil(shown.y + shown.h + margin));
  const empty: Dots = { count: 0, x: new Float32Array(), y: new Float32Array(), r: new Float32Array(), start: new Float32Array(), phase: new Float32Array() };
  if (right <= left || bottom <= top) return empty;

  // Read it at about 8 samples across a cell: plenty to average, and cheap.
  const res = Math.min(1, 8 / cell);
  const sw = Math.max(1, Math.ceil((right - left) * res));
  const sh = Math.max(1, Math.ceil((bottom - top) * res));
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(res, res);
  ctx.translate(-left, -top);
  if (clip) {
    ctx.beginPath();
    ctx.rect(clip.x, clip.y, clip.w, clip.h);
    ctx.clip();
  }
  if (blur > 0) ctx.filter = `blur(${(blur * res).toFixed(2)}px)`;
  ctx.drawImage(art.img, image.x, image.y, image.w, image.h);
  const data = ctx.getImageData(0, 0, sw, sh).data;

  const value = new Float32Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) {
    const a = data[i * 4 + 3] / 255;
    if (a === 0) continue;
    if (s.source === "shape") {
      value[i] = a;
      continue;
    }
    // Colors come premultiplied out of the canvas only in spirit; read them straight.
    const lum = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
    value[i] = a * (s.source === "light" ? lum : 1 - lum);
  }
  const at = (fx: number, fy: number) => {
    const px = Math.floor((fx - left) * res);
    const py = Math.floor((fy - top) * res);
    return px < 0 || py < 0 || px >= sw || py >= sh ? 0 : value[py * sw + px];
  };

  // The lattice, turned to the screen angle and anchored on the frame's center
  // so the dots don't swim as the graphic moves.
  const theta = (s.angle * Math.PI) / 180;
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);
  const ox = width / 2;
  const oy = height / 2;
  const corners = [
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
  ].map(([x, y]) => [((x - ox) * ux + (y - oy) * uy) / cell, (-(x - ox) * uy + (y - oy) * ux) / cell]);
  const i0 = Math.floor(Math.min(...corners.map((c) => c[0])));
  const i1 = Math.ceil(Math.max(...corners.map((c) => c[0])));
  const j0 = Math.floor(Math.min(...corners.map((c) => c[1])));
  const j1 = Math.ceil(Math.max(...corners.map((c) => c[1])));

  // Average a k×k patch across each cell.
  const k = 4;
  const offsets: [number, number][] = [];
  for (let a = 0; a < k; a++) {
    for (let b = 0; b < k; b++) {
      const du = ((a + 0.5) / k - 0.5) * cell;
      const dv = ((b + 0.5) / k - 0.5) * cell;
      offsets.push([du * ux - dv * uy, du * uy + dv * ux]);
    }
  }

  const xs: number[] = [];
  const ys: number[] = [];
  const rs: number[] = [];
  const starts: number[] = [];
  const phases: number[] = [];
  const rMax = cell * 0.5 * s.dotSize;
  const invGamma = 1 / Math.max(0.05, s.gamma);
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const x = ox + (i * ux - j * uy) * cell;
      const y = oy + (i * uy + j * ux) * cell;
      if (x < left || x > right || y < top || y > bottom) continue;
      let sum = 0;
      for (const [dx, dy] of offsets) sum += at(x + dx, y + dy);
      let v = sum / offsets.length;
      if (v <= 0.001) continue;
      v = curve(v, s.contrast) ** invGamma;
      // Area follows tone, so the radius follows its square root.
      let f = Math.sqrt(v);
      if (f < s.clampMin) continue;
      f = Math.min(f, s.clampMax);
      const r = f * rMax;
      if (r < 0.35) continue;
      xs.push(x);
      ys.push(y);
      rs.push(r);
      starts.push(hash(i, j, seed));
      phases.push(hash(i, j, seed + 1) * 6.283, hash(i, j, seed + 2) * 6.283, hash(i, j, seed + 3) * 6.283);
    }
  }
  return {
    count: xs.length,
    x: Float32Array.from(xs),
    y: Float32Array.from(ys),
    r: Float32Array.from(rs),
    start: Float32Array.from(starts),
    phase: Float32Array.from(phases),
  };
}

// ─── Motion ──────────────────────────────────────────────────────────────────

// The pop: straight from nothing to full size, no fade. 1 − (1−p)⁴(1 − c·p)
// leaves fast (slope 4 + c) and, for c > 0, swells past 1 before settling:
// c = 4 peaks about 8% over, c = 8 about 34%. At c = 0 it's a plain quart-out.
export function popCurve(overshoot: number) {
  const c = overshoot * 8;
  return (p: number) => (p >= 1 ? 1 : p <= 0 ? 0 : 1 - (1 - p) ** 4 * (1 - c * p));
}

/** When the last dot lands, for a reveal of `duration` seconds. */
export const revealEnd = (m: Motion) => Math.max(m.duration, m.pop);

// ─── Sky ─────────────────────────────────────────────────────────────────────

// The tool's own cloud shader. Horizon is the site's bank along the bottom
// (SkyShader.tsx, same noise and drift); Scattered drops the bank and fills
// the sky with puffs. Density adds puffs (more separate clouds, in more of
// the sky, each keeping its shape) rather than thickening the ones there.
// Feather softens every cloud edge. Both stay at the site's look at 0, and
// the riso screen prints the result like the rest of the brand.
export type Clouds = {
  mode: "horizon" | "scattered";
  top: number; // horizon: where the bank starts, as a share of the height
  density: { horizon: number; scattered: number }; // how many puffs, 0–1, per mode
  opacity: number; // how solid a puff gets, 0–1
  size: number; // puffs across the frame's height (bigger = smaller puffs)
  feather: number; // 0 is the site's edge; 1 is very soft
};

// The size of the site's own puffs: what the Puff size slider calls 100%.
export const SITE_PUFFS = 2.2;

export const CLOUDS_DEFAULTS: Clouds = {
  mode: "horizon",
  top: 0.42,
  density: { horizon: 0.7, scattered: 0.5 },
  opacity: 0.6,
  size: 1 / 0.29,
  feather: 0,
};

const SKY_FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform float uPx;
uniform float uHalftone;
uniform float uCell;
uniform float uAngle;
uniform float uSoft;
uniform float uDensity; // the riso screen's ink
uniform float uBank;
uniform float uTop;
uniform float uAmount;
uniform float uOpacity;
uniform float uScale;
uniform float uFeather;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// The site's four octaves. Feathering lets the fine octaves fall away
// faster, so the edges lose their crisp detail as well as widening.
float fbm(vec2 p) {
  float fall = mix(0.5, 0.3, uFeather);
  float sum = 0.0;
  float norm = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    norm += amp;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.0;
    amp *= fall;
  }
  return sum / norm;
}

void main() {
  float t = uTime * 0.07;
  float e = uFeather;
  float dither = (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
  float alpha = 0.0;

  // The bank, as on the site: clear along its top edge, solid at the bottom.
  if (uBank > 0.5) {
    float span = 1.0 - uTop;
    float v = (1.0 - gl_FragCoord.y / uSize.y - uTop) / span;
    if (v > 0.0) {
      vec2 p = vec2(gl_FragCoord.x / (uSize.y * span), v);
      vec2 q = p * vec2(0.42, 0.95) + vec2(t * 0.6, 0.0);
      vec2 warp = vec2(fbm(q + vec2(0.0, t * 0.5)), fbm(q + vec2(5.2, 1.3) - vec2(0.0, t * 0.4)));
      float billow = fbm(q + 1.6 * warp + vec2(-t * 0.3, t * 0.2));
      float wisp = fbm(p * vec2(1.0, 2.1) + vec2(-t * 1.1, t * 0.3) + warp);
      float n = mix(billow, wisp, 0.3 * (1.0 - e)) - 0.5;
      float density = v * 1.2 + n * 1.5 * (1.0 - v);
      alpha = smoothstep(0.08 - e * 0.4, 1.0 + e * 0.5, density);
      alpha *= smoothstep(0.0, 0.22 + e * 0.35, v);
      alpha = max(alpha, smoothstep(0.82, 0.98, v));
    }
  }

  // Puffs: the same billowing noise as the bank, spread over the sky. A
  // broad, slow field decides where clouds may form, and Density opens more
  // of it, so new clouds appear in new places. It stops short of opening the
  // whole sky, where they'd run together into one overcast mass.
  if (uAmount > 0.0) {
    vec2 p = gl_FragCoord.xy / uSize.y * uScale * vec2(0.55, 1.0);
    vec2 q = p + vec2(t * 0.6, 0.0);
    vec2 warp = vec2(fbm(q + vec2(0.0, t * 0.5)), fbm(q + vec2(5.2, 1.3) - vec2(0.0, t * 0.4)));
    float billow = fbm(q + 1.4 * warp + vec2(-t * 0.3, t * 0.2));
    float wisp = fbm(p * vec2(1.0, 2.2) + vec2(-t * 1.1, t * 0.3) + warp);
    float n = mix(billow, wisp, 0.3 * (1.0 - e));
    float field = fbm(p * 0.3 + vec2(t * 0.35 + 3.1, 7.7));
    float gate = mix(0.72, 0.3, uAmount);
    float where = smoothstep(gate, gate + 0.1 + e * 0.2, field);
    float band = 0.16 + e * 0.5;
    float puff = smoothstep(0.55 - band * 0.5, 0.55 + band * 0.5, n) * where * uOpacity;
    // Puffs over the bank add to it, as overlapping clouds would.
    alpha = 1.0 - (1.0 - alpha) * (1.0 - puff);
  }

  alpha = clamp(alpha + dither, 0.0, 1.0);

  if (uHalftone > 0.0) {
    float ink = (1.0 - alpha) * uDensity;
    float s = sin(uAngle);
    float c = cos(uAngle);
    vec2 cell = mat2(c, -s, s, c) * (gl_FragCoord.xy / uPx) / uCell;
    float d = length(fract(cell) - 0.5);
    float edge = 0.75 / (uCell * uPx) + uSoft * 0.25;
    float radius = mix(-edge, 0.7071 + edge, sqrt(ink));
    float paper = smoothstep(radius - edge, radius + edge, d);
    alpha = mix(alpha, paper, uHalftone);
  }
  gl_FragColor = vec4(alpha);
}`;

function skyLayer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(shader));
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, CLOUD_VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, SKY_FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(u("uSize"), canvas.width, canvas.height);
  const [time, px, halftone, cell, angle, soft, ink, bank, top, amount, opacity, scale, feather] = [
    "uTime", "uPx", "uHalftone", "uCell", "uAngle", "uSoft", "uDensity", "uBank", "uTop", "uAmount", "uOpacity", "uScale", "uFeather",
  ].map(u);
  return {
    canvas,
    draw(seconds: number, clouds: Clouds, look: { px: number; riso: RisoSettings | null }) {
      const r = look.riso;
      const horizon = clouds.mode === "horizon";
      gl.uniform1f(time, seconds);
      gl.uniform1f(px, look.px);
      gl.uniform1f(bank, horizon ? 1 : 0);
      gl.uniform1f(top, clouds.top);
      gl.uniform1f(amount, clouds.density[clouds.mode]);
      gl.uniform1f(opacity, clouds.opacity);
      gl.uniform1f(scale, clouds.size);
      gl.uniform1f(feather, clouds.feather);
      gl.uniform1f(halftone, r ? r.halftone : 0);
      if (r) {
        gl.uniform1f(cell, r.cell);
        gl.uniform1f(angle, (r.angle * Math.PI) / 180);
        gl.uniform1f(soft, r.softness);
        gl.uniform1f(ink, r.density);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// ─── Drawing ─────────────────────────────────────────────────────────────────

export type Frame = {
  dots: Dots;
  color: string;
  soft: number; // blur on the dots' edges, frame px
  motion: Motion;
  t: number; // seconds into the reveal
  live: number; // seconds the edges have been wobbling (advances only while playing)
  sky: number; // seconds of cloud drift
  clouds: Clouds;
  riso: RisoSettings | null;
};

export function createStage(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const unit = designUnit(width, height);
  // Riso dots are crisp, so full size; smooth clouds are soft, so half.
  let risoSky: ReturnType<typeof skyLayer> | undefined;
  let smoothSky: ReturnType<typeof skyLayer> | undefined;
  let grain: CanvasPattern | null | undefined;
  // Soft dots are drawn here first, then blurred onto the frame in one go.
  let layer: CanvasRenderingContext2D | null = null;
  const canFilter = typeof (ctx as { filter?: unknown }).filter === "string";

  function sky(f: Frame) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = SKY;
    ctx.fillRect(0, 0, width, height);
    const layer = f.riso ? (risoSky ??= skyLayer(width, height)) : (smoothSky ??= skyLayer(width / 2, height / 2));
    if (layer) {
      layer.draw(f.sky, f.clouds, { px: f.riso ? RISO_PX * unit : 1, riso: f.riso });
      ctx.drawImage(layer.canvas, 0, 0, width, height);
    }
  }

  function dots(f: Frame, ctx: CanvasRenderingContext2D) {
    const { dots: d, motion: m } = f;
    if (!d.count) return;
    const ease = popCurve(m.overshoot);
    // Pop 0: no growth at all, each dot is simply there at full size from its moment on.
    const instant = m.pop <= 0;
    const pop = Math.max(0.001, m.pop);
    const spread = Math.max(0, revealEnd(m) - (instant ? 0 : pop));
    const wobble = m.edgeNoise * 0.16;
    const w = f.live;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    // Wobbly dots are polygons, and one huge path of them rasterizes slowly
    // (150ms for 4k dots), so they're filled a batch at a time (under 10ms).
    let batch = 0;
    for (let i = 0; i < d.count; i++) {
      const p = (f.t - d.start[i] * spread) / pop;
      if (p <= 0) continue;
      const r = instant ? d.r[i] : d.r[i] * ease(p);
      if (r <= 0.05) continue;
      const x = d.x[i];
      const y = d.y[i];
      if (wobble <= 0 || r < 1.2) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
        continue;
      }
      // A few slow, drifting harmonics around the rim: soft lumps, not spikes.
      const a = d.phase[i * 3];
      const b = d.phase[i * 3 + 1];
      const c = d.phase[i * 3 + 2];
      const n = Math.min(36, Math.max(12, Math.round(r * 1.4)));
      for (let k = 0; k <= n; k++) {
        const th = (k / n) * Math.PI * 2;
        const lump =
          0.5 * Math.sin(3 * th + a + w * 2.1) + 0.3 * Math.sin(5 * th + b - w * 3.3) + 0.2 * Math.sin(7 * th + c + w * 4.7);
        const rr = r * (1 + wobble * lump);
        const px = x + Math.cos(th) * rr;
        const py = y + Math.sin(th) * rr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (++batch === 64) {
        ctx.fill();
        ctx.beginPath();
        batch = 0;
      }
    }
    ctx.fill();
  }

  function softDots(f: Frame) {
    if (f.soft < 0.25) return dots(f, ctx);
    if (!layer) {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      layer = c.getContext("2d")!;
    }
    layer.clearRect(0, 0, width, height);
    dots(f, layer);
    // The blur is a CSS-style radius; a canvas shadow's is twice its sigma.
    if (canFilter) {
      ctx.filter = `blur(${f.soft.toFixed(2)}px)`;
      ctx.drawImage(layer.canvas, 0, 0);
      ctx.filter = "none";
    } else {
      // Where the canvas has no filter (older Safari), cast a blurred shadow
      // of the layer from off-canvas instead.
      ctx.save();
      ctx.shadowColor = f.color;
      ctx.shadowBlur = f.soft * 2;
      ctx.shadowOffsetX = width;
      ctx.drawImage(layer.canvas, -width, 0);
      ctx.restore();
    }
  }

  function paper(f: Frame) {
    if (!f.riso || f.riso.grain <= 0) return;
    grain ??= ctx.createPattern(grainTile(), "repeat");
    if (!grain) return;
    grain.setTransform(new DOMMatrix().scale(f.riso.grainSize * RISO_PX * unit));
    ctx.globalAlpha = f.riso.grain;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }

  return {
    draw(f: Frame) {
      sky(f);
      softDots(f);
      // The grain goes over the dots too: they're printed, same as the sky.
      paper(f);
    },
  };
}

export type Stage = ReturnType<typeof createStage>;
