import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Button } from "../components/kit/Button";
import { launches } from "../data/companies";
import { createReel, loadArt, loadFile, REEL, videoFormat, type Art, type Reel } from "../lib/reel";
import { RISO_DEFAULTS, RISO_SLIDERS, type RisoSettings } from "../lib/riso";
import "./LaunchReel.css";

// A launch announcement video: the companies Hard Launch has launched circle
// the center, the new one pops in large with the logo shine, then joins them.
// Plays here on a loop; Download records the same frames to a video file.

const SIZES = [
  { id: "16:9", label: "16:9", width: 1920, height: 1080 },
  { id: "1:1", label: "1:1", width: 1080, height: 1080 },
  { id: "4:5", label: "4:5", width: 1080, height: 1350 },
  { id: "9:16", label: "9:16", width: 1080, height: 1920 },
] as const;

const TAILS = [
  { label: "Short", tail: 2.5 },
  { label: "Medium", tail: 4 },
  { label: "Long", tail: 7 },
];

const LOOP_PAUSE = 1; // seconds held on the last frame before the preview loops
const UPLOAD = "__upload";
const MARK_SRC = "/brand/logo/hl-mark.svg";
// The ring's logos, not the directory's small ones.
const ringLogo = (id: string) => `/brand/companies/${id}.svg`;

type Status = { kind: "loading" } | { kind: "ready" } | { kind: "recording"; at: number } | { kind: "error"; message: string };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function LaunchReel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reelRef = useRef<Reel | null>(null);
  const [arts, setArts] = useState<Art[] | null>(null);
  const [mark, setMark] = useState<HTMLImageElement | null>(null);
  const [upload, setUpload] = useState<Art | null>(null);
  const [heroId, setHeroId] = useState(launches[0].id);
  const [sizeId, setSizeId] = useState<(typeof SIZES)[number]["id"]>("16:9");
  const [tail, setTail] = useState(REEL.tail);
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [warning, setWarning] = useState("");
  // The reel's own riso look, off to start. It doesn't touch the rest of the site's skies.
  const [riso, setRiso] = useState<RisoSettings>({ ...RISO_DEFAULTS, enabled: false });
  const risoRef = useRef(riso);
  risoRef.current = riso;
  const format = useMemo(videoFormat, []);
  const size = SIZES.find((s) => s.id === sizeId)!;

  // Playback clock: `origin` is when t = 0 was, in performance.now() ms.
  const clock = useRef({ origin: performance.now(), pausedAt: 0, playing: true, recording: false, frames: 0 });

  useEffect(() => {
    let cancelled = false;
    // The HL mark that ends the reel; the reel still plays without it.
    const markImage = new Image();
    markImage.src = MARK_SRC;
    const markReady = markImage.decode().then(() => markImage, () => null);
    Promise.all([Promise.all(launches.map((l) => loadArt(l.id, l.name, ringLogo(l.id)))), markReady])
      .then(([loaded, markLoaded]) => {
        if (cancelled) return;
        setMark(markLoaded);
        setArts(loaded);
      })
      .catch(() => !cancelled && setStatus({ kind: "error", message: "Couldn’t load the company logos." }));
    return () => {
      cancelled = true;
    };
  }, []);

  const hero = heroId === UPLOAD ? upload : arts?.find((a) => a.id === heroId) ?? null;

  // Rebuild whenever the scene changes, and start from the top.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !arts || !hero) return;
    const ring = arts.filter((a) => a.id !== hero.id);
    const reel = createReel(canvas, { width: size.width, height: size.height, ring, hero, tail, riso: risoRef.current, mark });
    reelRef.current = reel;
    setDuration(reel.duration);
    clock.current.origin = performance.now();
    clock.current.pausedAt = 0;
    reel.draw(0);
    setStatus({ kind: "ready" });
  }, [arts, mark, hero, size.width, size.height, tail]);

  // Retuned live, without rebuilding the scene.
  useEffect(() => {
    reelRef.current?.setRiso(riso);
  }, [riso]);

  const patchRiso = (patch: Partial<RisoSettings>) => setRiso((r) => ({ ...r, ...patch }));

  // One loop draws the preview and drives the recording.
  useEffect(() => {
    let raf = 0;
    let shown = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const reel = reelRef.current;
      const c = clock.current;
      if (!reel) return;
      let t = c.playing || c.recording ? (now - c.origin) / 1000 : c.pausedAt;
      if (!c.recording && c.playing && t > reel.duration + LOOP_PAUSE) {
        c.origin = now;
        t = 0;
      }
      t = Math.min(t, reel.duration);
      reel.draw(t);
      if (c.recording) c.frames++;
      // The readout only needs a few updates a second.
      const tenth = Math.floor(t * 10);
      if (tenth !== shown) {
        shown = tenth;
        setTime(t);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const togglePlay = () => {
    const c = clock.current;
    if (c.playing) {
      c.pausedAt = Math.min((performance.now() - c.origin) / 1000, duration);
    } else {
      // Resume from where it stopped, or from the top if it had finished.
      const from = c.pausedAt >= duration ? 0 : c.pausedAt;
      c.origin = performance.now() - from * 1000;
    }
    c.playing = !c.playing;
    setPlaying(c.playing);
  };

  const replay = () => {
    clock.current.origin = performance.now();
    clock.current.pausedAt = 0;
  };

  const scrub = (e: ChangeEvent<HTMLInputElement>) => {
    const t = Number(e.target.value);
    const c = clock.current;
    c.pausedAt = t;
    c.origin = performance.now() - t * 1000;
    setTime(t);
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setUpload(await loadFile(file));
      setHeroId(UPLOAD);
    } catch {
      setStatus({ kind: "error", message: "That file couldn’t be read as an image." });
    }
  };

  const download = async () => {
    const canvas = canvasRef.current;
    const reel = reelRef.current;
    if (!canvas || !reel || !format || !hero) return;
    const c = clock.current;
    const stream = canvas.captureStream(60);
    const recorder = new MediaRecorder(stream, { mimeType: format.type, videoBitsPerSecond: 24_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));

    c.recording = true;
    c.frames = 0;
    setWarning("");
    reel.draw(0);
    recorder.start();
    c.origin = performance.now();
    setStatus({ kind: "recording", at: 0 });
    const progress = window.setInterval(() => {
      setStatus({ kind: "recording", at: Math.min(1, (performance.now() - c.origin) / 1000 / reel.duration) });
    }, 100);
    // Records in real time; a short hold on the last frame so it isn't clipped.
    await new Promise((resolve) => setTimeout(resolve, (reel.duration + 0.25) * 1000));
    recorder.stop();
    await done;
    clearInterval(progress);
    stream.getTracks().forEach((track) => track.stop());
    c.recording = false;
    // Recording runs in real time, so a busy or hidden tab drops frames.
    const fps = c.frames / reel.duration;
    if (fps < 50) setWarning(`This one came out at about ${Math.round(fps)}fps, so it may look choppy. Record again with this tab in front and nothing else heavy running.`);
    c.origin = performance.now();
    c.pausedAt = 0;
    setStatus({ kind: "ready" });

    const url = URL.createObjectURL(new Blob(chunks, { type: format.type.split(";")[0] }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `hard-launch-${slug(hero.name)}-${size.width}x${size.height}.${format.ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const recording = status.kind === "recording";
  const busy = recording || status.kind === "loading";

  return (
    <>
      <div className="reel">
        <div className="reel-main">
          <div className="reel-stage" style={{ "--ratio": size.width / size.height } as React.CSSProperties}>
            <canvas ref={canvasRef} className="reel-canvas" aria-label={`Launch reel for ${hero?.name ?? "the new company"}`} />
            {status.kind === "loading" && <span className="reel-loading mono-label">Loading logos…</span>}
          </div>
          <div className="reel-transport">
            <button type="button" className="reel-icon" onClick={togglePlay} disabled={recording} aria-label={playing ? "Pause" : "Play"}>
              {playing ? "❚❚" : "▶"}
            </button>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.01}
              value={time}
              onChange={scrub}
              disabled={recording}
              aria-label="Scrub"
            />
            <span className="mono-label reel-time">
              {time.toFixed(1)} / {duration.toFixed(1)}s
            </span>
          </div>
        </div>

        <aside className="reel-panel">
          <div className="reel-group">
            <h1 className="reel-title">Launch reel</h1>
            <p className="reel-note">
              The launched companies circle the center, the new logo pops in with the shine, joins the ring, and the HL mark forms in the sky.
            </p>
          </div>

          <label className="reel-group">
            <span className="mono-label">New logo</span>
            <select value={heroId} onChange={(e) => setHeroId(e.target.value)} disabled={busy}>
              {upload && <option value={UPLOAD}>{upload.name} (uploaded)</option>}
              {launches.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <label className={`reel-upload${busy ? " is-disabled" : ""}`}>
            <input type="file" accept=".svg,image/svg+xml,image/png,image/webp,image/jpeg" onChange={onFile} disabled={busy} />
            <span>Upload a logo (SVG or PNG)</span>
          </label>

          <div className="reel-group">
            <span className="mono-label">Format</span>
            <div className="reel-segments" role="radiogroup" aria-label="Format">
              {SIZES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={s.id === sizeId}
                  onClick={() => setSizeId(s.id)}
                  disabled={busy}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <span className="caption">
              {size.width} × {size.height}
            </span>
          </div>

          <div className="reel-group">
            <span className="mono-label">Ending</span>
            <div className="reel-segments" role="radiogroup" aria-label="Ending">
              {TAILS.map((o) => (
                <button key={o.label} type="button" role="radio" aria-checked={o.tail === tail} onClick={() => setTail(o.tail)} disabled={busy}>
                  {o.label}
                </button>
              ))}
            </div>
            <span className="caption">How long everyone circles at the end</span>
          </div>

          <div className="reel-group">
            <label className="reel-switch">
              <span className="mono-label">Risograph</span>
              <input type="checkbox" checked={riso.enabled} onChange={(e) => patchRiso({ enabled: e.target.checked })} disabled={recording} />
            </label>
            <span className="caption">Halftone sky and paper grain, as on the site</span>
            {riso.enabled && (
              <fieldset className="reel-riso" disabled={recording}>
                {RISO_SLIDERS.map(({ key, label, min, max, step, unit }) => (
                  <label key={key} className="reel-slider">
                    <span className="reel-slider-row">
                      <span className="caption">{label}</span>
                      <span className="mono-label">
                        {unit ? riso[key] : Math.round(riso[key] * 100)}
                        {unit ?? "%"}
                      </span>
                    </span>
                    <input type="range" min={min} max={max} step={step} value={riso[key]} onChange={(e) => patchRiso({ [key]: Number(e.target.value) })} />
                  </label>
                ))}
                <button type="button" className="reel-reset mono-label" onClick={() => setRiso({ ...RISO_DEFAULTS, enabled: true })}>
                  Reset to site look
                </button>
              </fieldset>
            )}
          </div>

          <div className="reel-group reel-actions">
            <Button onClick={download} disabled={busy || !format || !hero} className="reel-download">
              {recording ? `Recording ${Math.round(status.at * 100)}%` : `Download ${format ? format.ext.toUpperCase() : "video"}`}
            </Button>
            <Button variant="white" onClick={replay} disabled={busy}>
              Replay
            </Button>
            {recording && <div className="reel-progress" style={{ "--at": status.at } as React.CSSProperties} />}
            <span className="caption">
              {format
                ? `Records in real time (${duration.toFixed(0)}s at 60fps). Keep this tab in front while it records.`
                : "This browser can’t record video. Try Chrome or Safari."}
            </span>
            {warning && !recording && <span className="caption reel-error">{warning}</span>}
            {status.kind === "error" && <span className="caption reel-error">{status.message}</span>}
          </div>
        </aside>
      </div>
    </>
  );
}
