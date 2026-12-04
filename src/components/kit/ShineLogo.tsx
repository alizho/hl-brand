import { useEffect, useRef, type CSSProperties } from "react";
import { shineLogo } from "../../lib/shine";
import { onHoverOffSfx, onHoverSfx } from "../../lib/sfx";
import "./ShineLogo.css";

// The 3D wordmark with the holographic light that crosses it on click (and
// once on load). The light is two soft bands masked to the logo's shape and
// blended with soft-light, so the logo's own shading shows through.
export function ShineLogo({
  src = "/brand/logo/wordmark-3d.svg",
  width = 264,
  ratio = 264 / 112.54,
  shineOnMount = true,
  label = "Hard Launch",
}: {
  src?: string;
  width?: number | string;
  ratio?: number;
  shineOnMount?: boolean;
  label?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!shineOnMount || !ref.current) return;
    const running = shineLogo(500, ref.current);
    return () => running.forEach((a) => a.cancel());
  }, [shineOnMount]);

  return (
    <button
      ref={ref}
      type="button"
      className="shine-logo"
      aria-label={`${label}. Click to replay the shine`}
      style={{ width, aspectRatio: String(ratio), "--logo-src": `url("${src}")` } as CSSProperties}
      onClick={() => ref.current && shineLogo(0, ref.current)}
      onPointerEnter={onHoverSfx}
      onPointerLeave={onHoverOffSfx}
    >
      <img src={src} alt="" draggable={false} />
      <span className="logo-shine" aria-hidden="true">
        <span />
        <span />
      </span>
    </button>
  );
}
