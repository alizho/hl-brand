import { useSyncExternalStore } from "react";

// The 12-column overlay. Shift+G toggles it anywhere on the site; the Layout
// page's button uses the same switch. It stays on across pages until toggled.
const listeners = new Set<() => void>();
const isOn = () => document.documentElement.hasAttribute("data-grid");

export function setGrid(on: boolean) {
  document.documentElement.toggleAttribute("data-grid", on);
  listeners.forEach((l) => l());
}

export function toggleGrid() {
  setGrid(!isOn());
}

export function useGrid() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    isOn,
    () => false,
  );
}

export function initGridShortcut() {
  window.addEventListener("keydown", (e) => {
    if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || e.code !== "KeyG") return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    toggleGrid();
  });
}
