import { useEffect, useRef } from "react";
import { getRiso, subscribeRiso } from "../../lib/riso";
import "./SkyShader.css";

// The Hard Launch sky: soft white clouds drifting over blue, drawn in WebGL.
// Ported from hard-launch/src/components/Clouds.tsx. With the riso look on,
// the haze is printed as a halftone screen of blue dots (see lib/riso.ts).

// The clouds are soft, so they're drawn at half size and stretched by the browser.
const RESOLUTION = 0.5;
// Halftone dots are crisp, so with the riso look on the canvas is drawn at the
// screen's own pixel density, up to this.
const RISO_RESOLUTION = 2;

export const CLOUD_VERTEX = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

// White haze over a transparent canvas. The clouds fill the canvas from uTop
// (a fraction of its height) down: clear along their top edge, solid white
// along the bottom. With the riso look on, the haze is a halftone screen.
export const CLOUD_FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform float uTop;
uniform float uPx;
uniform float uHalftone;
uniform float uCell;
uniform float uAngle;
uniform float uSoft;
uniform float uDensity;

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
  float span = 1.0 - uTop;
  float v = (1.0 - gl_FragCoord.y / uSize.y - uTop) / span;
  float alpha = 0.0;
  if (v > 0.0) {
    vec2 p = vec2(gl_FragCoord.x / (uSize.y * span), v);
    float t = uTime * 0.07;
    vec2 q = p * vec2(0.42, 0.95) + vec2(t * 0.6, 0.0);
    vec2 warp = vec2(fbm(q + vec2(0.0, t * 0.5)), fbm(q + vec2(5.2, 1.3) - vec2(0.0, t * 0.4)));
    float billow = fbm(q + 1.6 * warp + vec2(-t * 0.3, t * 0.2));
    float wisp = fbm(p * vec2(1.0, 2.1) + vec2(-t * 1.1, t * 0.3) + warp);
    float n = mix(billow, wisp, 0.3) - 0.5;
    float density = v * 1.2 + n * 1.5 * (1.0 - v);
    alpha = smoothstep(0.08, 1.0, density);
    alpha += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
    alpha *= smoothstep(0.0, 0.22, v);
    alpha = clamp(max(alpha, smoothstep(0.82, 0.98, v)), 0.0, 1.0);
  }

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

export function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.warn(gl.getShaderInfoLog(shader));
  return null;
}

type Look = { riso: boolean; halftone: number };

function setup(canvas: HTMLCanvasElement, look: () => Look) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, CLOUD_VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, CLOUD_FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const [size, time, top, px, halftone, cell, angle, soft, density] = [
    "uSize", "uTime", "uTop", "uPx", "uHalftone", "uCell", "uAngle", "uSoft", "uDensity",
  ].map(u);

  return (seconds: number, cloudTop: number) => {
    const riso = getRiso();
    const { riso: on, halftone: amount } = look();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(time, seconds);
    gl.uniform1f(top, cloudTop);
    gl.uniform1f(px, canvas.width / Math.max(1, canvas.clientWidth));
    gl.uniform1f(halftone, on ? amount : 0);
    gl.uniform1f(cell, riso.cell);
    gl.uniform1f(angle, (riso.angle * Math.PI) / 180);
    gl.uniform1f(soft, riso.softness);
    gl.uniform1f(density, riso.density);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export type SkyShaderProps = {
  /** Where the clouds start, as a fraction of the height (0 = top). */
  top?: number;
  /** Drift speed. 1 is gentle, 2 is the site's. */
  speed?: number;
  /** Force the riso halftone on or off. Defaults to the global riso setting. */
  riso?: boolean;
  /** Flip so the clouds are solid at the top (the site's footer). */
  flip?: boolean;
  /** Show the paper-grain overlay. Defaults to on when riso is on. */
  grain?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function SkyShader({ top = 0, speed = 2, riso, flip = false, grain, className, children }: SkyShaderProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const look = useRef<Look>({ riso: true, halftone: 0 });
  const props = useRef({ top, speed, riso });
  props.current = { top, speed, riso };

  useEffect(() => {
    const layer = layerRef.current;
    const canvas = canvasRef.current;
    if (!layer || !canvas) return;

    const readLook = () => {
      const g = getRiso();
      const on = props.current.riso ?? g.enabled;
      look.current = { riso: on, halftone: g.halftone };
      layer.dataset.riso = on ? "on" : "off";
      return look.current;
    };
    readLook();

    let draw = setup(canvas, () => look.current);
    if (!draw) return;
    layer.dataset.shader = "";

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seconds = 40; // start partway in, so the first frame is already well mixed
    let last = 0;
    let raf = 0;
    let visible = false;

    const frame = (now: number) => {
      if (last) seconds += Math.min((now - last) / 1000, 0.1) * props.current.speed;
      last = now;
      draw?.(seconds, props.current.top);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || reduced || !visible || !draw) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const resolution = readLook().riso ? Math.min(devicePixelRatio, RISO_RESOLUTION) : RESOLUTION;
      const width = Math.max(1, Math.round(canvas.clientWidth * resolution));
      const height = Math.max(1, Math.round(canvas.clientHeight * resolution));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      draw?.(seconds, props.current.top);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const unsubscribe = subscribeRiso(resize);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    visibility.observe(layer);

    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      draw = null;
      delete layer.dataset.shader;
    };
    const onRestored = () => {
      draw = setup(canvas, () => look.current);
      if (!draw) return;
      layer.dataset.shader = "";
      resize();
      start();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      stop();
      unsubscribe();
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, [riso]);

  return (
    <div
      ref={layerRef}
      className={`sky${flip ? " sky-flip" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--sky-top": `${top * 100}%` } as React.CSSProperties}
    >
      <canvas className="sky-canvas" ref={canvasRef} aria-hidden="true" />
      {(grain ?? true) && <div className="riso-grain" aria-hidden="true" />}
      {children && <div className="sky-content">{children}</div>}
    </div>
  );
}
