import type { CSSProperties, ReactNode } from "react";
import "./Pill.css";

// Glossy mono pills. They label things: a company, a year, a category, a role.
// Each tone pairs a light fill with a deeper ink from the same hue, and the
// shading is a richer shade of the fill itself.
export const PILL_TONES = {
  white: { fill: "#FFFFFF", ink: "#A0A0A0" },
  gray: { fill: "#ECECEC", ink: "#3D3D3D" },
  sky: { fill: "#DFF4FF", ink: "#00AFFF" },
  blue: { fill: "#82D7FF", ink: "#0089C8" },
  pink: { fill: "#FFCDF6", ink: "#FF60E2" },
  rose: { fill: "#FFD6DE", ink: "#FF607E" },
  yellow: { fill: "#FFFC78", ink: "#B7B300" },
  green: { fill: "#D7FFB1", ink: "#62CA00" },
  leaf: { fill: "#D3F5C0", ink: "#296D07" },
  purple: { fill: "#DFDCFF", ink: "#5D51FF" },
  amber: { fill: "#FFE0C0", ink: "#FF8400" },
} as const;

export type PillTone = keyof typeof PILL_TONES;

export type PillProps = {
  tone?: PillTone;
  /** Any one color instead of a tone: the ink, on a fill of 26% of it in white. */
  color?: string;
  /** gloss sits on the page. pressed is set into a frame or a plate. label is
      the small pale one over a column. */
  look?: "gloss" | "pressed" | "label";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
};

export function Pill({ tone, color, look = "gloss", size = "md", children }: PillProps) {
  const { fill, ink } = color ? { fill: `color-mix(in srgb, ${color} 26%, #fff)`, ink: color } : PILL_TONES[tone ?? (look === "label" ? "sky" : "blue")];
  return (
    <span className={`pill pill-${look} pill-${size}`} style={{ "--pill": fill, "--pill-ink": ink } as CSSProperties}>
      {children}
    </span>
  );
}
