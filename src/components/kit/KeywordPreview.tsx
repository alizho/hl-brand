import { Fragment, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { onHoverSfx } from "../../lib/sfx";
import "./KeywordPreview.css";

// The site's tagline: underlined keywords that each reveal an example image.
// There's one shared preview. It pops in under the first word you hover,
// slides between words while it's open, and closes quickly when you leave.
export type Keyword = { word: string; image: string; ratio?: number };

export function KeywordPreview({ before, keywords, after }: { before: string; keywords: Keyword[]; after?: string }) {
  const wrap = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, ratio: 0.62 });
  const [instant, setInstant] = useState(false);

  const show = (i: number) => (e: PointerEvent<HTMLElement> | React.FocusEvent<HTMLElement>) => {
    const host = wrap.current;
    if (!host) return;
    const box = e.currentTarget.getBoundingClientRect();
    const base = host.getBoundingClientRect();
    // Arriving from nothing: jump into place, then pop. Already open: slide.
    setInstant(active === null);
    setPos({ x: box.left - base.left + box.width / 2, y: box.bottom - base.top, ratio: keywords[i].ratio ?? 0.62 });
    setActive(i);
    if ("pointerType" in e) onHoverSfx(e);
  };

  return (
    <p className="keyword-line" ref={wrap} onPointerLeave={() => setActive(null)}>
      {before}{" "}
      {keywords.map((k, i) => (
        <Fragment key={k.word}>
          <span className="keyword" tabIndex={0} onPointerEnter={show(i)} onFocus={show(i)} onBlur={() => setActive(null)}>
            {k.word}
            <span className="keyword-underline" aria-hidden="true" />
          </span>
          {i < keywords.length - 2 ? ", " : i === keywords.length - 2 ? ", and " : ""}
        </Fragment>
      ))}
      {after ? ` ${after}` : ""}
      <span
        className="example-preview"
        data-open={active !== null ? "" : undefined}
        data-instant={instant ? "" : undefined}
        style={{ "--x": `${pos.x}px`, "--y": `${pos.y}px`, "--ratio": pos.ratio } as CSSProperties}
        aria-hidden="true"
      >
        <span className="example-pop">
          {keywords.map((k, i) => (
            <img key={k.word} src={k.image} alt="" data-active={active === i ? "" : undefined} draggable={false} />
          ))}
        </span>
      </span>
    </p>
  );
}
