import type { CSSProperties, ReactNode } from "react";
import "./Pill.css";

// Glossy mono pills from the deck (24 Icons / Pills). "Display" pills label
// things: a company, a year, a category. Each tone pairs a light fill with a
// deeper ink from the same scale; the inner shadows give the gashapon gloss.
export const PILL_TONES = {
  white: { fill: "#FFFFFF", ink: "#A0A0A0" },
  blue: { fill: "#82D7FF", ink: "#0089C8" },
  pink: { fill: "#FFCDF6", ink: "#FF60E2" },
  yellow: { fill: "#FFFC78", ink: "#B7B300" },
  green: { fill: "#D7FFB1", ink: "#62CA00" },
  purple: { fill: "#DFDCFF", ink: "#5D51FF" },
  amber: { fill: "#FFE0C0", ink: "#FF8400" },
} as const;

export type PillTone = keyof typeof PILL_TONES;

export function Pill({ tone = "blue", size = "md", children }: { tone?: PillTone; size?: "sm" | "md" | "lg"; children: ReactNode }) {
  const { fill, ink } = PILL_TONES[tone];
  return (
    <span className={`pill pill-${size}`} style={{ "--pill-fill": fill, "--pill-ink": ink } as CSSProperties}>
      {children}
    </span>
  );
}
