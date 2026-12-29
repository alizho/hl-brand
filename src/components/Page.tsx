import { useState, type ReactNode } from "react";
import { NAV } from "../data/nav";
import { routeClick, usePath } from "../lib/router";
import { CodeBlock } from "./CodeBlock";

// The page title: the tab's name in Allo, nothing behind it.
export function Divider({ title }: { title: string }) {
  return (
    <header className="divider" data-reveal>
      <h1 className="divider-title">{title}</h1>
    </header>
  );
}

// A titled block. The title and notes sit in a narrow left column (like the
// deck's slide titles at x=280), the content takes the rest.
export function Section({
  title,
  notes,
  children,
  id,
  wide,
}: {
  title: string;
  notes?: ReactNode;
  children: ReactNode;
  id?: string;
  wide?: boolean;
}) {
  return (
    <section className={`section${wide ? " section-wide" : ""}`} id={id} data-reveal>
      <div className="section-side">
        <h2 className="section-title">{title}</h2>
        {notes && <div className="section-notes">{notes}</div>}
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="caption">{children}</span>;
}

// A live preview with its source a click away.
export function Demo({
  children,
  code,
  tone = "paper",
  height,
  label,
  center = true,
}: {
  children: ReactNode;
  code?: { title: string; code: string }[];
  tone?: "paper" | "plain" | "blue" | "sky" | "none";
  height?: number;
  label?: string;
  center?: boolean;
}) {
  const [tab, setTab] = useState(-1);
  return (
    <div className="demo">
      {(code || label) && (
        <div className="demo-tabs" role={code ? "tablist" : undefined}>
          {label && <span className="mono-label demo-label">{label}</span>}
          {code && (
            <button type="button" role="tab" aria-selected={tab === -1} onClick={() => setTab(-1)}>
              Preview
            </button>
          )}
          {code?.map((c, i) => (
            <button key={c.title} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}>
              {c.title}
            </button>
          ))}
        </div>
      )}
      {tab === -1 || !code ? (
        <div className={`demo-stage demo-${tone}${center ? " demo-center" : ""}`} style={height ? { minHeight: height } : undefined}>
          {children}
        </div>
      ) : (
        <CodeBlock code={code[tab].code} title={code[tab].title} maxHeight={520} />
      )}
    </div>
  );
}

// Previous / next at the bottom of every page, in the directory's mono.
export function PageFooter() {
  const path = usePath();
  const i = NAV.findIndex((n) => n.path === path);
  const prev = NAV[i - 1];
  const next = NAV[i + 1];
  return (
    <footer className="page-footer">
      {prev ? (
        <a href={prev.path} onClick={routeClick} className="page-footer-link">
          <span className="caption">Previous</span>
          <span>{prev.label}</span>
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a href={next.path} onClick={routeClick} className="page-footer-link page-footer-next">
          <span className="caption">Next</span>
          <span>{next.label}</span>
        </a>
      )}
    </footer>
  );
}
