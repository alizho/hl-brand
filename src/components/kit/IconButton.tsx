import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, PointerEvent } from "react";
import { onHoverOffSfx, onHoverSfx } from "../../lib/sfx";
import "./IconButton.css";

// The 3D icon buttons from the site (socials, sound, scroll arrow). On hover the
// icon drifts toward the cursor and tilts to face it; on leave it springs back.
// Ported from hard-launch/src/components/Socials.tsx.
const SHIFT = 5; // most it moves, in px
const TILT = 14; // most it tilts, in degrees

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function track(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || reducedMotion()) return;
  const el = e.currentTarget;
  // Measured from the offset parent and offsets, which ignore the button's
  // own movement, so the parallax doesn't feed back into itself.
  const parent = (el.offsetParent ?? document.body).getBoundingClientRect();
  const halfW = el.offsetWidth / 2;
  const halfH = el.offsetHeight / 2;
  const nx = Math.max(-1, Math.min(1, (e.clientX - (parent.left + el.offsetLeft + halfW)) / halfW));
  const ny = Math.max(-1, Math.min(1, (e.clientY - (parent.top + el.offsetTop + halfH)) / halfH));
  el.dataset.tracking = "";
  el.style.setProperty("--tx", `${nx * SHIFT}px`);
  el.style.setProperty("--ty", `${ny * SHIFT}px`);
  el.style.setProperty("--rx", `${-ny * TILT}deg`);
  el.style.setProperty("--ry", `${nx * TILT}deg`);
}

export function settle(e: PointerEvent<HTMLElement>) {
  onHoverOffSfx(e);
  const el = e.currentTarget;
  delete el.dataset.tracking;
  for (const prop of ["--tx", "--ty", "--rx", "--ry"]) el.style.removeProperty(prop);
}

type Common = { icon: string; size?: number; label: string };

export function IconButton({
  icon,
  size = 40,
  label,
  href,
  ...props
}: Common & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>))) {
  const shared = {
    className: "icon-button",
    "aria-label": label,
    style: { "--size": `${size}px` } as CSSProperties,
    onPointerEnter: onHoverSfx,
    onPointerMove: track,
    onPointerLeave: settle,
  };
  const img = <img src={icon} alt="" draggable={false} />;
  if (href !== undefined) {
    const external = href.startsWith("http");
    return (
      <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} {...shared} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {img}
      </a>
    );
  }
  return (
    <button type="button" {...shared} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {img}
    </button>
  );
}
