import type { PointerEvent } from "react";
import type { Launch } from "../../data/companies";
import { playRowHover, playRowHoverOff } from "../../lib/sfx";
import { DotOutline, useDotOutline } from "./DotOutline";
import "./Directory.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (date: string) => {
  const [year, month] = date.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
};

// The launch directory from hardlaunch.company: a mono list of companies, each
// in its own color, with the dotted outline springing to the hovered row.
export function Directory({ items }: { items: Launch[] }) {
  const { outlineRef, moveTo, hide, trackPointer, isShown } = useDotOutline();

  const enterRow = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    // Arriving from outside the list: jump to the row rather than slide.
    moveTo(e.currentTarget, !isShown());
    playRowHover();
  };

  const leaveList = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !isShown()) return;
    hide();
    playRowHoverOff();
  };

  return (
    <ul className="directory" onPointerMove={trackPointer} onPointerLeave={leaveList}>
      {items.map((launch) => (
        <li key={launch.id} className="directory-row" onPointerEnter={enterRow}>
          <a className="directory-head" href={launch.link} target="_blank" rel="noreferrer">
            <span className="directory-logo" style={{ width: launch.w, height: launch.h }}>
              <img src={launch.logo} alt="" draggable={false} />
            </span>
            <span style={{ color: launch.color }}>{launch.name}</span>
            <span className="directory-date">{monthLabel(launch.date)}</span>
          </a>
        </li>
      ))}
      <DotOutline outlineRef={outlineRef} />
    </ul>
  );
}
