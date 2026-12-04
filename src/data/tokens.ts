// Every color in the brand, straight from the Figma variables in the brand deck
// (Hard Launch Brand → deck v1 → 17 Color / Scales). Steps run light to dark.
export const base = {
  paper: "#FAFFF6",
  white: "#FFFFFF",
  brand: "#00AFFF",
  sky: "#8CDBFF",
};

export const scales = {
  gray: ["#FAFFF6", "#FFFFFF", "#F0F5EE", "#DFE6DE", "#C8D0CA", "#A6ADAB", "#767B7D"],
  blue: ["#E6F7FF", "#ABE5FF", "#81D7FF", "#00AFFF", "#0086C4", "#006C9D", "#044461"],
  pink: ["#FFE7FB", "#FFCDF6", "#FFB6F2", "#FF98EC", "#FF60E2", "#DF00B6", "#B00090"],
  yellow: ["#FBFFEB", "#F9FFDF", "#F1FFB8", "#E6FF83", "#D7FF39", "#B3E000", "#82A300"],
  teal: ["#F0FFF6", "#E2FFEE", "#C8FFE0", "#98FFC4", "#2FFF89", "#00D75D", "#00A648"],
  purple: ["#F1F0FF", "#DFDCFF", "#C5C1FF", "#9F98FF", "#5D51FF", "#0D00BC", "#08007E"],
  amber: ["#FFEEDC", "#FFE0C0", "#FFCF9C", "#FFB25F", "#FF8400", "#CC6900", "#9A4F00"],
  red: ["#FFE7E7", "#FFCACA", "#FF8D8D", "#FF5151", "#E10000", "#A90000", "#840000"],
} as const;

export type ScaleName = keyof typeof scales;

// Token names as they appear in Figma. Gray's first two are the backgrounds.
export const stepNames = (scale: ScaleName) =>
  scale === "gray"
    ? ["base/paper", "base/white", "gray/100", "gray/200", "gray/300", "gray/400", "gray/500"]
    : [100, 200, 300, 400, 500, 600, 700].map((n) => `${scale}/${n}`);

// The five colors that make up the main palette slide.
export const mainPalette = [
  { name: "White", token: "base/white", hex: "#FFFFFF", role: "Cards, the clouds, type on blue" },
  { name: "Paper", token: "base/paper", hex: "#FAFFF6", role: "Page background. A faint green-white, never pure grey" },
  { name: "Hard Launch Blue", token: "blue/400", hex: "#00AFFF", role: "The brand. Sky, type, outlines, buttons" },
  { name: "Sky", token: "blue/200", hex: "#ABE5FF", role: "Soft fills, flat logo tiles, the far end of gradients" },
  { name: "Pink", token: "pink/400", hex: "#FF98EC", role: "Accent. The holographic edge of a gradient" },
  { name: "Lime", token: "yellow/400", hex: "#E6FF83", role: "Accent. Riso overprint, stickers" },
];

// The motion the site is built on (hard-launch/src/styles.css + lib/).
export const easings = {
  "ease-out": "cubic-bezier(0.22, 1, 0.36, 1)",
  "ease-shine": "cubic-bezier(0.65, 0, 0.2, 1)",
  "ease-spring":
    "linear(0, 0.18 5%, 0.56 12%, 0.92 20%, 1.12 28%, 1.16 33%, 1.13 40%, 1.03 52%, 0.98 62%, 0.99 78%, 1)",
  "ease-pop":
    "linear(0, 0.22 6%, 0.6 14%, 0.9 23%, 1.03 31%, 1.05 36%, 1.035 45%, 1.005 60%, 0.998 75%, 1)",
};

export const fonts = {
  display: '"Hardlaunch", "Allo", system-ui, sans-serif',
  sans: '"Allo", system-ui, sans-serif',
  mono: '"Repro Mono", ui-monospace, monospace',
};

export function tokensCss() {
  const lines = [":root {", "  /* Base */"];
  lines.push(`  --hl-paper: ${base.paper};`, `  --hl-white: ${base.white};`, `  --hl-brand: ${base.brand};`, `  --hl-sky: ${base.sky};`);
  for (const [name, steps] of Object.entries(scales)) {
    if (name === "gray") continue;
    lines.push(`  /* ${name} */`);
    steps.forEach((hex, i) => lines.push(`  --hl-${name}-${(i + 1) * 100}: ${hex};`));
  }
  lines.push("  /* gray */");
  scales.gray.slice(2).forEach((hex, i) => lines.push(`  --hl-gray-${(i + 1) * 100}: ${hex};`));
  lines.push("  /* Type */");
  for (const [k, v] of Object.entries(fonts)) lines.push(`  --hl-font-${k}: ${v};`);
  lines.push("  /* Motion */");
  for (const [k, v] of Object.entries(easings)) lines.push(`  --hl-${k}: ${v};`);
  lines.push("}");
  return lines.join("\n") + "\n";
}

export function tokensJson() {
  const scaleObj = Object.fromEntries(
    Object.entries(scales).map(([name, steps]) => [
      name,
      Object.fromEntries(steps.map((hex, i) => [stepNames(name as ScaleName)[i].split("/")[1], hex])),
    ]),
  );
  return JSON.stringify({ base, scales: scaleObj, fonts, easings }, null, 2) + "\n";
}
