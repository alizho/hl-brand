import type { ButtonHTMLAttributes } from "react";
import { onHoverOffSfx, onHoverSfx } from "../../lib/sfx";
import "./Button.css";

// The interactive pill ("ALL LAUNCHES" in the deck): solid brand blue, white
// mono type, the same gloss as the display pills. It presses in when clicked.
export function Button({
  variant = "solid",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid" | "white" }) {
  return (
    <button
      type="button"
      className={`hl-button hl-button-${variant}${className ? ` ${className}` : ""}`}
      onPointerEnter={onHoverSfx}
      onPointerLeave={onHoverOffSfx}
      {...props}
    />
  );
}
