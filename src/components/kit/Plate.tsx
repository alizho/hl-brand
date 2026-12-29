import type { CSSProperties, ReactNode } from "react";
import "./Plate.css";

// Words pressed into whatever they're printed on. The letters are filled with a
// darker shade of the surface, and a soft white highlight from just below
// leaves their top edges shadowed. Pass that shade as `color`.
export function Deboss({ color = "#a8a8a8", size, children }: { color?: string; size?: number; children: ReactNode }) {
  return (
    <span className="deboss" style={{ "--deboss": color, fontSize: size } as CSSProperties}>
      {children}
    </span>
  );
}

// The white plate that labels work without a frame of its own: a pressed pill,
// then the year debossed straight into the plate.
export function Plate({ children }: { children: ReactNode }) {
  return <span className="plate">{children}</span>;
}
