import { useSyncExternalStore, type MouseEvent } from "react";
import { NAV } from "../data/nav";

// A tiny History API router. The guide (everything but the Tools) is one long
// scroll: each tab is a chapter of it with its own URL (/color, /motion, …),
// and the URL follows you as you scroll. Tools are pages of their own.

const listeners = new Set<() => void>();
const readPath = () => location.pathname.replace(/\/+$/, "") || "/";
let current = readPath();
const notify = () => {
  current = readPath();
  listeners.forEach((l) => l());
};

export const CHAPTERS = NAV.filter((n) => !n.external && n.group !== "Tools").map((n) => n.path);
const KNOWN = new Set(NAV.filter((n) => !n.external).map((n) => n.path));
/** Is this path part of the one-scroll guide? Unknown paths fall back to it too. */
export const inGuide = (path: string) => CHAPTERS.includes(path) || !KNOWN.has(path);

export function usePath() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    readPath,
  );
}

// ─── Chapters ────────────────────────────────────────────────────────────

const chapterEl = (path: string) => document.querySelector<HTMLElement>(`[data-chapter="${path}"]`);
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// While a jump is in flight the URL is held at its target (the scroll spy
// stays quiet), and if pictures above it load and push it down, it's put back.
// Any scroll of your own lets go.
let pin: { path: string; anchor?: string; until: number } | null = null;
let pinTimer = 0;
let lastScroll = 0;

const offTarget = (el: HTMLElement) =>
  Math.abs(el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)) > 2;

function release() {
  pin = null;
  clearInterval(pinTimer);
  spy();
}

// The element a jump lands on: a section of the chapter when given its id.
const targetEl = (path: string, anchor?: string) => (anchor && document.getElementById(anchor)) || chapterEl(path);

export function scrollToChapter(path: string, smooth: boolean, anchor?: string) {
  const el = targetEl(path, anchor);
  if (!el) return;
  el.scrollIntoView({ behavior: smooth && !reduceMotion() ? "smooth" : "instant", block: "start" });
  pin = { path, anchor, until: performance.now() + (smooth ? 1600 : 1200) };
  lastScroll = performance.now();
  clearInterval(pinTimer);
  pinTimer = window.setInterval(() => {
    if (!pin) return;
    const now = performance.now();
    const target = targetEl(pin.path, pin.anchor);
    // Only correct once the browser's own smooth scroll has finished.
    if (target && now - lastScroll > 120 && offTarget(target)) target.scrollIntoView({ behavior: "instant", block: "start" });
    if (now > pin.until) release();
  }, 100);
}

// The chapter you're reading is the last one whose top has passed a line a
// quarter of the way down the screen.
function spy() {
  if (pin || !inGuide(current)) return;
  const line = window.innerHeight * 0.25;
  let active = CHAPTERS[0];
  for (const path of CHAPTERS) {
    const el = chapterEl(path);
    if (el && el.getBoundingClientRect().top <= line) active = path;
  }
  if (active !== current && chapterEl(active)) {
    history.replaceState(null, "", active);
    notify();
  }
}

let spyFrame = 0;
window.addEventListener(
  "scroll",
  () => {
    lastScroll = performance.now();
    if (spyFrame) return;
    spyFrame = requestAnimationFrame(() => {
      spyFrame = 0;
      spy();
    });
  },
  { passive: true },
);
// Taking hold of the scroll yourself ends a jump.
for (const type of ["wheel", "touchstart", "keydown"] as const) {
  window.addEventListener(type, () => pin && release(), { passive: true });
}

// ─── Navigation ──────────────────────────────────────────────────────────

window.addEventListener("popstate", () => {
  const from = current;
  notify();
  // Moving within the guide scrolls; switching between the guide and a tool
  // remounts, and the guide finds its chapter when it mounts.
  if (inGuide(from) && inGuide(current)) scrollToChapter(current, true, location.hash.slice(1) || undefined);
  else if (!inGuide(current)) window.scrollTo({ top: 0 });
});

/** Go to a path, or to a section of it with `/path#section-id`. */
export function navigate(href: string) {
  const from = current;
  const [to, anchor] = href.split("#");
  if (href !== location.pathname + location.hash) history.pushState(null, "", href);
  notify();
  if (inGuide(from) && inGuide(to)) scrollToChapter(to, true, anchor);
  else if (!inGuide(to)) window.scrollTo({ top: 0 });
}

/** onClick for internal links: plain clicks route in place, modified clicks open normally. */
export function routeClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = e.currentTarget.getAttribute("href");
  if (!href?.startsWith("/")) return;
  e.preventDefault();
  navigate(href);
}
