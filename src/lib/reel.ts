import { CLOUD_FRAGMENT, CLOUD_VERTEX } from "../components/kit/SkyShader";
import type { RisoSettings } from "./riso";

// The launch reel: the launched companies circle the center of a blue sky with
// clouds along the bottom, the new company's logo pops in large in the middle
// (the landing page's intro pop), light crosses it (lib/shine.ts), and then it
// shrinks into the ring while the others open a gap for it.
//
// Everything is drawn into one 2D canvas as a pure function of time, so the
// preview and the recorded video are the same frames. Motion values are ported
// from hard-launch: lib/intro.ts (pop and bounce), lib/balloons.ts (the orbit's
// layers, drift and tilt), lib/shine.ts and styles.css (the shine bands).

// Every beat, in seconds from the start.
export const REEL = {
  // 1. The launched companies are already circling, spread across the frame.
  // 2. The new logo bounces in large in the middle, pushing them aside.
  heroPop: 1.2,
  // 3. Light crosses it as it lands. The band starts off the logo and reaches
  // it about 0.4s later: here, as the spring comes out of its last rebound
  // (about 1.3s after the pop), crossing as it eases into rest.
  shine: 2.1,
  shineDuration: 1.7,
  shineTrail: 0.18,
  // 4. The ring opens a gap and the new logo flies out into it, as soon as the
  // light has crossed it.
  gapOpen: 3.2,
  gapDuration: 2.8,
  join: 3.5,
  joinDuration: 2.5,
  // 5. The HL mark fades in out of a blur in the middle, as a cloud, just
  // before the new logo reaches the ring.
  mark: 5.4,
  markDuration: 2.6,
  // 6. Everyone circles together for this long before the end (set per render).
  tail: 4,
};

// The new logo's spring. stiffness is its natural frequency (rad/s, higher is
// snappier), damping how quickly the swings die (0–1, lower rings longer),
// velocity the kick it launches with (sizes per second). These give it a few
// clear swings over about 1.6s: 116%, 94%, 102.5%, 99%, then easing into 100%.
const SPRING = { from: 0.62, stiffness: 10, damping: 0.28, velocity: 2.5, fadeIn: 0.12 };
// How blurred the big logo starts, in design px (0.8rem on the site).
const POP_BLUR = 8;

// The orbit (lib/balloons.ts): a layered halo rather than a single-file loop.
// Several layers from well out of the middle to near the edges, so the logos
// fill the frame instead of tracing one oval.
const LAYERS = [0.62, 0.78, 0.94, 1.08];
const LAYER_DEPTH = [0.94, 0.98, 1.02, 1.06];
const LAYER_PATTERN = [2, 0, 3, 1, 3, 0, 2, 1];
const SCATTER = 0.05;
const SCATTER_ALONG = 0.12;
const DRIFT = 0.035;
const DRIFT_ALONG = 0.06;
const DEPTH_JITTER = 0.03;
// The ring spins faster at first and settles (seconds per lap).
const START_PERIOD = 13;
const SETTLED_PERIOD = 34;
const SPIN_DECAY = 5;
// The oval, as fractions of the frame, and where its center sits.
const RING = { rx: 0.42, ry: 0.38, cy: 0.47 };
// Where the new logo joins the ring: a little right of the top, so it rises into it.
const JOIN_ANGLE = -Math.PI / 2 + 0.35;
// How far the new logo nudges the others, in multiples of its size plus a
// margin: a subtle shift, fading with distance, so the ones out by the edges
// barely move.
const PUSH = 0.35;
const PUSH_REACH = 1.3;
const PUSH_MARGIN = 70; // design px around the new logo
const PUSH_UP = 0.45; // the push is mostly sideways: up and down moves this much of it
const EDGE = 60; // design px logos keep from the top and sides while pushed

// Sizes: 1 design px (the site's 1728-wide Figma frame) per this many frame px.
const designUnit = (w: number, h: number) => Math.min(w, h) / 1000;
const HERO_SIZE = 0.38; // longest side of the big logo, as a share of the frame's shorter side
const BALLOON_RANGE = [60, 120]; // logos already in this range keep their size
const BALLOON_FALLBACK = 90; // longest side, in design px, of a logo rescaled into range
const SHADOW = 1.57; // the balloons' drop shadow, in design px

// The clouds cover the bottom of the frame, from CLOUD_TOP down.
const CLOUD_TOP = 0.62;
const CLOUD_SPEED = 2; // the site's drift
const CLOUD_RESOLUTION = 0.5; // they're soft, so drawn at half size
// The riso look (lib/riso.ts) is set in CSS px. The video is treated as a 2x
// screen of the same layout, so the dots and grain come out the size they'd be
// on a retina display (and stay big enough to survive video compression).
const RISO_PX = 2;
const GRAIN_TILE = 256;

const SKY = "#00aeff";

// ─── Easing ──────────────────────────────────────────────────────────────────

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

// A CSS cubic-bezier as a function of progress (lib/balloons.ts).
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t = clamp(t - (at(x1, x2, t) - x) / d);
    }
    return at(y1, y2, t);
  };
}

// A steady sweep: eases in and out without dwelling at either end.
const SHINE_EASE = cubicBezier(0.45, 0, 0.3, 1);
const LIFT_EASE = cubicBezier(0.45, 0, 0.2, 1);
// The HL mark's fade: a long, slow start and a soft landing.
const MARK_EASE = cubicBezier(0.6, 0, 0.3, 1);

// The new logo's entrance: a damped spring, from SPRING.from of its size. It
// launches fast, overshoots past full size, rebounds to a little under it
// (squeezing in), then rings out to rest. Being a real spring rather than a
// curve forced to land on 1 at a set time, it never snaps into place.
function spring(t: number) {
  if (t <= 0) return 0;
  const { stiffness: w, damping: z, velocity: v0 } = SPRING;
  const wd = w * Math.sqrt(1 - z * z);
  const decay = Math.exp(-z * w * t);
  // Displacement from rest: starts at -1 moving at v0.
  return 1 - decay * (Math.cos(wd * t) + ((z * w - v0) / wd) * Math.sin(wd * t));
}

// Fades in and sharpens over the first moment while the spring carries the scale.
function pop(t: number) {
  if (t <= 0) return { opacity: 0, scale: SPRING.from, blur: 1, e: 0 };
  const e = spring(t);
  return {
    opacity: clamp(t / SPRING.fadeIn),
    scale: lerp(SPRING.from, 1, e),
    blur: 1 - clamp(t / SPRING.fadeIn),
    e,
  };
}

// How far the ring has turned: the settled pace plus an extra spin that dies away.
function spin(t: number) {
  const settled = (2 * Math.PI) / SETTLED_PERIOD;
  const extra = (2 * Math.PI) / START_PERIOD - settled;
  return settled * t + extra * SPIN_DECAY * (1 - Math.exp(-t / SPIN_DECAY));
}

// A steady pseudo-random value in [-1, 1].
function jitter(seed: number, salt: number) {
  const v = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

// ─── Art ─────────────────────────────────────────────────────────────────────

export type Art = { id: string; name: string; img: HTMLImageElement; w: number; h: number };

function viewBoxSize(svg: string): [number, number] | null {
  const box = svg.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
  if (box?.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0) return [box[2], box[3]];
  return null;
}

async function decode(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/** A logo from a URL (an SVG in public/brand/companies, say). */
export async function loadArt(id: string, name: string, url: string): Promise<Art> {
  const text = url.endsWith(".svg") ? await (await fetch(url)).text() : "";
  const img = await decode(url);
  const [w, h] = viewBoxSize(text) ?? [img.naturalWidth, img.naturalHeight];
  return { id, name, img, w, h };
}

/** A logo someone dropped in: SVG, PNG, WebP or JPG. */
export async function loadFile(file: File): Promise<Art> {
  const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
  const text = isSvg ? await file.text() : "";
  const img = await decode(URL.createObjectURL(file));
  const [w, h] = viewBoxSize(text) ?? [img.naturalWidth || 100, img.naturalHeight || 100];
  const name = file.name.replace(/\.[^.]+$/, "");
  return { id: `upload-${name}`, name, img, w, h };
}

// A logo's size in the ring, in design px: kept if it's already in range.
function balloonSize(art: Art): [number, number] {
  const longest = Math.max(art.w, art.h);
  if (longest >= BALLOON_RANGE[0] && longest <= BALLOON_RANGE[1]) return [art.w, art.h];
  const fit = BALLOON_FALLBACK / longest;
  return [art.w * fit, art.h * fit];
}

// Logos are rasterized once, big, so drawing them every frame is cheap and
// they stay sharp. A balloon's drop shadow is baked in, outside `pad`.
type Raster = { canvas: HTMLCanvasElement; w: number; h: number; pad: number };

function rasterize(art: Art, longest: number, shadowPx = 0): Raster {
  const k = longest / Math.max(art.w, art.h);
  const w = Math.round(art.w * k);
  const h = Math.round(art.h * k);
  const pad = Math.ceil(shadowPx * 4);
  const canvas = document.createElement("canvas");
  canvas.width = w + pad * 2;
  canvas.height = h + pad * 2;
  const ctx = canvas.getContext("2d")!;
  if (shadowPx) {
    ctx.shadowColor = "rgb(0 0 0 / 0.25)";
    ctx.shadowBlur = shadowPx;
    ctx.shadowOffsetY = shadowPx;
  }
  ctx.drawImage(art.img, pad, pad, w, h);
  return { canvas, w, h, pad };
}

// Draws a raster centered on (x, y) with its art `w` frame px wide.
function drawRaster(ctx: CanvasRenderingContext2D, r: Raster, x: number, y: number, w: number, rot = 0) {
  const k = w / r.w;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(r.canvas, -(r.w / 2 + r.pad) * k, -(r.h / 2 + r.pad) * k, r.canvas.width * k, r.canvas.height * k);
  ctx.restore();
}

// ─── Clouds ──────────────────────────────────────────────────────────────────

// The cloud shader, drawn either smooth over the bottom band at half size, or
// (riso) over the whole frame at full size, where its halftone screen prints
// the sky as blue dots that shrink to nothing as it turns white.
export type CloudLook = { top: number; px: number; riso: RisoSettings | null };

export function cloudLayer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, CLOUD_VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, CLOUD_FRAGMENT));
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
  const [time, top, px, halftone, cell, angle, soft, density] = [
    "uTime", "uTop", "uPx", "uHalftone", "uCell", "uAngle", "uSoft", "uDensity",
  ].map(u);
  return {
    canvas,
    draw(seconds: number, look: CloudLook) {
      const r = look.riso;
      gl.uniform1f(time, seconds);
      gl.uniform1f(top, look.top);
      gl.uniform1f(px, look.px);
      gl.uniform1f(halftone, r ? r.halftone : 0);
      if (r) {
        gl.uniform1f(cell, r.cell);
        gl.uniform1f(angle, (r.angle * Math.PI) / 180);
        gl.uniform1f(soft, r.softness);
        gl.uniform1f(density, r.density);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// White paper specks, as in lib/riso.ts, as a repeating tile.
export function grainTile() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRAIN_TILE;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(GRAIN_TILE, GRAIN_TILE);
  // Seeded, so every render and every recording gets the same paper.
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < GRAIN_TILE * GRAIN_TILE; i++) {
    const speck = Math.max(0, random() * 2 - 1);
    image.data.set([255, 255, 255, speck * 255], i * 4);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// ─── The HL mark, as a cloud ─────────────────────────────────────────────────

// Ported from the landing page footer's mark (hard-launch Clouds.tsx): the
// mark's blurred shape, gently warped and bobbing, with noise eating into its
// edge so the outline goes billowy while the letters' cores stay readable, and
// faint wisps streaming off it downwind. uAppear (0 to 1) condenses it out of
// the sky: the cores form first, then the edges fill in.
const MARK_SIZE = 0.46; // width, as a share of the frame's shorter side
const MARK_RASTER = 512; // px wide the blurred texture is drawn
const MARK_BLUR = 12; // texture px (a little less than the footer's, so the letters still read at video size)
const MARK_PAD = 64; // texture px of clear room for the blur and wisps
const MARK_TRAIL = 0.22; // how far the wisps trail, as a share of the mark's width
// How blurred the mark starts as it fades in, as a texture mip level (each
// level halves the detail). Done in the shader, so the riso screen still prints
// crisp dots over it while it's soft.
const MARK_FADE_BLUR = 4.5;

const MARK_FRAGMENT = `
precision highp float;
uniform sampler2D uMarkTex;
uniform vec2 uSize;
uniform float uTime;
uniform float uAppear;
uniform float uBlur; // extra blur while it fades in, as a mip bias
uniform vec2 uOffset; // this canvas's corner in the frame's own pixels, so the riso screen lines up
uniform float uPx;
uniform float uHalftone;
uniform float uCell;
uniform float uAngle;
uniform float uSoft;
uniform float uDensity;
uniform float uAspect; // the texture's width over its height

const float MARK_EROSION = 0.65;
const float MARK_WISPS = 0.1;
const float MARK_TRAIL = ${MARK_TRAIL.toFixed(3)};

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

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.0;
    amp *= 0.5;
  }
  return sum / 0.9375;
}

void main() {
  float t = uTime * 0.07;
  // The edge churns a little faster than the sky drifts, so it visibly lives.
  float te = uTime * 0.16;
  vec2 f = gl_FragCoord.xy / uSize;
  // The canvas spans the texture box plus the wisps' trail to the left.
  vec2 uv = vec2(mix(-0.02 - MARK_TRAIL, 1.02, f.x), mix(1.04, -0.04, f.y));
  vec2 m = uv * vec2(uAspect, 1.0);
  vec2 wq = m * 2.6 + vec2(te * 0.5, -te * 0.3);
  vec2 warp = vec2(noise(wq), noise(wq + vec2(5.2, 1.3))) - 0.5;
  vec2 bob = vec2(0.004 * sin(t * 0.9), 0.012 * sin(t * 1.3 + 0.8));
  vec2 at = uv + warp * vec2(0.045 / uAspect, 0.02) + bob;
  float tex = texture2D(uMarkTex, at, uBlur).a;

  float edge = fbm(m * 5.0 + vec2(-te * 1.1, te * 0.5)) - 0.5;
  float rim = 1.0 - smoothstep(0.55, 0.95, tex);
  float reach = smoothstep(0.0, 0.2, tex);
  float body = tex + edge * MARK_EROSION * (0.25 + rim) * reach;

  float wisp = 0.0;
  for (int i = 1; i <= 6; i++) {
    float k = float(i) / 6.0;
    vec2 off = vec2(k * MARK_TRAIL, 0.01 * k * sin(t * 0.7 + k * 3.0));
    float a = texture2D(uMarkTex, at + off, uBlur).a;
    float n = fbm(vec2(m.x * 0.5 + t * 0.8, m.y * 1.5 + k * 4.0));
    wisp = max(wisp, a * smoothstep(0.3 + 0.2 * k, 0.75, n) * (1.0 - k * 0.6));
  }
  body = max(body, wisp * MARK_WISPS);

  float fence = smoothstep(-0.02 - MARK_TRAIL, 0.06 - MARK_TRAIL, uv.x)
    * (1.0 - smoothstep(0.94, 1.02, uv.x))
    * smoothstep(-0.04, 0.04, uv.y)
    * (1.0 - smoothstep(0.96, 1.04, uv.y));
  // Condensing: everything but the densest cores starts below the threshold,
  // so puffs form inside the letters and spread out to the billowy edge.
  float form = body - (1.0 - uAppear) * 0.4;
  // A wide, soft edge, softer still while it's fading in.
  float soft = (1.0 - uAppear) * 0.15;
  float shape = smoothstep(0.02 - soft, 0.95 + soft, form) * 0.93 * fence * uAppear; // opacity follows the eased progress all the way
  // A little grain hides banding in the soft fades.
  shape = clamp(shape + (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0 * step(0.002, shape), 0.0, 1.0);
  vec4 color = vec4(shape);

  if (uHalftone > 0.0) {
    // The same screen as the sky's, on the frame's own grid, so the dots line up.
    float ink = (1.0 - shape) * uDensity;
    float s = sin(uAngle);
    float c = cos(uAngle);
    vec2 cell = mat2(c, -s, s, c) * ((gl_FragCoord.xy + uOffset) / uPx) / uCell;
    float d = length(fract(cell) - 0.5);
    float e = 0.75 / (uCell * uPx) + uSoft * 0.25;
    float radius = mix(-e, 0.7071 + e, sqrt(ink));
    float paper = smoothstep(radius - e, radius + e, d);
    color = mix(color, vec4(paper), uHalftone * fence);
  }
  gl_FragColor = color; // premultiplied white
}`;

function markLayer(mark: HTMLImageElement, markWidth: number) {
  const ratio = (mark.naturalHeight || 209) / (mark.naturalWidth || 440);
  // The blurred texture, with clear room around it.
  const texW = MARK_RASTER;
  const texH = Math.round(MARK_RASTER * ratio);
  const tex = document.createElement("canvas");
  tex.width = texW + MARK_PAD * 2;
  tex.height = texH + MARK_PAD * 2;
  const tctx = tex.getContext("2d")!;
  tctx.filter = `blur(${MARK_BLUR}px)`;
  tctx.drawImage(mark, MARK_PAD, MARK_PAD, texW, texH);

  // On screen: the texture box (the mark plus its padding), and the canvas
  // covering it with the trail to the left.
  const boxW = markWidth * (tex.width / texW);
  const boxH = boxW * (tex.height / tex.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(boxW * (1.04 + MARK_TRAIL));
  canvas.height = Math.ceil(boxH * 1.08);
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, CLOUD_VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, MARK_FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  // Stretched to a power-of-two size so WebGL 1 can mipmap it: the mip levels
  // are the fade-in's blur.
  const pot = document.createElement("canvas");
  pot.width = 1024;
  pot.height = 512;
  pot.getContext("2d")!.drawImage(tex, 0, 0, pot.width, pot.height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pot);
  gl.generateMipmap(gl.TEXTURE_2D);
  const u = (name: string) => gl.getUniformLocation(program, name);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform1i(u("uMarkTex"), 0);
  gl.uniform2f(u("uSize"), canvas.width, canvas.height);
  gl.uniform1f(u("uAspect"), boxW / boxH);
  const [time, appear, blurBias, offset, px, halftone, cell, angle, soft, density] = [
    "uTime", "uAppear", "uBlur", "uOffset", "uPx", "uHalftone", "uCell", "uAngle", "uSoft", "uDensity",
  ].map(u);
  return {
    canvas,
    // Where the canvas's corner goes for the mark (not its padding) to be centered on (cx, cy).
    left: (cx: number) => Math.round(cx - boxW / 2 - boxW * (0.02 + MARK_TRAIL)),
    top: (cy: number) => Math.round(cy - boxH / 2 - boxH * 0.04),
    draw(seconds: number, amount: number, frameHeight: number, left: number, top: number, look: { px: number; riso: RisoSettings | null }) {
      const r = look.riso;
      gl.uniform1f(time, seconds);
      gl.uniform1f(appear, amount);
      gl.uniform1f(blurBias, (1 - amount) * MARK_FADE_BLUR);
      // gl_FragCoord counts up from the bottom; the frame's riso canvas does too.
      gl.uniform2f(offset, left, frameHeight - top - canvas.height);
      gl.uniform1f(px, look.px);
      gl.uniform1f(halftone, r ? r.halftone : 0);
      if (r) {
        gl.uniform1f(cell, r.cell);
        gl.uniform1f(angle, (r.angle * Math.PI) / 180);
        gl.uniform1f(soft, r.softness);
        gl.uniform1f(density, r.density);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// ─── The reel ────────────────────────────────────────────────────────────────

const heroBigWidthOf = (art: Art, longest: number) => (longest * art.w) / Math.max(art.w, art.h);

export type ReelOptions = {
  width: number;
  height: number;
  ring: Art[];
  hero: Art;
  tail?: number;
  riso?: RisoSettings | null;
  /** The HL mark, drawn into the sky as a cloud at the end. */
  mark?: HTMLImageElement | null;
};

type Slot = { raster: Raster; size: [number, number]; seed: number; layer: number; along: number; depth: number };

export function createReel(canvas: HTMLCanvasElement, { width, height, ring, hero, tail = REEL.tail, riso: risoAtStart = null, mark = null }: ReelOptions) {
  // The riso look can change while it plays (see setRiso below).
  let riso = risoAtStart?.enabled ? risoAtStart : null;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const unit = designUnit(width, height);
  const duration = REEL.join + REEL.joinDuration + tail;

  // Ring order: the list as given. Layers cycle so no two neighbours share one.
  const n = ring.length;
  const slots: Slot[] = ring.map((art, i) => {
    const size = balloonSize(art);
    const layer = LAYER_PATTERN[i % LAYER_PATTERN.length];
    return {
      raster: rasterize(art, Math.max(...size) * unit * 2.5, SHADOW * unit * 2.5),
      size,
      seed: (i + 1) * 1.73,
      layer,
      along: jitter((i + 1) * 1.73, 3) * SCATTER_ALONG,
      depth: LAYER_DEPTH[layer] + jitter((i + 1) * 1.73, 5) * DEPTH_JITTER,
    };
  });
  // The new logo slots in between the last and the first, on a layer neither uses.
  const heroLayer = [2, 1, 3, 0].find((l) => l !== slots[n - 1]?.layer && l !== slots[0]?.layer) ?? 1;
  const heroSize = balloonSize(hero);
  const heroSlot: Slot = {
    raster: rasterize(hero, Math.max(...heroSize) * unit * 2.5, SHADOW * unit * 2.5),
    size: heroSize,
    seed: 0.61,
    layer: heroLayer,
    along: 0,
    depth: LAYER_DEPTH[heroLayer],
  };
  const heroHeight = (heroBigWidthOf(hero, Math.min(width, height) * HERO_SIZE) * hero.h) / hero.w;
  const heroLongest = Math.min(width, height) * HERO_SIZE;
  const heroBig = rasterize(hero, Math.min(2048, heroLongest * 2));
  const heroBigWidth = heroBigWidthOf(hero, heroLongest);
  const heroSmallWidth = heroSize[0] * unit * heroSlot.depth;

  // The shine is drawn in the big raster's own pixels, then masked to the logo.
  const shine = document.createElement("canvas");
  // Soft light, so half size is plenty and keeps the frame cheap.
  shine.width = Math.ceil(heroBig.w / 2);
  shine.height = Math.ceil(heroBig.h / 2);
  const shineCtx = shine.getContext("2d")!;

  // Made when first needed: the smooth band, and the full-frame riso sky.
  let smoothClouds: ReturnType<typeof cloudLayer> | undefined;
  let risoClouds: ReturnType<typeof cloudLayer> | undefined;
  let grain: CanvasPattern | null | undefined;
  let markCloud: ReturnType<typeof markLayer> | undefined;
  const cx = width / 2;
  const cy = height * RING.cy;
  const rx = width * RING.rx;
  const ry = height * RING.ry;
  const joinEnd = REEL.join + REEL.joinDuration;
  // Turned so the gap, and the new logo, end up at JOIN_ANGLE.
  const phase0 = JOIN_ANGLE - spin(joinEnd);
  const canFilter = "filter" in ctx;

  // Where a ring slot is round the oval, as a fraction of a lap: evenly spaced
  // with a gap at 0, which widens to make room for the new logo.
  const fraction = (i: number, t: number) => {
    const open = smooth(clamp((t - REEL.gapOpen) / REEL.gapDuration));
    return lerp((i + 0.5) / n, (i + 1) / (n + 1), open);
  };

  const orbitPoint = (s: Slot, frac: number, t: number): [number, number] => {
    const angle = phase0 + frac * 2 * Math.PI + spin(t) + s.along + Math.sin(t * 0.27 + s.seed * 2) * DRIFT_ALONG;
    const f = LAYERS[s.layer] + jitter(s.seed, 1) * SCATTER + Math.sin(t * 0.35 + s.seed * 3) * DRIFT;
    return [cx + Math.cos(angle) * rx * f, cy + Math.sin(angle) * ry * f];
  };

  // Leans into its motion and sways a little (lib/balloons.ts tilt).
  const tilt = (s: Slot, frac: (t: number) => number, t: number) => {
    const dt = 1 / 60;
    const [x0] = orbitPoint(s, frac(t - dt), t - dt);
    const [x1] = orbitPoint(s, frac(t + dt), t + dt);
    const vx = (x1 - x0) / (2 * dt) / unit;
    return clamp(vx * 0.03, -20, 20) + Math.sin(t * 0.8 + s.seed) * 2.5;
  };

  const drawBalloon = (s: Slot, x: number, y: number, rot: number, scale: number, alpha: number) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    drawRaster(ctx, s.raster, x, y, s.size[0] * unit * s.depth * scale, rot);
  };

  const heroFraction = () => 0;

  // Pushes a point out from the middle. Measured in the new logo's own size
  // (plus a margin), a point at distance d moves out by push, fading with distance.
  const pushX = heroBigWidth / 2 + PUSH_MARGIN * unit;
  const pushY = heroHeight / 2 + PUSH_MARGIN * unit;
  const shove = (x: number, y: number, push: number): [number, number] => {
    // Always applied (even with no push) so the edge easing never snaps on or off.
    const dx = (x - cx) / pushX;
    const dy = (y - cy) / pushY;
    const d = Math.hypot(dx, dy) || 1e-6;
    const k = (d + push * Math.exp(-(d * d) / (2 * PUSH_REACH * PUSH_REACH))) / d;
    const ky = 1 + (k - 1) * PUSH_UP;
    // Eased up against the edges rather than pushed off them.
    const edge = EDGE * unit;
    const soft = 30 * unit;
    const keep = (v: number, lo: number) => lo + soft * Math.log1p(Math.exp((v - lo) / soft));
    const px = cx + dx * k * pushX;
    const sx = Math.sign(px - cx);
    return [cx + sx * (cx - keep(cx - sx * (px - cx), edge)), keep(cy + dy * ky * pushY, edge)];
  };

  function drawShine(t: number) {
    const bands = [0, 1]
      .map((i) => (t - REEL.shine - i * REEL.shineTrail) / REEL.shineDuration)
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => p > 0 && p < 1);
    if (!bands.length) return null;
    const { width: w, height: h } = shine;
    shineCtx.globalCompositeOperation = "source-over";
    shineCtx.clearRect(0, 0, w, h);
    // CSS's 115deg gradient line, sized to the box, slid across it.
    const a = (115 * Math.PI) / 180;
    const dx = Math.sin(a);
    const dy = -Math.cos(a);
    const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
    // From fully off the logo to fully off the other side: the wide band's
    // light spans 28–72% of the gradient, so its far edge is 0.22 lines from
    // its middle. (CSS's -100% to 100% leaves it on the corner of a tall logo.)
    const travel = (half + 0.22 * 2 * half) / dx;
    for (const { p, i } of bands) {
      const shift = lerp(-travel, travel, SHINE_EASE(p));
      const mx = w / 2 + shift;
      const my = h / 2;
      const g = shineCtx.createLinearGradient(mx - dx * half, my - dy * half, mx + dx * half, my + dy * half);
      const stops: [number, string][] =
        i === 0
          ? [
              [0.28, "rgb(255 255 255 / 0)"],
              [0.37, "rgb(255 150 210 / 0.4)"],
              [0.44, "rgb(176 150 255 / 0.5)"],
              [0.5, "rgb(255 255 255 / 0.8)"],
              [0.56, "rgb(120 255 214 / 0.5)"],
              [0.63, "rgb(255 232 130 / 0.4)"],
              [0.72, "rgb(255 255 255 / 0)"],
            ]
          : [
              [0.445, "rgb(255 255 255 / 0)"],
              [0.475, "rgb(176 150 255 / 0.4)"],
              [0.5, "rgb(255 255 255 / 0.7)"],
              [0.525, "rgb(120 255 214 / 0.4)"],
              [0.555, "rgb(255 255 255 / 0)"],
            ];
      for (const [o, c] of stops) g.addColorStop(o, c);
      shineCtx.fillStyle = g;
      shineCtx.fillRect(0, 0, w, h);
    }
    // Only where the logo is.
    shineCtx.globalCompositeOperation = "destination-in";
    shineCtx.drawImage(heroBig.canvas, 0, 0, w, h);
    return shine;
  }

  function draw(t: number) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.fillStyle = SKY;
    ctx.fillRect(0, 0, width, height);

    // Balloons, behind the clouds, blended into the blue like the site's.
    ctx.globalCompositeOperation = "hard-light";
    const heroPop = pop(t - REEL.heroPop);
    const joining = LIFT_EASE(clamp((t - REEL.join) / REEL.joinDuration));
    // Follows the spring, so the push springs with it, and lets go as it leaves.
    const push = PUSH * heroPop.e * (1 - joining);
    slots.forEach((s, i) => {
      const frac = (time: number) => fraction(i, time);
      const [x, y] = shove(...orbitPoint(s, frac(t), t), push);
      drawBalloon(s, x, y, tilt(s, frac, t), 1, 1);
    });
    if (t >= joinEnd) {
      const [x, y] = shove(...orbitPoint(heroSlot, 0, t), 0);
      drawBalloon(heroSlot, x, y, tilt(heroSlot, heroFraction, t), 1, 1);
    }

    // Clouds along the bottom.
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    const seconds = 40 + t * CLOUD_SPEED;
    if (riso) risoClouds ??= cloudLayer(width, height);
    else smoothClouds ??= cloudLayer(width * CLOUD_RESOLUTION, height * (1 - CLOUD_TOP) * CLOUD_RESOLUTION);
    if (riso && risoClouds) {
      risoClouds.draw(seconds, { top: CLOUD_TOP, px: RISO_PX * unit, riso });
      ctx.drawImage(risoClouds.canvas, 0, 0, width, height);
    } else if (!riso && smoothClouds) {
      smoothClouds.draw(seconds, { top: 0, px: 1, riso: null });
      ctx.drawImage(smoothClouds.canvas, 0, height * CLOUD_TOP, width, height * (1 - CLOUD_TOP));
    } else {
      const g = ctx.createLinearGradient(0, height * CLOUD_TOP, 0, height);
      g.addColorStop(0, "rgb(255 255 255 / 0)");
      g.addColorStop(1, "#fff");
      ctx.fillStyle = g;
      ctx.fillRect(0, height * CLOUD_TOP, width, height * (1 - CLOUD_TOP));
    }

    // The HL mark condenses in the middle once the new logo has joined the ring.
    // Eased in: it gathers slowly out of nothing, then comes on and settles
    // softly. It sharpens out of a blur (in the shader) as it fades in.
    const appear = MARK_EASE(clamp((t - REEL.mark) / REEL.markDuration));
    if (mark && appear > 0) {
      markCloud ??= markLayer(mark, Math.min(width, height) * MARK_SIZE);
      if (markCloud) {
        const left = markCloud.left(cx);
        const top = markCloud.top(cy);
        markCloud.draw(seconds, appear, height, left, top, { px: RISO_PX * unit, riso });
        ctx.drawImage(markCloud.canvas, left, top);
      }
    }

    // Riso paper grain over the sky, logos and clouds, under the new logo.
    if (riso && riso.grain > 0) {
      grain ??= ctx.createPattern(grainTile(), "repeat");
      if (grain) {
        grain.setTransform(new DOMMatrix().scale(riso.grainSize * RISO_PX * unit));
        ctx.globalAlpha = riso.grain;
        ctx.fillStyle = grain;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }
    }

    // The new logo, over everything until it has joined the ring.
    if (t < joinEnd && t > REEL.heroPop) {
      const { opacity, scale, blur } = heroPop;
      const j = joining;
      const [tx, ty] = shove(...orbitPoint(heroSlot, 0, t), 0);
      const x = lerp(cx, tx, j);
      const y = lerp(cy, ty, j);
      const w = lerp(heroBigWidth, heroSmallWidth, j) * scale;
      const rot = tilt(heroSlot, heroFraction, t) * j;
      // It takes on the ring's look (blend and shadow) over the last stretch.
      const look = smooth(clamp((j - 0.55) / 0.45));

      ctx.globalAlpha = opacity * (1 - look);
      if (canFilter && blur > 0) ctx.filter = `blur(${(blur * POP_BLUR * unit).toFixed(2)}px)`;
      drawRaster(ctx, heroBig, x, y, w, rot);
      ctx.filter = "none";

      const light = drawShine(t);
      if (light) {
        ctx.globalCompositeOperation = "soft-light";
        drawRaster(ctx, { canvas: light, w: light.width, h: light.height, pad: 0 }, x, y, w, rot);
        ctx.globalCompositeOperation = "source-over";
      }
      if (look > 0) {
        ctx.globalCompositeOperation = "hard-light";
        ctx.globalAlpha = look;
        drawRaster(ctx, heroSlot.raster, x, y, w, rot);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  return {
    duration,
    draw,
    /** Turns the riso look on, off, or retunes it, without rebuilding. */
    setRiso(next: RisoSettings | null) {
      riso = next?.enabled ? next : null;
    },
  };
}

export type Reel = ReturnType<typeof createReel>;

// ─── Recording ───────────────────────────────────────────────────────────────

const TYPES = [
  ["video/mp4;codecs=avc1.640028", "mp4"],
  ["video/mp4;codecs=avc1", "mp4"],
  ["video/mp4", "mp4"],
  ["video/webm;codecs=vp9", "webm"],
  ["video/webm", "webm"],
] as const;

/** The best format this browser can record, or null if it can't. */
export function videoFormat() {
  if (typeof MediaRecorder === "undefined") return null;
  const found = TYPES.find(([type]) => MediaRecorder.isTypeSupported(type));
  return found ? { type: found[0], ext: found[1] } : null;
}
