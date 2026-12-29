import { useEffect, useRef } from "react";
import { getRiso, subscribeRiso } from "../../lib/riso";
import { CLOUD_VERTEX, compile } from "./SkyShader";
import "./ColorWaves.css";

// The strip of color across the top of the blog and about pages: light blue,
// yellow and pink, each melting into the next, printed on the clouds' halftone
// screen. Give its box a height; it fills it. From hard-launch/src/components/Waves.tsx.

// Each band's color, and where its top edge rests, in tens of px from the top.
const COLORS: { color: [number, number, number]; rest: number }[] = [
  { color: [0x86, 0xe0, 0xff], rest: 2.4 }, // #86E0FF
  { color: [0xff, 0xf2, 0x8a], rest: 7 }, // #FFF28A
  { color: [0xff, 0xa8, 0xea], rest: 13 }, // #FFA8EA
];
const SOFT = 4.8; // half the depth of a band's soft edge
const SWELL = 2.4; // how far the edges rise and dip along their length
const SPEED = 0.06;

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;   // canvas px
uniform float uRem;   // canvas px per rem
uniform float uPx;    // canvas px per CSS px
uniform float uTime;
uniform vec3 uColor[${COLORS.length}];
uniform vec3 uWave[${COLORS.length}]; // top edge and softness, in rem, and opacity
uniform float uHalftone;
uniform float uCell;
uniform float uAngle;
uniform float uDotSoft;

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

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / uRem;

  // The clouds' halftone screen (Clouds.tsx).
  float s = sin(uAngle);
  float c = cos(uAngle);
  vec2 cell = mat2(c, -s, s, c) * (gl_FragCoord.xy / uPx) / uCell;
  float dist = length(fract(cell) - 0.5);
  float edge = 0.75 / (uCell * uPx) + uDotSoft * 0.25;

  vec4 color = vec4(0.0); // premultiplied
  for (int i = 0; i < ${COLORS.length}; i++) {
    float k = float(i);
    float crest = uWave[i].x;
    float soft = uWave[i].y;
    float swell = ${SWELL.toFixed(2)};
    if (p.y < crest - soft - swell) continue;
    // They roll together, each a little behind the one above, so they keep their
    // order and none swallows the next.
    float roll = noise(vec2(p.x * 0.016 + uTime * 0.9 + k * 0.12, uTime * 0.7)) - 0.5;
    float ripple = noise(vec2(p.x * 0.04 - uTime * 1.3 + k * 0.25, p.y * 0.03 + uTime)) - 0.5;
    float d = p.y - crest - swell * (1.35 * roll + 0.3 * ripple);
    float cover = smoothstep(-soft, soft, d) * uWave[i].z;
    if (cover <= 0.0) continue;

    // Light bending through it: a pale gleam just under the crest, and slanted
    // folds that thin the color and let some white through.
    float under = d / soft;
    float gleam = 0.08 * exp(-(under - 0.7) * (under - 0.7) * 3.0);
    float fold = noise(vec2(p.x * 0.05 + p.y * 0.035 + uTime * 1.1 + k * 4.0, p.y * 0.05 - p.x * 0.02 + k * 2.0));
    vec3 tint = mix(uColor[i], vec3(1.0), clamp(gleam * smoothstep(0.25, 0.75, fold) + 0.06 * smoothstep(0.3, 1.0, fold), 0.0, 1.0));

    // Where it's thin, what's behind it prints as dots that shrink away.
    float radius = mix(-edge, 0.7071 + edge, sqrt(1.0 - cover));
    float paper = smoothstep(radius - edge, radius + edge, dist);
    cover = mix(cover, paper, uHalftone);
    color = vec4(tint * cover, cover) + color * (1.0 - cover);
  }
  // A little grain hides banding in the long, soft fades.
  color.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0 * step(0.002, color.a);
  gl_FragColor = clamp(color, 0.0, 1.0);
}`;

function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, CLOUD_VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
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

  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform3fv(at("uColor"), COLORS.flatMap(({ color }) => color.map((channel) => channel / 255)));
  gl.uniform3fv(at("uWave"), COLORS.flatMap(({ rest }) => [rest, SOFT, 1]));

  return (seconds: number) => {
    const riso = getRiso();
    const density = canvas.width / Math.max(1, canvas.clientWidth);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at("uSize"), canvas.width, canvas.height);
    gl.uniform1f(at("uRem"), 10 * density);
    gl.uniform1f(at("uPx"), density);
    gl.uniform1f(at("uTime"), seconds * SPEED);
    gl.uniform1f(at("uHalftone"), riso.enabled ? riso.halftone : 0);
    gl.uniform1f(at("uCell"), riso.cell);
    gl.uniform1f(at("uAngle"), (riso.angle * Math.PI) / 180);
    gl.uniform1f(at("uDotSoft"), riso.softness);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function ColorWaves({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const draw = canvas && setup(canvas);
    if (!canvas || !draw) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seconds = 40;
    let last = 0;
    let frame = 0;

    const step = (now: number) => {
      if (last) seconds += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw(seconds);
      frame = requestAnimationFrame(step);
    };
    const resize = () => {
      const density = Math.min(devicePixelRatio, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * density));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * density));
      draw(seconds);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    // Runs only while it's on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting && !reduced) frame = requestAnimationFrame(step);
    });
    seen.observe(canvas);
    const unsubscribe = subscribeRiso(resize);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      unsubscribe();
    };
  }, []);

  return (
    <div className={`color-waves${className ? ` ${className}` : ""}`}>
      <canvas ref={ref} aria-hidden="true" />
    </div>
  );
}
