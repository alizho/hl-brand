import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { NAV } from "../data/nav";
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
  const { outlineRef, moveTo, trackPointer } = useDotOutline();
  const placed = useRef(false);

  const activeRow = () => list.current?.querySelector<HTMLElement>('[aria-current="page"]')?.parentElement ?? null;

  // Sit on the current page. The first time, jump; after that, spring.
  useLayoutEffect(() => {
    const row = activeRow();
    if (!row) return;
    moveTo(row, !placed.current);
    placed.current = true;
    setOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  // Fonts loading or the window resizing can move the rows.
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const row = activeRow();
      if (row) moveTo(row, true);
    });
    if (list.current) ro.observe(list.current);
    document.fonts?.ready.then(() => {
      const row = activeRow();
      if (row) moveTo(row, true);
    });
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enter = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    moveTo(e.currentTarget);
    playRowHover();
  };

  const leave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const row = activeRow();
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
                <li className="sidebar-row" onPointerEnter={enter}>
                  <a href={item.path} onClick={item.external ? undefined : routeClick} aria-current={path === item.path ? "page" : undefined}>
                    {item.label}
                  </a>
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
