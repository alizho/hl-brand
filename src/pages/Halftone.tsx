import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type PointerEvent } from "react";
import { Button } from "../components/kit/Button";
import {
  createStage,
  designUnit,
  HALFTONE_DEFAULTS,
  MOTION_DEFAULTS,
  revealEnd,
  sampleDots,
  CLOUDS_DEFAULTS,
  SITE_PUFFS,
  type Clouds,
  type Fit,
  type HalftoneSettings,
  type Motion,
  type Source,
  type Stage,
} from "../lib/halftone";
import { loadArt, loadFile, videoFormat, type Art } from "../lib/reel";
import { RISO_DEFAULTS, RISO_SLIDERS, type RisoSettings } from "../lib/riso";
import "./LaunchReel.css";
import "./Halftone.css";

// The halftone tool: any graphic, printed over the riso sky as a screen of
// round dots that pop in at random. Same stage-and-panel layout as Launch Reel.

const SIZES = [
  { id: "16:9", label: "16:9", width: 1920, height: 1080 },
  { id: "3:2", label: "3:2", width: 1620, height: 1080 },
  { id: "4:3", label: "4:3", width: 1440, height: 1080 },
  { id: "1:1", label: "1:1", width: 1080, height: 1080 },
  { id: "4:5", label: "4:5", width: 1080, height: 1350 },
  { id: "2:3", label: "2:3", width: 1080, height: 1620 },
  { id: "9:16", label: "9:16", width: 1080, height: 1920 },
  { id: "custom", label: "Custom", width: 0, height: 0 },
] as const;

// Custom sizes stay within what records smoothly and fits a video encoder.
const SIDE = { min: 256, max: 3840 };
// Encoders want even sides.
const side = (v: number) => Math.round(Math.min(SIDE.max, Math.max(SIDE.min, v || SIDE.min)) / 2) * 2;

const FITS: { id: Fit; label: string }[] = [
  { id: "contain", label: "Contain" },
  { id: "cover", label: "Cover" },
  { id: "stretch", label: "Stretch" },
];

const SOURCES: { id: Source; label: string; hint: string }[] = [
  { id: "shape", label: "Shape", hint: "Dots wherever the graphic is drawn" },
  { id: "light", label: "Light", hint: "Bigger dots on its light parts" },
  { id: "dark", label: "Dark", hint: "Bigger dots on its dark parts (photos, logos on white)" },
];

const SPEEDS = [0.5, 1, 1.5, 2];
// Frame rates for a stepped, stop-motion pop. 0 is smooth (every screen frame).
const FRAME_RATES = [
  { fps: 0, label: "Smooth" },
  { fps: 24, label: "24" },
  { fps: 12, label: "12" },
  { fps: 8, label: "8" },
];

const SWATCHES = [
  { name: "White", hex: "#ffffff" },
  { name: "Paper", hex: "#fafff6" },
  { name: "Pink", hex: "#ff98ec" },
  { name: "Lime", hex: "#e6ff83" },
  { name: "Navy", hex: "#044461" },
];

const HOLD = 1.5; // seconds held on the finished image before it loops or stops
const CLOUD_SPEED = 2; // the site's drift
const UNICORN = "/halftone/unicorn.svg";

type Status = { kind: "loading" } | { kind: "ready" } | { kind: "recording"; at: number } | { kind: "error"; message: string };

// ─── Saved settings ──────────────────────────────────────────────────────────

// Everything but the graphic itself: what Copy puts on the clipboard, Paste
// reads back, and "Save as default" keeps in this browser.
type SizeId = (typeof SIZES)[number]["id"];
type Settings = {
  size: SizeId;
  custom: { width: number; height: number };
  halftone: HalftoneSettings;
  motion: Motion;
  speed: number;
  loop: boolean;
  clouds: Clouds;
  riso: RisoSettings;
};

const FACTORY: Settings = {
  size: "16:9",
  custom: { width: 2560, height: 1080 },
  halftone: HALFTONE_DEFAULTS,
  motion: MOTION_DEFAULTS,
  speed: 1,
  loop: true,
  clouds: CLOUDS_DEFAULTS,
  // A finer, softer screen and coarser grain than the site's own print.
  riso: { ...RISO_DEFAULTS, cell: 2.5, softness: 0.48, grainSize: 2.4 },
};

const STORE_KEY = "hl-halftone-default";
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

// Lays what was read over the factory settings, keeping only keys it knows and
// values of the right type, so an old or hand-edited copy can't break the tool.
function merge<T>(base: T, read: unknown): T {
  if (!isObject(base) || !isObject(read)) return typeof read === typeof base ? (read as T) : base;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) if (key in read) out[key] = merge((base as Record<string, unknown>)[key], read[key]);
  return out as T;
}

function parseSettings(text: string): Settings | null {
  try {
    const read: unknown = JSON.parse(text);
    if (!isObject(read) || !isObject(read.halftone)) return null;
    const s = merge(FACTORY, read);
    if (!SIZES.some((p) => p.id === s.size)) s.size = FACTORY.size;
    s.custom = { width: side(s.custom.width), height: side(s.custom.height) };
    return s;
  } catch {
    return null;
  }
}

function savedDefault(): Settings | null {
  try {
    const text = localStorage.getItem(STORE_KEY);
    return text ? parseSettings(text) : null;
  } catch {
    return null;
  }
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function Halftone() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [unicorn, setUnicorn] = useState<Art | null>(null);
  const [upload, setUpload] = useState<Art | null>(null);
  // Starts from the default saved in this browser, if there is one.
  const [initial] = useState(() => savedDefault() ?? FACTORY);
  const [hasDefault, setHasDefault] = useState(() => savedDefault() !== null);
  const [sizeId, setSizeId] = useState<SizeId>(initial.size);
  const [ht, setHt] = useState<HalftoneSettings>(initial.halftone);
  const [motion, setMotion] = useState<Motion>(initial.motion);
  const [speed, setSpeed] = useState(initial.speed);
  const [loop, setLoop] = useState(initial.loop);
  const [seed, setSeed] = useState(1);
  const [custom, setCustom] = useState(initial.custom);
  const [clouds, setClouds] = useState<Clouds>(initial.clouds);
  const [riso, setRiso] = useState<RisoSettings>(initial.riso);
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [warning, setWarning] = useState("");
  const format = useMemo(videoFormat, []);
  const preset = SIZES.find((s) => s.id === sizeId)!;
  const size = sizeId === "custom" ? custom : preset;
  const art = upload ?? unicorn;
  const end = revealEnd(motion) + HOLD;

  // The clock, in reveal seconds. `live` (edge wobble) and `sky` (cloud drift)
  // only move while playing and never reset, so looping doesn't jolt them.
  const clock = useRef({ t: 0, live: 0, sky: 40, playing: false, recording: false, frames: 0, dirty: true });
  const onRecorded = useRef<(() => void) | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadArt("unicorn", "Unicorn", UNICORN)
      .then((a) => {
        if (cancelled) return;
        setUnicorn(a);
        // Plays on arrival; with reduced motion, it shows the finished print.
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          clock.current.t = Infinity;
        } else {
          clock.current.playing = true;
          setPlaying(true);
        }
        setStatus({ kind: "ready" });
      })
      .catch(() => !cancelled && setStatus({ kind: "error", message: "Couldn’t load the unicorn." }));
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-read the graphic only when something that shapes the dots changes.
  // Color and softness only change how dots are drawn, not where they are.
  const { color, softness, ...shape } = ht;
  const soft = (softness * ht.cell * designUnit(size.width, size.height)) / 3;
  const shapeKey = JSON.stringify(shape);
  const dots = useMemo(
    () => (art ? sampleDots(art, size.width, size.height, ht, seed) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [art, size.width, size.height, shapeKey, seed],
  );

  useEffect(() => {
    if (canvasRef.current) stageRef.current = createStage(canvasRef.current, size.width, size.height);
    clock.current.dirty = true;
  }, [size.width, size.height]);

  // Everything the loop draws from, current as of the last render.
  const scene = useRef({ dots, color, soft, motion, speed, loop, end, clouds, riso: riso.enabled ? riso : null });
  scene.current = { dots, color, soft, motion, speed, loop, end, clouds, riso: riso.enabled ? riso : null };
  // Redraw when something on screen changes, but not on the time readout's
  // re-renders, which would break a stepped frame rate's rhythm.
  useEffect(() => {
    clock.current.dirty = true;
  }, [dots, color, soft, motion, clouds, riso]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let shown = -1;
    let drawn = "";
    let held = { step: -1, t: 0, live: 0, sky: 0 };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dtReal = (now - last) / 1000;
      last = now;
      const c = clock.current;
      const s = scene.current;
      const stage = stageRef.current;
      if (!stage || !s.dots) return;
      if (c.recording) c.frames++;
      if (c.playing) {
        // A long stall (a background tab) shouldn't skip the whole reveal,
        // but a recording has to keep real time.
        const dt = (c.recording ? dtReal : Math.min(dtReal, 0.1)) * s.speed;
        c.t += dt;
        c.live += dt;
        c.sky += dt * CLOUD_SPEED;
        if (c.recording && c.t >= s.end) {
          c.t = s.end;
          onRecorded.current?.();
        } else if (!c.recording && c.t >= s.end) {
          if (s.loop) c.t = 0;
          else {
            c.t = s.end;
            c.playing = false;
            setPlaying(false);
          }
        }
      }
      if (c.t > s.end) c.t = s.end;
      // At a set frame rate, the dots (and, synced, the clouds) hold a pose
      // until the next 1/fps step of one shared clock (`live`, which never
      // resets), then all take a fresh one together, like stop motion. A
      // scrub or a settings change takes a fresh pose straight away.
      const fps = s.motion.fps;
      const step = fps > 0 ? Math.floor(c.live * fps) : -1;
      if (fps === 0 || step !== held.step || c.dirty) held = { step, t: c.t, live: c.live, sky: c.sky };
      const t = held.t;
      const live = held.live;
      const sky = fps > 0 && s.motion.syncSky ? held.sky : c.sky;
      const key = `${t}|${live}|${sky}`;
      if (!c.dirty && key === drawn) return;
      c.dirty = false;
      drawn = key;
      stage.draw({ dots: s.dots, color: s.color, soft: s.soft, motion: s.motion, t, live, sky, clouds: s.clouds, riso: s.riso });
      const tenth = Math.floor(c.t * 10);
      if (tenth !== shown) {
        shown = tenth;
        setTime(c.t);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const play = (on: boolean) => {
    const c = clock.current;
    // Playing from the end starts over.
    if (on && c.t >= scene.current.end - 0.001) c.t = 0;
    c.playing = on;
    c.dirty = true;
    setPlaying(on);
  };

  const reset = () => {
    const c = clock.current;
    c.t = 0;
    c.playing = false;
    c.dirty = true;
    setPlaying(false);
    setTime(0);
  };

  const scrub = (e: ChangeEvent<HTMLInputElement>) => {
    const c = clock.current;
    c.t = Number(e.target.value);
    c.dirty = true;
    setTime(c.t);
  };

  // Space plays and pauses, unless a control has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || clock.current.recording) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, select, textarea, button, [contenteditable]")) return;
      e.preventDefault();
      play(!clock.current.playing);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = (p: Partial<HalftoneSettings>) => setHt((h) => ({ ...h, ...p }));
  const patchMotion = (p: Partial<Motion>) => setMotion((m) => ({ ...m, ...p }));
  const patchRiso = (p: Partial<RisoSettings>) => setRiso((r) => ({ ...r, ...p }));
  const patchClouds = (p: Partial<Clouds>) => setClouds((c) => ({ ...c, ...p }));

  // ─── Settings: copy, paste, default ───
  const settings = (): Settings => ({ size: sizeId, custom, halftone: ht, motion, speed, loop, clouds, riso });
  const apply = (s: Settings) => {
    setSizeId(s.size);
    setCustom(s.custom);
    setHt(s.halftone);
    setMotion(s.motion);
    setSpeed(s.speed);
    setLoop(s.loop);
    setClouds(s.clouds);
    setRiso(s.riso);
  };
  const noteTimer = useRef(0);
  const flash = (text: string, error = false) => {
    clearTimeout(noteTimer.current);
    setNote({ text, error });
    noteTimer.current = window.setTimeout(() => setNote(null), error ? 4000 : 1800);
  };
  const copySettings = async () => {
    const text = JSON.stringify(settings(), null, 2);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Without clipboard permission (or focus), the old way still works.
      const area = document.createElement("textarea");
      area.value = text;
      area.style.cssText = "position:fixed;opacity:0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (!ok) return flash("Couldn’t reach the clipboard.", true);
    }
    flash("Copied settings");
  };
  const pasteSettings = async () => {
    let text: string | null = null;
    try {
      text = await navigator.clipboard.readText();
    } catch {
      // Clipboard reading was refused: ask for it to be pasted by hand.
      text = window.prompt("Paste the halftone settings here");
    }
    if (text === null) return;
    const s = parseSettings(text);
    if (!s) return flash("The clipboard doesn’t hold halftone settings.", true);
    apply(s);
    flash("Pasted settings");
  };
  const saveDefault = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(settings()));
      setHasDefault(true);
      flash("Saved as your default");
    } catch {
      flash("Couldn’t save in this browser.", true);
    }
  };
  const forgetDefault = () => {
    localStorage.removeItem(STORE_KEY);
    setHasDefault(false);
    apply(FACTORY);
    flash("Back to the original settings");
  };

  const takeFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      setUpload(await loadFile(file));
      patch({ x: 0, y: 0 });
      setWarning("");
    } catch {
      setStatus({ kind: "error", message: "That file couldn’t be read as an image." });
    }
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    takeFile(file);
  };

  // ─── Dragging the graphic around the stage ───
  const drag = useRef<{ id: number; px: number; py: number; x: number; y: number } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 || clock.current.recording) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x: ht.x, y: ht.y };
    document.documentElement.classList.add("is-grabbing");
  };
  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lim = 0.75;
    patch({
      x: Math.max(-lim, Math.min(lim, d.x + (e.clientX - d.px) / rect.width)),
      y: Math.max(-lim, Math.min(lim, d.y + (e.clientY - d.py) / rect.height)),
    });
  };
  const endDrag = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    document.documentElement.classList.remove("is-grabbing");
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDropping(false);
    takeFile(e.dataTransfer.files?.[0]);
  };

  // ─── Export ───
  const name = slug(art?.name ?? "halftone");

  const downloadPng = () => {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return;
      save(blob, `hard-launch-halftone-${name}-${size.width}x${size.height}.png`);
    }, "image/png");
  };

  const downloadVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !format) return;
    const c = clock.current;
    const stream = canvas.captureStream(60);
    const recorder = new MediaRecorder(stream, { mimeType: format.type, videoBitsPerSecond: 24_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const stopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
    const finished = new Promise<void>((resolve) => (onRecorded.current = resolve));

    setWarning("");
    c.t = 0;
    c.frames = 0;
    c.recording = true;
    c.playing = true;
    c.dirty = true;
    setPlaying(true);
    recorder.start();
    const started = performance.now();
    setStatus({ kind: "recording", at: 0 });
    const progress = window.setInterval(() => setStatus({ kind: "recording", at: Math.min(1, clock.current.t / end) }), 100);
    await finished;
    onRecorded.current = null;
    // A short hold on the last frame so it isn't clipped.
    await new Promise((resolve) => setTimeout(resolve, 250));
    recorder.stop();
    await stopped;
    clearInterval(progress);
    stream.getTracks().forEach((track) => track.stop());
    c.recording = false;
    c.playing = false;
    setPlaying(false);
    const fps = c.frames / ((performance.now() - started) / 1000);
    if (fps < 50) setWarning(`This one came out at about ${Math.round(fps)}fps, so it may look choppy. Record again with this tab in front and nothing else heavy running.`);
    setStatus({ kind: "ready" });
    save(new Blob(chunks, { type: format.type.split(";")[0] }), `hard-launch-halftone-${name}-${size.width}x${size.height}.${format.ext}`);
  };

  const recording = status.kind === "recording";
  const busy = recording || status.kind === "loading";
  const source = SOURCES.find((s) => s.id === ht.source)!;

  return (
    <div className="reel">
      <div className="reel-main">
        <div
          className="reel-stage ht-stage"
          data-dropping={dropping ? "" : undefined}
          style={{ "--ratio": size.width / size.height } as CSSProperties}
          onDragOver={(e) => {
            e.preventDefault();
            setDropping(true);
          }}
          onDragLeave={() => setDropping(false)}
          onDrop={onDrop}
        >
          <canvas
            ref={canvasRef}
            className="reel-canvas ht-canvas"
            aria-label={`Halftone of ${art?.name ?? "the graphic"} over the sky. Drag to move it.`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={() => patch({ x: 0, y: 0 })}
          />
          {status.kind === "loading" && <span className="reel-loading mono-label">Loading…</span>}
          {dropping && <span className="ht-drop mono-label">Drop to print it</span>}
        </div>
        <div className="reel-transport ht-transport">
          <button type="button" className="reel-icon ht-icon" onClick={() => play(!playing)} disabled={busy} aria-label={playing ? "Pause" : "Play"}>
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <rect x="2" y="1.5" width="2.6" height="9" rx="0.8" fill="currentColor" />
                <rect x="7.4" y="1.5" width="2.6" height="9" rx="0.8" fill="currentColor" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.8-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button type="button" className="reel-icon ht-icon" onClick={reset} disabled={busy} aria-label="Reset">
            <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2.5 7a4.5 4.5 0 1 0 1.4-3.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <path d="M3.4 1.2v3h3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <input type="range" min={0} max={end} step={0.01} value={Math.min(time, end)} onChange={scrub} disabled={recording} aria-label="Scrub" />
          <span className="mono-label reel-time">
            {Math.min(time, end).toFixed(1)} / {end.toFixed(1)}s
          </span>
        </div>
        <p className="caption ht-hint">
          {dots ? `${dots.count.toLocaleString()} dots · ` : ""}Drag to move · double-click to center · space to play
        </p>
      </div>

      <aside className="reel-panel ht-panel">
        <div className="reel-group">
          <h1 className="reel-title">Halftone</h1>
          <p className="reel-note">Prints a graphic over the riso sky as a screen of dots, then pops them in at random.</p>
        </div>

        {/* ─── Canvas ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Canvas</span>
          <div className="reel-segments ht-ratios" role="radiogroup" aria-label="Aspect ratio">
            {SIZES.map((s) => (
              <button key={s.id} type="button" role="radio" aria-checked={s.id === sizeId} onClick={() => setSizeId(s.id)} disabled={busy}>
                {s.label}
              </button>
            ))}
          </div>
          {sizeId === "custom" ? (
            <CustomSize size={custom} onChange={setCustom} disabled={busy} />
          ) : (
            <span className="caption">
              {size.width} × {size.height}
            </span>
          )}
        </section>

        {/* ─── Graphic ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Graphic</span>
          <label className={`reel-upload ht-upload${busy ? " is-disabled" : ""}`}>
            <input type="file" accept=".svg,image/svg+xml,image/png,image/webp,image/jpeg" onChange={onFile} disabled={busy} />
            <span>{upload ? `${upload.name} · upload another` : "Upload an SVG or PNG"}</span>
          </label>
          {upload && (
            <button type="button" className="reel-reset mono-label" onClick={() => setUpload(null)} disabled={busy}>
              Back to the unicorn
            </button>
          )}
          <Slider label="Scale" value={ht.scale} min={0.1} max={1.5} step={0.01} display={pct(ht.scale)} onChange={(v) => patch({ scale: v })} />
          <Segments label="Fit" options={FITS} value={ht.fit} onChange={(fit) => patch({ fit })} disabled={recording} />
          <div className="reel-group">
            <Segments label="Print" options={SOURCES} value={ht.source} onChange={(s) => patch({ source: s })} disabled={recording} />
            <span className="caption">{source.hint}</span>
          </div>
        </section>

        {/* ─── Tone ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Tone</span>
          <Slider label="Pre-blur" value={ht.blur} min={0} max={30} step={0.5} display={`${ht.blur}px`} onChange={(v) => patch({ blur: v })} />
          <Slider label="Gamma" value={ht.gamma} min={0.3} max={3} step={0.05} display={ht.gamma.toFixed(2)} onChange={(v) => patch({ gamma: v })} />
          <Slider label="Contrast" value={ht.contrast} min={0.3} max={4} step={0.05} display={ht.contrast.toFixed(2)} onChange={(v) => patch({ contrast: v })} />
        </section>

        {/* ─── Dots ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Dots</span>
          <Slider label="Spacing" value={ht.cell} min={6} max={60} step={1} display={`${ht.cell}px`} onChange={(v) => patch({ cell: v })} />
          <Slider label="Dot size" value={ht.dotSize} min={0.2} max={1.5} step={0.01} display={pct(ht.dotSize)} onChange={(v) => patch({ dotSize: v })} />
          <Slider label="Screen angle" value={ht.angle} min={0} max={90} step={1} display={`${ht.angle}°`} onChange={(v) => patch({ angle: v })} />
          <Slider label="Dot softness" value={ht.softness} min={0} max={1} step={0.01} display={ht.softness === 0 ? "Crisp" : pct(ht.softness)} onChange={(v) => patch({ softness: v })} />
          <Clamp lo={ht.clampMin} hi={ht.clampMax} onChange={(clampMin, clampMax) => patch({ clampMin, clampMax })} />
          <div className="reel-group">
            <span className="caption">Color</span>
            <div className="ht-swatches" role="radiogroup" aria-label="Dot color">
              {SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  role="radio"
                  aria-checked={ht.color.toLowerCase() === s.hex}
                  aria-label={s.name}
                  title={s.name}
                  className="ht-swatch"
                  style={{ "--swatch": s.hex } as CSSProperties}
                  onClick={() => patch({ color: s.hex })}
                />
              ))}
              <label className="ht-swatch ht-swatch-custom" title="Any color" aria-checked={!SWATCHES.some((s) => s.hex === ht.color.toLowerCase())}>
                <input type="color" value={ht.color} onChange={(e) => patch({ color: e.target.value })} aria-label="Custom dot color" />
              </label>
              <span className="mono-label ht-hex">{ht.color.toUpperCase()}</span>
            </div>
          </div>
        </section>

        {/* ─── Animation ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Animation</span>
          <Slider label="Duration" value={motion.duration} min={0.4} max={8} step={0.1} display={`${motion.duration.toFixed(1)}s`} onChange={(v) => patchMotion({ duration: v })} />
          <div className="reel-group">
            <span className="caption">Speed</span>
            <div className="reel-segments" role="radiogroup" aria-label="Speed">
              {SPEEDS.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={s === speed} onClick={() => setSpeed(s)} disabled={recording}>
                  {s}×
                </button>
              ))}
            </div>
          </div>
          <Slider label="Pop" value={motion.pop} min={0} max={0.8} step={0.01} display={motion.pop === 0 ? "None" : `${Math.round(motion.pop * 1000)}ms`} onChange={(v) => patchMotion({ pop: v })} />
          {motion.pop === 0 && <span className="caption">Each dot appears at full size, no growth</span>}
          {motion.pop > 0 && <Slider label="Overshoot" value={motion.overshoot} min={0} max={1} step={0.01} display={motion.overshoot === 0 ? "Off" : pct(motion.overshoot)} onChange={(v) => patchMotion({ overshoot: v })} />}
          <Slider label="Edge noise" value={motion.edgeNoise} min={0} max={1} step={0.01} display={motion.edgeNoise === 0 ? "Off" : pct(motion.edgeNoise)} onChange={(v) => patchMotion({ edgeNoise: v })} />
          <span className="caption">Dot edges wobble while it plays</span>
          <div className="reel-group">
            <span className="caption">Frame rate</span>
            <div className="reel-segments" role="radiogroup" aria-label="Frame rate">
              {FRAME_RATES.map((f) => (
                <button key={f.fps} type="button" role="radio" aria-checked={f.fps === motion.fps} onClick={() => patchMotion({ fps: f.fps })} disabled={recording}>
                  {f.label}
                </button>
              ))}
            </div>
            <span className="caption">{motion.fps ? `The dots move in steps, ${motion.fps} a second, like stop motion` : "The dots move on every frame"}</span>
          </div>
          <label className="reel-switch">
            <span className="caption">Sync clouds to the dots</span>
            <input type="checkbox" checked={motion.syncSky} onChange={(e) => patchMotion({ syncSky: e.target.checked })} disabled={recording || motion.fps === 0} />
          </label>
          <label className="reel-switch">
            <span className="caption">Loop</span>
            <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} disabled={recording} />
          </label>
          <button type="button" className="reel-reset mono-label" onClick={() => setSeed((s) => s + 1)} disabled={recording}>
            Shuffle the order
          </button>
        </section>

        {/* ─── Sky ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Sky</span>
          <div className="reel-group">
            <Segments
              label="Clouds"
              options={[
                { id: "horizon", label: "Horizon" },
                { id: "scattered", label: "Scattered" },
              ]}
              value={clouds.mode}
              onChange={(mode) => patchClouds({ mode })}
              disabled={recording}
            />
            <span className="caption">{clouds.mode === "horizon" ? "A bank of cloud along the bottom, as on the site" : "Faint puffs drifting all over the sky"}</span>
          </div>
          {clouds.mode === "horizon" && (
            <Slider label="Cloud line" value={clouds.top} min={0} max={0.9} step={0.01} display={pct(1 - clouds.top)} onChange={(v) => patchClouds({ top: v })} />
          )}
          <Slider
            label="Density"
            value={clouds.density[clouds.mode]}
            min={0}
            max={1}
            step={0.01}
            display={clouds.density[clouds.mode] === 0 ? "None" : pct(clouds.density[clouds.mode])}
            onChange={(v) => patchClouds({ density: { ...clouds.density, [clouds.mode]: v } })}
          />
          <span className="caption">{clouds.mode === "horizon" ? "Adds puffs to the sky above the bank" : "How many clouds fill the sky"}</span>
          {(clouds.mode === "scattered" || clouds.density.horizon > 0) && (
            <>
              <Slider label="Opacity" value={clouds.opacity} min={0.05} max={1} step={0.01} display={pct(clouds.opacity)} onChange={(v) => patchClouds({ opacity: v })} />
              <Slider label="Puff size" value={1 / clouds.size} min={0.2} max={1.2} step={0.01} display={pct(SITE_PUFFS / clouds.size)} onChange={(v) => patchClouds({ size: 1 / v })} />
            </>
          )}
          <Slider label="Edge blur" value={clouds.feather} min={0} max={1} step={0.01} display={clouds.feather === 0 ? "Site" : pct(clouds.feather)} onChange={(v) => patchClouds({ feather: v })} />
          <label className="reel-switch">
            <span className="caption">Risograph</span>
            <input type="checkbox" checked={riso.enabled} onChange={(e) => patchRiso({ enabled: e.target.checked })} disabled={recording} />
          </label>
          {riso.enabled && (
            <fieldset className="reel-riso" disabled={recording}>
              {RISO_SLIDERS.map(({ key, label, min, max, step, unit }) => (
                <Slider
                  key={key}
                  label={label}
                  value={riso[key]}
                  min={min}
                  max={max}
                  step={step}
                  display={`${unit ? riso[key] : Math.round(riso[key] * 100)}${unit ?? "%"}`}
                  onChange={(v) => patchRiso({ [key]: v })}
                />
              ))}
              <button type="button" className="reel-reset mono-label" onClick={() => setRiso(RISO_DEFAULTS)}>
                Reset to site look
              </button>
            </fieldset>
          )}
        </section>

        <div className="reel-group reel-actions">
          <Button onClick={downloadVideo} disabled={busy || !format || !dots} className="reel-download">
            {recording ? `Recording ${Math.round(status.at * 100)}%` : `Download ${format ? format.ext.toUpperCase() : "video"}`}
          </Button>
          <Button variant="white" onClick={downloadPng} disabled={busy || !dots}>
            Download PNG
          </Button>
          {recording && <div className="reel-progress" style={{ "--at": status.at } as CSSProperties} />}
          <span className="caption">
            {format
              ? `Records the reveal in real time (${(end / speed).toFixed(1)}s at 60fps). Keep this tab in front while it records.`
              : "This browser can’t record video. Try Chrome or Safari."}
          </span>
          {warning && !recording && <span className="caption reel-error">{warning}</span>}
          {status.kind === "error" && <span className="caption reel-error">{status.message}</span>}
        </div>

        {/* ─── Settings ─── */}
        <section className="ht-section">
          <span className="mono-label ht-heading">Settings</span>
          <div className="ht-buttons">
            <button type="button" className="ht-chip" onClick={copySettings} disabled={recording}>
              Copy
            </button>
            <button type="button" className="ht-chip" onClick={pasteSettings} disabled={recording}>
              Paste
            </button>
            <button type="button" className="ht-chip" onClick={saveDefault} disabled={recording}>
              Save as default
            </button>
          </div>
          <span className={`caption${note?.error ? " reel-error" : ""}`} aria-live="polite">
            {note?.text ?? (hasDefault ? "Opens with your saved default in this browser" : "Copy to share a look; paste one someone sent you")}
          </span>
          <div className="ht-links">
            <button type="button" className="reel-reset mono-label" onClick={() => apply(savedDefault() ?? FACTORY)} disabled={recording}>
              {hasDefault ? "Reset to my default" : "Reset all settings"}
            </button>
            {hasDefault && (
              <button type="button" className="reel-reset mono-label" onClick={forgetDefault} disabled={recording}>
                Forget my default
              </button>
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// ─── Controls ────────────────────────────────────────────────────────────────

// Width and height in px, applied on Enter or when the field loses focus, so
// the stage isn't rebuilt on every keystroke.
function CustomSize({
  size,
  onChange,
  disabled,
}: {
  size: { width: number; height: number };
  onChange: (s: { width: number; height: number }) => void;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState({ width: String(size.width), height: String(size.height) });
  useEffect(() => setDraft({ width: String(size.width), height: String(size.height) }), [size.width, size.height]);
  const commit = () => {
    const next = { width: side(Number(draft.width)), height: side(Number(draft.height)) };
    setDraft({ width: String(next.width), height: String(next.height) });
    if (next.width !== size.width || next.height !== size.height) onChange(next);
  };
  const field = (key: "width" | "height", label: string) => (
    <label className="ht-size-field">
      <span className="caption">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={SIDE.min}
        max={SIDE.max}
        step={2}
        value={draft[key]}
        disabled={disabled}
        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
    </label>
  );
  return (
    <div className="ht-size">
      {field("width", "W")}
      <button
        type="button"
        className="reel-icon ht-icon ht-swap"
        aria-label="Swap width and height"
        title="Swap width and height"
        disabled={disabled}
        onClick={() => onChange({ width: size.height, height: size.width })}
      >
        <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2 4.5h9.5M9 2l2.5 2.5L9 7M12 9.5H2.5M5 7 2.5 9.5 5 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {field("height", "H")}
      <span className="caption ht-size-px">px</span>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="reel-slider">
      <span className="reel-slider-row">
        <span className="caption">{label}</span>
        <span className="mono-label ht-value">{display}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Segments<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="reel-group">
      <span className="caption">{label}</span>
      <div className="reel-segments" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)} disabled={disabled}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Two thumbs on one track: dots smaller than the low one are dropped, ones
// bigger than the high one are capped. The fill shows the sizes that print.
function Clamp({ lo, hi, onChange }: { lo: number; hi: number; onChange: (lo: number, hi: number) => void }) {
  const gap = 0.02;
  return (
    <div className="reel-slider">
      <span className="reel-slider-row">
        <span className="caption">Dot clamp</span>
        <span className="mono-label ht-value">
          {pct(lo)} – {pct(hi)}
        </span>
      </span>
      <div className="ht-clamp" style={{ "--lo": lo, "--hi": hi } as CSSProperties}>
        <span className="ht-clamp-track" aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={lo}
          aria-label="Smallest dot"
          onChange={(e) => onChange(Math.min(Number(e.target.value), hi - gap), hi)}
        />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={hi}
          aria-label="Largest dot"
          onChange={(e) => onChange(lo, Math.max(Number(e.target.value), lo + gap))}
        />
      </div>
    </div>
  );
}
