import { useLayoutEffect, useRef, useState } from "react";
import "./NavMenu.css";

// The site's menu: three colored icons, and one glossy pill for all of them. It
// rests on the current page and slides to whichever item you point at, with
// that item's name debossed into it.
export type NavMenuItem = { icon: string; label: string; href?: string };

const ROW = 53; // px per item; also --row in NavMenu.css

export function NavMenu({ items, initial = 0 }: { items: NavMenuItem[]; initial?: number }) {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(initial);
  const [hovered, setHovered] = useState<number | null>(null);
  const [widths, setWidths] = useState<number[]>([]);
  const at = hovered ?? current;

  // The pill is as wide as the label it's behind.
  useLayoutEffect(() => {
    const measure = () => setWidths([...(nav.current?.querySelectorAll<HTMLElement>(".nav-menu-label") ?? [])].map((el) => el.offsetWidth));
    measure();
    document.fonts?.ready.then(measure);
  }, []);

  return (
    <nav className="nav-menu" ref={nav} aria-label="Menu" onPointerLeave={() => setHovered(null)}>
      <span className="nav-menu-pill" aria-hidden="true" style={{ width: 84 + (widths[at] ?? 0), transform: `translateY(${at * ROW}px)` }} />
      {items.map((item, i) => (
        <button
          key={item.label}
          type="button"
          className="nav-menu-item"
          data-on={i === at ? "" : undefined}
          aria-current={i === current ? "page" : undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
          onClick={() => setCurrent(i)}
        >
          <img src={item.icon} alt="" draggable={false} />
          <span className="nav-menu-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
