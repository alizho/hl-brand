// `external` items are plain pages outside the React app (in public/), so they
// skip the client router.
export type NavItem = { path: string; label: string; group: string; external?: boolean };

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
  { path: "/applications", label: "Applications", group: "Build" },
  { path: "/downloads", label: "Downloads", group: "Build" },
  { path: "/launch-reel", label: "Launch Reel", group: "Tools" },
  { path: "/halftone", label: "Halftone", group: "Tools" },
  { path: "/mailer", label: "Mailer Box", group: "Tools" },
  { path: "/refraction", label: "Refraction Studio", group: "Tools" },
];
