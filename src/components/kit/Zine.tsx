import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./Zine.css";

// A zine lying open at one spread, like a real booklet. Every leaf is hinged at
// the spine, with the right page of one spread on its front and the left page of
// the next on its back. Click a side to turn the page. Put it in a
// <MediaFrame kind="zine">. From hard-launch/src/components/Zine.tsx.

// A leaf is this many strips across, each hinged on the one nearer the spine, so
// it bends as it turns.
const STRIPS = 6;
const BEND = 14; // degrees at each hinge

function Page({ src, side, lit, strip }: { src: string; side: "left" | "right"; lit: boolean; strip?: number }) {
  const count = strip === undefined ? 1 : STRIPS;
  const from = side === "right" ? count + (strip ?? 0) : count - 1 - (strip ?? 0);
  return (
    <div className="zine-page" data-side={side} data-lit={lit} data-edge={strip === undefined || strip === STRIPS - 1}>
      <img src={src} alt="" draggable={false} loading="lazy" style={{ width: `${count * 200}%`, left: `${from * -100}%` }} />
    </div>
  );
}

// One strip of a leaf, and the rest of the leaf beyond it. A turned hinge is
// bent one way by `transform` and back by `rotate`, so it lies flat either way.
function Strip({ n, turned, page }: { n: number; turned: boolean; page: (side: "left" | "right", n: number) => ReactNode }) {
  const bend = turned && n > 0 ? BEND : 0;
  return (
    <div className="zine-strip" data-first={n === 0} style={{ transform: `rotateY(${bend}deg)`, rotate: `y ${-bend}deg` }}>
      {page("right", n)}
      {page("left", n)}
      {n < STRIPS - 1 && <Strip n={n + 1} turned={turned} page={page} />}
    </div>
  );
}

export function Zine({ spreads, label }: { spreads: string[]; label: string }) {
  const book = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  const last = spreads.length - 1;

  // Turning is on only once the browser has the leaves where they start.
  const [turning, setTurning] = useState(false);
  useLayoutEffect(() => {
    void book.current?.offsetWidth;
    setTurning(true);
  }, []);

  const page = (i: number, side: "left" | "right", strip?: number) => <Page src={spreads[i]} side={side} lit={i === open} strip={strip} />;

  return (
    <div className="zine" role="group" aria-label={`${label}, spread ${open + 1} of ${spreads.length}`}>
      <div className="zine-book" data-turning={turning} ref={book}>
        <div className="zine-cover" data-side="left" data-covered={open > 0}>
          {page(0, "left")}
        </div>
        <div className="zine-cover" data-side="right" data-covered={open < last} style={{ transform: `translateZ(${-0.2 * (last + 1)}px)` }}>
          {page(last, "right")}
        </div>
        {spreads.slice(0, last).map((_, i) => (
          // Set a hair apart, so whichever side they lie on they stack in order.
          <div
            key={i}
            className="zine-leaf"
            data-covered={i !== open && i !== open - 1}
            style={{ transform: `rotateY(${i < open ? -180 : 0}deg) translateZ(${-0.2 * i}px)` }}
          >
            <Strip n={0} turned={i < open} page={(side, n) => page(side === "right" ? i : i + 1, side, n)} />
          </div>
        ))}
      </div>
      <button type="button" className="zine-turn" data-dir="prev" aria-label="Previous spread" disabled={open === 0} onClick={() => setOpen((i) => Math.max(0, i - 1))} />
      <button type="button" className="zine-turn" data-dir="next" aria-label="Next spread" disabled={open === last} onClick={() => setOpen((i) => Math.min(last, i + 1))} />
    </div>
  );
}
