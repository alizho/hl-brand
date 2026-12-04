import { useEffect, useRef } from "react";
import { launches } from "../../data/companies";
import { Playground, type Body } from "../../lib/playground";
import { onHoverOffSfx, onHoverSfx } from "../../lib/sfx";

// The landing page's floating client logos, in a blue box to play with: they
// drift up to the top, a quick cursor shoves them, and you can grab and throw
// any of them.

const DIRECTORY_SCALE = 0.3608; // directory logo size relative to the landing page's floating one
const FULL_WIDTH = 900; // box width at which logos are their landing-page size
const MIN_SCALE = 0.6;

const LOGOS = launches.map((c) => ({
  id: c.id,
  name: c.name,
  src: c.logo.replace(".directory", ""),
  w: c.w / DIRECTORY_SCALE,
  h: c.h / DIRECTORY_SCALE,
}));

export function LogoPlayground() {
  const box = useRef<HTMLDivElement>(null);
  const elements = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = box.current;
    if (!stage) return;
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const world = new Playground();
    const rect = stage.getBoundingClientRect();
    world.resize(rect.width, rect.height);

    // Smaller boxes get smaller logos, so they still fit with room to play.
    const scale = Math.max(MIN_SCALE, Math.min(1, rect.width / FULL_WIDTH));
    LOGOS.forEach((logo, i) => {
      const el = elements.current[i];
      if (!el) return;
      const w = logo.w * scale;
      const h = logo.h * scale;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      const r = ((w + h) / 2) * 0.5;
      // They start low and scattered, and float up when the box comes into view.
      const body: Body = {
        x: r + Math.random() * (rect.width - 2 * r),
        y: rect.height * 0.55 + Math.random() * (rect.height * 0.45 - r),
        vx: 0,
        vy: 0,
        r,
        w,
        h,
        rot: (Math.random() * 2 - 1) * 12,
        phase: (i + 1) * 1.73,
        rest: r + ((i * 37) % 5) * 7 * scale,
        el,
      };
      world.add(body);
    });

    // Reduced motion: settle them where they'd come to rest, and hold still.
    if (reduced) {
      for (let i = 0; i < 600; i++) world.step(1 / 60);
      world.render();
      stage.dataset.ready = "";
      return;
    }
    world.render();
    stage.dataset.ready = "";

    let lastMove = performance.now();
    const toBox = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !world.grabbed) return;
      const now = performance.now();
      const p = toBox(e);
      world.movePointer(p.x, p.y, (now - lastMove) / 1000, p.inside);
      lastMove = now;
    };
    const onDown = (e: PointerEvent) => {
      const body = world.bodies.find((b) => b.el === e.currentTarget);
      if (!body || e.button !== 0) return;
      e.preventDefault();
      const p = toBox(e);
      world.movePointer(p.x, p.y, 0, true);
      world.pointer.vx = 0;
      world.pointer.vy = 0;
      lastMove = performance.now();
      world.grab(body);
      body.el.setPointerCapture(e.pointerId);
      root.classList.add("is-grabbing");
    };
    const onUp = () => {
      if (!world.grabbed) return;
      world.release();
      root.classList.remove("is-grabbing");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const els = world.bodies.map((b) => b.el);
    els.forEach((el) => el.addEventListener("pointerdown", onDown));

    const resizeObserver = new ResizeObserver(() => {
      const r = stage.getBoundingClientRect();
      world.resize(r.width, r.height);
      world.render();
    });
    resizeObserver.observe(stage);

    // Only simulate while the box is on screen.
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      if (last) world.step((now - last) / 1000);
      last = now;
      world.render();
      raf = requestAnimationFrame(frame);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      } else if (!entry.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    visibility.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      els.forEach((el) => el.removeEventListener("pointerdown", onDown));
      root.classList.remove("is-grabbing");
    };
  }, []);

  return (
    <div ref={box} className="playground" aria-label="Client logos you can drag around" role="img">
      {LOGOS.map((logo, i) => (
        <div
          key={logo.id}
          ref={(el) => {
            elements.current[i] = el;
          }}
          className="playground-logo"
          title={logo.name}
          onPointerEnter={onHoverSfx}
          onPointerLeave={onHoverOffSfx}
        >
          <img src={logo.src} alt="" draggable={false} />
        </div>
      ))}
    </div>
  );
}
