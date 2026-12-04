import { useEffect } from "react";

// The site's entrance (hard-launch Launches.tsx and Footer.tsx): elements fade
// in as they scroll into view, starting blurred and a little low. Things that
// arrive together go one after another, STAGGER ms apart.
const STAGGER = 80;
const INSET = 8; // % of the screen's height an element must clear before it shows

export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])")];
    if (!items.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let arrived = 0;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !(target instanceof HTMLElement)) continue;
          observer.unobserve(target);
          target.style.setProperty("--delay", `${Math.min(arrived++, 6) * STAGGER}ms`);
          target.dataset.shown = "";
        }
      },
      { rootMargin: `0px 0px -${INSET}% 0px` },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
