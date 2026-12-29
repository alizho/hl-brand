import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import type { Launch } from "../../data/companies";
import { DotOutline, useDotOutline } from "./DotOutline";
import { Pill } from "./Pill";
import "./Directory.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (date: string) => {
  const [year, month] = date.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
};

// "https://www.acme.com/en-US" -> "acme.com"
const siteLabel = (url: string) => new URL(url).hostname.replace(/^www\./, "");

// Where a launch was posted: "https://x.com/..." -> "View on X"
const postLabel = (url: string) => {
  const host = siteLabel(url);
  if (host === "x.com") return "View on X";
  if (host === "linkedin.com") return "View on LinkedIn";
  return host;
};

// Flat gray stand-ins for a launch's images: each one's width over its height.
// Swap in real images here; the strip and the opened view fit any shape.
const TILES = [16 / 9, 5 / 4, 3 / 4, 16 / 9, 1];

// Images going into an edge of the strip stretch outward and blur, as if pulled
// past it, but only on a side with more to scroll to.
const EDGE = { reach: 100, stretch: 0.45, blur: 10 }; // px, share of width, px

function pull(el: HTMLDivElement) {
  const end = el.lastElementChild as HTMLElement | null;
  if (!end) return;
  const view = el.clientWidth;
  // Not scrollWidth, which grows while the last image is stretched.
  const rest = end.offsetLeft + end.offsetWidth - view - el.scrollLeft;
  const left = Math.min(EDGE.reach, Math.max(0, el.scrollLeft));
  const right = Math.min(EDGE.reach, Math.max(0, rest));
  el.style.setProperty("--edge-left", `${left}px`);
  el.style.setProperty("--edge-right", `${right}px`);
  for (const tile of el.children as HTMLCollectionOf<HTMLElement>) {
    const w = tile.offsetWidth;
    const x = tile.offsetLeft - el.scrollLeft;
    const inLeft = left && Math.max(0, left - x);
    const inRight = right && Math.max(0, x + w - (view - right));
    const shown = Math.max(0, w - inLeft - inRight);
    const t = inLeft || inRight ? 1 - Math.min(1, shown / Math.max(1, Math.min(w, view - left - right))) : 0;
    const eased = t * t * (3 - 2 * t);
    tile.style.transformOrigin = inLeft > inRight ? "right center" : "left center";
    tile.style.transform = eased > 0.001 ? `scaleX(${1 + EDGE.stretch * eased})` : "";
    tile.style.filter = eased > 0.001 ? `blur(${EDGE.blur * eased}px)` : "";
  }
}

// Drags the strip sideways with the mouse. Touch and trackpads scroll it natively.
function dragToScroll(e: PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  const el = e.currentTarget;
  const startX = e.clientX;
  const startScroll = el.scrollLeft;
  delete el.dataset.dragged;
  const move = (ev: globalThis.PointerEvent) => {
    el.scrollLeft = startScroll - (ev.clientX - startX);
    // Past a few px it's a drag, and the click it ends with doesn't open an image.
    if (Math.abs(ev.clientX - startX) > 4) el.dataset.dragged = "";
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  e.preventDefault();
}

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a className="directory-out" href={href} target="_blank" rel="noreferrer">
      {children}
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <path d="M2.5 7.5 7.5 2.5M3.5 2.5h4v4" />
      </svg>
    </a>
  );
}

// A row, and what it opens to: a strip of images from the launch, then a short
// write-up beside who backed it and where to find it.
function Row({ launch, open, onToggle, onEnter }: { launch: Launch; open: boolean; onToggle: () => void; onEnter: (e: PointerEvent<HTMLLIElement>) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!open) return setZoomed(null);
    const el = strip.current;
    if (!el) return;
    el.scrollLeft = 0;
    const sizes = new ResizeObserver(() => pull(el));
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [open]);

  useEffect(() => {
    if (zoomed === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoomed(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoomed]);

  return (
    <li
      className="directory-row"
      data-open={open ? "" : undefined}
      onPointerEnter={onEnter}
    >
      <button type="button" className="directory-head" aria-expanded={open} onClick={onToggle}>
        <span className="directory-logo" style={{ width: launch.w, height: launch.h }}>
          <img src={launch.logo} alt="" draggable={false} />
        </span>
        <span className="directory-name" style={{ color: open ? undefined : launch.color }}>
          {launch.name}
        </span>
        <span className="directory-type">{launch.type}</span>
        <span className="directory-founder">{launch.founder}</span>
        <span className="directory-backer">{launch.backers[0]}</span>
        <span className="directory-date">{monthLabel(launch.date)}</span>
      </button>

      <div className="directory-fold" inert={!open}>
        <div className="directory-fold-inner">
          {zoomed !== null ? (
            <figure className="directory-zoom" onClick={() => setZoomed(null)}>
              <span className="directory-zoomed" style={{ aspectRatio: TILES[zoomed] }} />
              <figcaption>
                <button type="button" aria-label="Back to all images">
                  <Pill look="label">← Back</Pill>
                </button>
                <span>Image {zoomed + 1}</span>
              </figcaption>
            </figure>
          ) : (
            <div className="directory-strip" ref={strip} onPointerDown={dragToScroll} onScroll={(e) => pull(e.currentTarget)}>
              {TILES.map((ratio, i) => (
                <button
                  key={i}
                  type="button"
                  className="directory-tile"
                  aria-label={`Open image ${i + 1}`}
                  style={{ aspectRatio: ratio }}
                  onClick={() => strip.current?.dataset.dragged === undefined && setZoomed(i)}
                />
              ))}
            </div>
          )}
          <div className="directory-about">
            <p>{launch.blurb}</p>
            <div className="directory-column">
              <Pill look="label">Backed by</Pill>
              <ul>
                {launch.backers.map((backer) => (
                  <li key={backer}>{backer}</li>
                ))}
              </ul>
            </div>
            <div className="directory-column">
              <Pill look="label">Launch</Pill>
              <Out href={launch.link}>{postLabel(launch.link)}</Out>
            </div>
            {launch.website && (
              <div className="directory-column">
                <Pill look="label">Website</Pill>
                <Out href={launch.website}>{siteLabel(launch.website)}</Out>
              </div>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

// The launch directory from hardlaunch.company: a mono table of companies, each
// in its own color. The dotted outline springs to the hovered row, and
// stretches with it when it opens. One row is open at a time.
export function Directory({ items }: { items: Launch[] }) {
  const { outlineRef, moveTo, follow, hide, trackPointer, isShown } = useDotOutline();
  const list = useRef<HTMLUListElement>(null);
  const hovered = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  // Rows opening and closing move the hovered one; the outline keeps to it.
  useEffect(() => {
    if (!list.current) return;
    const sizes = new ResizeObserver(() => {
      if (hovered.current && isShown()) follow(hovered.current);
    });
    sizes.observe(list.current);
    for (const row of list.current.querySelectorAll(".directory-row")) sizes.observe(row);
    return () => sizes.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const enterRow = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    hovered.current = e.currentTarget;
    // Arriving from outside the list: jump to the row rather than slide.
    moveTo(e.currentTarget, !isShown());
  };

  const leaveList = (e: PointerEvent) => {
    if (e.pointerType === "mouse") hide();
  };

  return (
    <div className="directory-box">
      <ul className="directory" ref={list} onPointerMove={trackPointer} onPointerLeave={leaveList}>
        {items.map((launch) => (
          <Row
            key={launch.id}
            launch={launch}
            open={open === launch.id}
            onToggle={() => setOpen((id) => (id === launch.id ? null : launch.id))}
            onEnter={enterRow}
          />
        ))}
        <DotOutline outlineRef={outlineRef} />
      </ul>
    </div>
  );
}
