import { useEffect, useState, type CSSProperties } from "react";
import soundOnIcon from "../../assets/sfx/soundon.svg";
import soundOffIcon from "../../assets/sfx/soundoff.svg";
import { onHoverSfx, setSoundOn } from "../../lib/sfx";
import { settle, track } from "./IconButton";
import "./IconButton.css";
import "./SoundToggle.css";

// The site's sound switch. Shares the icon buttons' hover parallax; the two
// icons swap with a small spring. Starts off here, so browsing is quiet.
export function SoundToggle({ size = 32, initial = false }: { size?: number; initial?: boolean }) {
  const [on, setOn] = useState(initial);

  useEffect(() => {
    setSoundOn(on);
  }, [on]);

  return (
    <button
      type="button"
      className="icon-button sound-toggle"
      aria-label="Sound effects"
      aria-pressed={on}
      style={{ "--size": `${size}px` } as CSSProperties}
      onClick={() => setOn((v) => !v)}
      onPointerEnter={onHoverSfx}
      onPointerMove={track}
      onPointerLeave={settle}
    >
      <img className={`sound-icon${on ? " is-active" : ""}`} src={soundOnIcon} alt="" draggable={false} />
      <img className={`sound-icon${on ? "" : " is-active"}`} src={soundOffIcon} alt="" draggable={false} />
    </button>
  );
}
