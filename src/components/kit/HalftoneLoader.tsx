import { useEffect, useRef } from "react";
import { layOut, LOADERS, type Dot, type LoaderName } from "../../lib/halftoneLoaders";
import "./HalftoneLoader.css";

// A halftone loading indicator, in the text color on whatever is behind it. The
// dot wave fills its box, corners and all, so it can stand in for an image while
// it loads; the others sit in the middle, scaled to fit.
export function HalftoneLoader({ name = "wave", label = "Loading", className = "" }: { name?: LoaderName; label?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { seconds, fps } = LOADERS[name];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let dotsAt: (at: number) => Dot[] = () => [];
    let ink = "";
    let density = 1;
    let frame = 0;
    let last = 0;
    let onScreen = false;

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(density, 0, 0, density, canvas.width / 2, canvas.height / 2);
      ctx.fillStyle = ink;
      ctx.beginPath();
      for (const { x, y, r } of dotsAt((now / 1000 / seconds) % 1)) {
        if (r < 0.3) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const measure = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      const style = getComputedStyle(canvas);
      ink = style.color;
      dotsAt = layOut(name, width, height, parseFloat(style.borderTopLeftRadius) || 0);
      draw(performance.now());
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 1000 / fps - 2) return;
      last = now;
      draw(now);
    };
    // Runs only while it's on screen, and holds still for reduced motion.
    const run = () => {
      cancelAnimationFrame(frame);
      if (onScreen && !reduced.matches) frame = requestAnimationFrame(tick);
    };

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      run();
    });
    visibility.observe(canvas);
    reduced.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", run);
    };
  }, [name]);

  return <canvas ref={ref} className={`halftone-loader ${className}`} role="img" aria-label={label} />;
}
