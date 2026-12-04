import { useSyncExternalStore } from "react";

// The risograph look, from hard-launch/src/lib/riso.ts: a halftone screen over
// the sky (drawn by the sky shader, see SkyShader.tsx), paper grain over the
// sky, and the same grain cut out of the logo and icons. Text is never touched.
//
// Here the settings live in memory only: the Treatment page's playground
// changes them live for every shader on screen.
export type RisoSettings = {
  enabled: boolean;
  halftone: number; // 0 leaves the clouds smooth, 1 turns them fully into dots
  cell: number; // distance between dots, in CSS px
  angle: number; // screen angle, in degrees
  softness: number; // 0 is crisp dots, 1 is blurry ones
  density: number; // how solid the blue prints; below 1 lets paper show between dots
  grain: number; // paper specks over the sky
  grainSize: number; // size of one speck, in CSS px
  assetGrain: number; // specks missing from the logo and icons
};

export type RisoSliderKey = Exclude<keyof RisoSettings, "enabled" | "assetGrain">;

// The controls for tuning it: the same sliders as the site's hidden RisoPanel
// (hard-launch/src/components/RisoPanel.tsx). Used by Treatment and Launch Reel.
export const RISO_SLIDERS: { key: RisoSliderKey; label: string; min: number; max: number; step: number; unit?: string }[] = [
  { key: "halftone", label: "Halftone", min: 0, max: 1, step: 0.01 },
  { key: "cell", label: "Dot spacing", min: 2, max: 24, step: 0.5, unit: "px" },
  { key: "angle", label: "Screen angle", min: 0, max: 90, step: 1, unit: "°" },
  { key: "softness", label: "Dot softness", min: 0, max: 1, step: 0.01 },
  { key: "density", label: "Sky ink", min: 0.5, max: 1, step: 0.01 },
  { key: "grain", label: "Paper grain", min: 0, max: 0.4, step: 0.01 },
  { key: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.1, unit: "px" },
];

// The look every visitor of hardlaunch.company gets.
export const RISO_DEFAULTS: RisoSettings = {
  enabled: true,
  halftone: 0.55,
  cell: 3,
  angle: 27,
  softness: 0.37,
  density: 1,
  grain: 0.06,
  grainSize: 0.9,
  assetGrain: 0,
};

const TILE = 256; // specks per side of the repeating grain tile

let settings = RISO_DEFAULTS;
const listeners = new Set<() => void>();

// Two tiles from the same noise: white specks to lay over the sky, and solid
// ink with the same specks missing, used as a mask on the logo and icons.
function makeTiles() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TILE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const paper = context.createImageData(TILE, TILE);
  const ink = context.createImageData(TILE, TILE);
  for (let i = 0; i < TILE * TILE; i++) {
    const speck = Math.max(0, Math.random() * 2 - 1);
    paper.data.set([255, 255, 255, speck * 255], i * 4);
    ink.data.set([0, 0, 0, (1 - speck) * 255], i * 4);
  }
  const url = (image: ImageData) => {
    context.putImageData(image, 0, 0);
    return `url(${canvas.toDataURL()})`;
  };
  return { paper: url(paper), ink: url(ink) };
}

let tiles: ReturnType<typeof makeTiles> | undefined;

function apply() {
  const root = document.documentElement;
  if (!settings.enabled) {
    delete root.dataset.riso;
    return;
  }
  tiles ??= makeTiles();
  root.dataset.riso = settings.assetGrain > 0 ? "assets" : "";
  root.style.setProperty("--riso-paper-tile", tiles?.paper ?? "none");
  root.style.setProperty("--riso-ink-tile", tiles?.ink ?? "none");
  root.style.setProperty("--riso-tile-size", `${TILE * settings.grainSize}px`);
  root.style.setProperty("--riso-grain", String(settings.grain));
  root.style.setProperty("--riso-asset-solid", String(1 - settings.assetGrain));
}

export function initRiso() {
  apply();
}

export function getRiso() {
  return settings;
}

export function setRiso(patch: Partial<RisoSettings>) {
  settings = { ...settings, ...patch };
  apply();
  listeners.forEach((listener) => listener());
}

export function subscribeRiso(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useRiso() {
  return useSyncExternalStore(subscribeRiso, getRiso);
}
