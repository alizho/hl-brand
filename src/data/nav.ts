// `external` items are plain pages outside the React app (in public/), so they
// skip the client router.
// `sections` list the page's own sections (by element id): the tab expands to
// show them while you're on it, or when its chevron is opened.
export type NavSection = { id: string; label: string };
export type NavItem = { path: string; label: string; group: string; external?: boolean; sections?: NavSection[] };

export const NAV: NavItem[] = [
  { path: "/", label: "Overview", group: "Intro" },
  { path: "/logo", label: "Logo", group: "Identity" },
  { path: "/color", label: "Color", group: "Identity" },
  { path: "/typography", label: "Typography", group: "Identity" },
  { path: "/iconography", label: "Iconography", group: "Identity" },
  { path: "/imagery", label: "Imagery", group: "Identity" },
  { path: "/treatment", label: "Treatment", group: "Craft" },
  { path: "/motion", label: "Motion", group: "Craft" },
  { path: "/layout", label: "Layout", group: "Craft" },
  { path: "/components", label: "Components", group: "Build" },
  {
    path: "/downloads",
    label: "Downloads",
    group: "Build",
    sections: [
      { id: "downloads-logos", label: "Logos" },
      { id: "downloads-icons", label: "Icons" },
      { id: "downloads-shapes", label: "Shapes" },
      { id: "downloads-stickers", label: "Stickers" },
      { id: "downloads-frames", label: "Frames" },
      { id: "downloads-cursors", label: "Cursors" },
      { id: "downloads-loaders", label: "Loaders" },
      { id: "downloads-gradients", label: "Gradients" },
      { id: "downloads-x-banners", label: "X banners" },
      { id: "downloads-banners", label: "LinkedIn banners" },
      { id: "downloads-fonts", label: "Fonts" },
      { id: "downloads-tokens", label: "Tokens" },
    ],
  },
  { path: "/launch-reel", label: "Launch Reel", group: "Tools" },
  { path: "/halftone", label: "Halftone", group: "Tools" },
  { path: "/mailer", label: "Mailer Box", group: "Tools" },
];
