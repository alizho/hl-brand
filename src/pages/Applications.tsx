import { useRef, useState } from "react";
import { Divider, Section } from "../components/Page";

type Shot = { src: string; caption: string; wide?: boolean };

const GROUPS: { title: string; notes: string; shots: Shot[]; cols?: number }[] = [
  {
    title: "Website",
    notes: "hardlaunch.company. The hero is the sky shader with company balloons orbiting the logo; scrolling down, the sky clears to the directory.",
    shots: [
      { src: "/brand/applications/website-hero.png", caption: "Hero · sky, balloons, tagline" },
      { src: "/brand/applications/website-directory.png", caption: "Directory · dotted selection" },
    ],
  },
  {
    title: "Socials",
    notes: "The 3D symbol as the avatar on a blue tile; the header is the sky with company logos floating in it.",
    shots: [
      { src: "/brand/applications/social-x.png", caption: "X profile" },
      { src: "/brand/applications/social-linkedin.png", caption: "LinkedIn page" },
    ],
  },
  {
    title: "Decks",
    notes: "Covers go on the sky with the 3D wordmark. Inside, slides are paper with small blue type, the HL mark top left, and pills for tags.",
    shots: [
      { src: "/brand/applications/deck-cover.png", caption: "Cover" },
      { src: "/brand/applications/deck-manifesto.png", caption: "Manifesto" },
      { src: "/brand/applications/deck-storyboard.png", caption: "Internal · storyboard" },
      { src: "/brand/applications/deck-zine.png", caption: "External · zine" },
    ],
  },
  {
    title: "Posters",
    notes: "Event posters use the prism gradient and the halftone at full strength. The HL symbol can bleed off the edge.",
    cols: 3,
    shots: [
      { src: "/brand/applications/poster-event.png", caption: "Event · object in a frame" },
      { src: "/brand/applications/poster-halftone.png", caption: "Event · halftone prism" },
    ],
  },
  {
    title: "Editorial",
    notes: "Square posts and covers. Big type on sky, or a paper page with a dotted border, a title and a couple of pills.",
    cols: 3,
    shots: [
      { src: "/brand/applications/type-cover.png", caption: "Cover" },
      { src: "/brand/applications/type-hl.png", caption: "Statement" },
      { src: "/brand/applications/type-recap.png", caption: "Recap" },
    ],
  },
];

export function Applications() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Shot | null>(null);

  const show = (shot: Shot) => {
    setOpen(shot);
    dialog.current?.showModal();
  };

  return (
    <>
      <Divider title="Applications" />

      {GROUPS.map((g) => (
        <Section key={g.title} title={g.title} notes={<p>{g.notes}</p>}>
          <div className="app-grid" style={{ "--cols": g.cols ?? 2 } as React.CSSProperties}>
            {g.shots.map((s) => (
              <figure key={s.src} className="app-shot">
                <button type="button" onClick={() => show(s)} aria-label={`Enlarge: ${s.caption}`}>
                  <img src={s.src} alt="" loading="lazy" />
                </button>
                <figcaption className="caption">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      ))}

      <dialog
        ref={dialog}
        className="lightbox"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onClose={() => setOpen(null)}
      >
        {open && (
          <figure>
            <img src={open.src} alt={open.caption} />
            <figcaption className="mono-label">
              {open.caption}
              <button type="button" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
