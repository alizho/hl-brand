import type { ReactNode } from "react";
import { Pill, type PillProps } from "./Pill";
import { Deboss, Plate } from "./Plate";
import "./MediaFrame.css";

// The frame each kind of work sits in. Pick it by what the work is:
//   video     a chunky screen, labelled on its chin
//   site      a browser window, labelled in its bar
//   zine      an open booklet on a gray board, under a plate
//   polaroid  a print with rounded corners, labelled on its chin
//   merch     a cut-out with no box at all, under a plate
//   cover     a soft gray frame with a caption strip (posts)
//   thin      the same frame, an even ring and no caption (lists of posts)
export type FrameKind = "video" | "site" | "zine" | "polaroid" | "merch" | "cover" | "thin";
export type FrameLabel = { name: string; year: string; tone?: PillProps["tone"]; color?: string };

// The year is pressed into each surface in a darker shade of it.
const YEAR = { video: "#a3a3a3", site: "#0089c8", polaroid: "#a8a8a8", plate: "#a8a8a8" };

export function MediaFrame({ kind, label, caption, children }: { kind: FrameKind; label?: FrameLabel; caption?: string; children: ReactNode }) {
  const plated = kind === "zine" || kind === "merch";
  const tag = label && (
    <>
      <Pill look="pressed" size="md" tone={label.tone} color={label.color}>
        {label.name}
      </Pill>
      <Deboss color={YEAR[kind as keyof typeof YEAR] ?? YEAR.plate}>{label.year}</Deboss>
    </>
  );
  return (
    <div className={`media media-${kind}`}>
      {plated && tag && <Plate>{tag}</Plate>}
      <div className="media-frame">
        {(kind === "video" || kind === "site") && <img className="media-art" src={`/brand/frames/${kind}.webp`} alt="" draggable={false} />}
        <div className="media-screen">{children}</div>
        {!plated && tag && <div className="media-tags">{tag}</div>}
        {kind === "cover" && caption && (
          <div className="media-caption">
            <Deboss color="rgb(0 0 0 / 0.36)" size={12}>
              {caption}
            </Deboss>
          </div>
        )}
      </div>
    </div>
  );
}
