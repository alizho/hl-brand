import { Fragment, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { NAV, type NavItem } from "../data/nav";
import { routeClick, usePath } from "../lib/router";
import { playRowHover } from "../lib/sfx";
import { DotOutline, useDotOutline } from "./kit/DotOutline";

// The tabs down the left. The current page wears the directory's dotted
// outline; hovering another tab springs the outline over to it, and leaving
// the list sends it home again.
export function Sidebar() {
  const path = usePath();
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  // Tabs with sections whose chevron was toggled; the current tab is open by default.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const { outlineRef, moveTo, follow, trackPointer } = useDotOutline();
  const placed = useRef(false);
  // The row the outline is on: the hovered one, else the current page's.
  const target = useRef<HTMLElement | null>(null);

  const activeRow = () => list.current?.querySelector<HTMLElement>('[aria-current="page"]')?.closest<HTMLElement>(".sidebar-row") ?? null;

  // Sit on the current page. The first time, jump; after that, spring.
  useLayoutEffect(() => {
    const row = activeRow();
    if (!row) return;
    target.current = row;
    moveTo(row, !placed.current);
    placed.current = true;
    setOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  // Fonts loading, the window resizing or a section list folding open can move
  // or resize the rows; the outline keeps to its row, growing with it.
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const row = target.current?.isConnected ? target.current : activeRow();
      if (row) follow(row);
    });
    if (list.current) ro.observe(list.current);
    document.fonts?.ready.then(() => {
      const row = activeRow();
      if (row) moveTo(row, true);
    });
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isOpen = (item: NavItem) => toggled[item.path] ?? path === item.path;

  // A tab with sections toggles them. Opening it also goes to the page;
  // closing it stays put. Modified clicks open the page as usual.
  const toggleRow = (e: MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const opening = !isOpen(item);
    setToggled((t) => ({ ...t, [item.path]: opening }));
    if (opening) routeClick(e);
    else e.preventDefault();
  };

  const enter = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    target.current = e.currentTarget;
    moveTo(e.currentTarget);
    playRowHover();
  };

  const leave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const row = activeRow();
    target.current = row;
    if (row) moveTo(row);
  };

  let group = "";
  return (
    <aside className="sidebar" data-open={open ? "" : undefined}>
      <div className="sidebar-top">
        <a href="/" onClick={routeClick} className="sidebar-mark" aria-label="Hard Launch brand guidelines, overview">
          <img src="/brand/logo/symbol-edged.svg" alt="" draggable={false} />
        </a>
        <div className="sidebar-title">
          <span>Brand</span>
          <span>Guidelines</span>
        </div>
        <button type="button" className="sidebar-menu" aria-expanded={open} aria-controls="sidebar-nav" onClick={() => setOpen((v) => !v)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav id="sidebar-nav" className="sidebar-nav" aria-label="Sections">
        <ul ref={list} onPointerMove={trackPointer} onPointerLeave={leave}>
          {NAV.map((item) => {
            const header = item.group !== group;
            group = item.group;
            return (
              <Fragment key={item.path}>
                {header && <li className="sidebar-group" aria-hidden="true">{item.group}</li>}
                <li className={`sidebar-row${item.sections ? " sidebar-row-parent" : ""}`} onPointerEnter={enter}>
                  <div className="sidebar-row-head">
                    <a
                      href={item.path}
                      onClick={item.sections ? (e) => toggleRow(e, item) : item.external ? undefined : routeClick}
                      aria-current={path === item.path ? "page" : undefined}
                      aria-expanded={item.sections ? isOpen(item) : undefined}
                      aria-controls={item.sections ? `sidebar-sub-${item.path.slice(1)}` : undefined}
                    >
                      {item.label}
                      {item.sections && <span className="sidebar-chevron" aria-hidden="true" />}
                    </a>
                  </div>
                  {item.sections && (
                    <SubSections
                      item={item}
                      expanded={isOpen(item)}
                      current={path === item.path}
                      onPick={() => setOpen(false)}
                    />
                  )}
                </li>
              </Fragment>
            );
          })}
          <DotOutline outlineRef={outlineRef} className="sidebar-outline" />
        </ul>
      </nav>

      <div className="sidebar-foot">
        <div className="sidebar-foot-text">
          <a href="https://www.hardlaunch.company" target="_blank" rel="noreferrer">hardlaunch.company</a>
          <span>V1.0 · Dec 2026</span>
        </div>
      </div>
    </aside>
  );
}

// A tab's own sections, folded under it inside its row, so the outline wraps
// them too. The one you're reading is lit while
// you're on that tab.
function SubSections({ item, expanded, current, onPick }: { item: NavItem; expanded: boolean; current: boolean; onPick: () => void }) {
  const sections = item.sections ?? [];
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!current || !expanded) return setActive(null);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.25;
      let hit: string | null = null;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) hit = s.id;
      }
      setActive(hit ?? sections[0]?.id ?? null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, expanded]);

  return (
    <div className="sidebar-sub" data-expanded={expanded ? "" : undefined} id={`sidebar-sub-${item.path.slice(1)}`}>
      <div className="sidebar-sub-inner">
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`${item.path}#${s.id}`}
                tabIndex={expanded ? undefined : -1}
                aria-current={active === s.id ? "location" : undefined}
                onClick={(e) => {
                  routeClick(e);
                  onPick();
                }}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
