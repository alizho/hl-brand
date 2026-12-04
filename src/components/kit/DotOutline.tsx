import { useCallback, useEffect, useRef } from "react";
import "./DotOutline.css";

// The dotted selection from the Hard Launch directory: a ring of small blue dots
// that circle clockwise around the hovered row, springing from row to row.
// Lifted out of hard-launch/src/components/Launches.tsx so any vertical list can
// use it: the directory, and the sidebar of this site.

// How the outline moves between rows. Its top and bottom edges are two springs.
// The edge facing the way the cursor is going is stiffer, so it gets there
// first and the outline stretches, then the other edge catches up.
export const OUTLINE = {
  lead: 520, // stiffness of the leading edge
  trail: 150, // stiffness of the trailing edge; lower stretches longer
  leadDamping: 0.72, // below 1 overshoots a little before settling
  trailDamping: 0.9,
  kick: 0.45, // share of the cursor's speed handed to the leading edge
  maxKick: 2600, // px per second
  minHeight: 12, // px; the edges never get closer than this
};

type Edge = { at: number; speed: number; goal: number };

export function useDotOutline() {
  const outline = useRef<HTMLElement | null>(null);
  const m = useRef({
    top: { at: 0, speed: 0, goal: 0 } as Edge,
    bottom: { at: 0, speed: 0, goal: 0 } as Edge,
    direction: 0,
    raf: 0,
    last: 0,
    pointer: { y: 0, t: 0, speed: 0 },
  });

  const draw = () => {
    const el = outline.current;
    const { top, bottom } = m.current;
    if (!el) return;
    el.style.setProperty("--y", `${top.at.toFixed(2)}px`);
    el.style.setProperty("--h", `${(bottom.at - top.at).toFixed(2)}px`);
  };

  // Fits a whole number of dots around the outline, so there's no seam where a
  // dot vanishes and another pops in a little way off.
  const fitDots = () => {
    const rect = outline.current?.querySelector("rect");
    if (!rect) return;
    const gap = parseFloat(getComputedStyle(rect).strokeDasharray.split(/[\s,]+/).pop() ?? "");
    rect.removeAttribute("pathLength");
    const around = rect.getTotalLength();
    if (!(gap > 0) || !(around > gap)) return;
    rect.setAttribute("pathLength", (Math.round(around / gap) * gap).toFixed(3));
  };

  const tick = (now: number) => {
    const s = m.current;
    let remaining = Math.min((now - s.last) / 1000, 0.05);
    s.last = now;
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 240);
      remaining -= dt;
      for (const edge of [s.top, s.bottom]) {
        const leading = edge === (s.direction > 0 ? s.bottom : s.top);
        const stiffness = leading ? OUTLINE.lead : OUTLINE.trail;
        const damping = 2 * Math.sqrt(stiffness) * (leading ? OUTLINE.leadDamping : OUTLINE.trailDamping);
        edge.speed += (stiffness * (edge.goal - edge.at) - damping * edge.speed) * dt;
        edge.at += edge.speed * dt;
      }
      if (s.bottom.at - s.top.at < OUTLINE.minHeight) {
        if (s.direction > 0) s.top.at = s.bottom.at - OUTLINE.minHeight;
        else s.bottom.at = s.top.at + OUTLINE.minHeight;
      }
    }
    const settled = [s.top, s.bottom].every((e) => Math.abs(e.goal - e.at) < 0.1 && Math.abs(e.speed) < 2);
    if (settled) {
      for (const e of [s.top, s.bottom]) {
        e.at = e.goal;
        e.speed = 0;
      }
      fitDots();
    }
    draw();
    s.raf = settled ? 0 : requestAnimationFrame(tick);
  };

  /** Track the cursor's vertical speed. Put on the list's onPointerMove. */
  const trackPointer = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const { pointer } = m.current;
    const now = performance.now();
    const dt = (now - pointer.t) / 1000;
    if (dt > 0 && dt < 0.1) pointer.speed = (pointer.speed + (e.clientY - pointer.y) / dt) / 2;
    else pointer.speed = 0;
    pointer.y = e.clientY;
    pointer.t = now;
  }, []);

  /** Move the outline to `row`. `jump` skips the spring (arriving from outside). */
  const moveTo = useCallback((row: HTMLElement, jump = false) => {
    const el = outline.current;
    if (!el) return;
    const s = m.current;
    const top = row.offsetTop;
    s.direction = Math.sign(top - s.top.goal) || s.direction;
    s.top.goal = top;
    s.bottom.goal = top + row.offsetHeight;
    if (jump || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      for (const edge of [s.top, s.bottom]) {
        edge.at = edge.goal;
        edge.speed = 0;
      }
      draw();
      fitDots();
    } else {
      const speed = performance.now() - s.pointer.t < 80 ? s.pointer.speed : 0;
      const kick = Math.max(-OUTLINE.maxKick, Math.min(OUTLINE.maxKick, speed * OUTLINE.kick));
      if (Math.sign(kick) === s.direction) (s.direction > 0 ? s.bottom : s.top).speed += kick;
      if (!s.raf) {
        s.last = performance.now();
        s.raf = requestAnimationFrame(tick);
      }
    }
    el.dataset.active = "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hide = useCallback(() => {
    if (outline.current) delete outline.current.dataset.active;
  }, []);

  const isShown = () => !!outline.current && "active" in outline.current.dataset;

  useEffect(() => () => cancelAnimationFrame(m.current.raf), []);

  return { outlineRef: outline, moveTo, hide, trackPointer, isShown };
}

/** The ring itself. Place it as the last child of a position: relative list. */
export function DotOutline({
  outlineRef,
  as: Tag = "li",
  className,
}: {
  outlineRef: React.RefObject<HTMLElement | null>;
  as?: "li" | "div";
  className?: string;
}) {
  return (
    <Tag
      className={`dot-outline${className ? ` ${className}` : ""}`}
      ref={outlineRef as React.Ref<HTMLLIElement & HTMLDivElement>}
      aria-hidden="true"
    >
      <svg>
        <rect />
      </svg>
    </Tag>
  );
}
