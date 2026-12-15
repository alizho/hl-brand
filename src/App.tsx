import { useEffect, useLayoutEffect, type ComponentType } from "react";
import { PageFooter } from "./components/Page";
import { Sidebar } from "./components/Sidebar";
import { SoundToggle } from "./components/kit/SoundToggle";
import { NAV } from "./data/nav";
import { useReveal } from "./lib/reveal";
import { CHAPTERS, inGuide, scrollToChapter, usePath } from "./lib/router";
import { Applications } from "./pages/Applications";
import { Color } from "./pages/Color";
import { Components } from "./pages/Components";
import { Downloads } from "./pages/Downloads";
import { Halftone } from "./pages/Halftone";
import { Iconography } from "./pages/Iconography";
import { Imagery } from "./pages/Imagery";
import { LaunchReel } from "./pages/LaunchReel";
import { Layout } from "./pages/Layout";
import { Logo } from "./pages/Logo";
import { Mailer } from "./pages/Mailer";
import { Motion } from "./pages/Motion";
import { Overview } from "./pages/Overview";
import { Refraction } from "./pages/Refraction";
import { Treatment } from "./pages/Treatment";
import { Typography } from "./pages/Typography";

const PAGES: Record<string, ComponentType> = {
  "/": Overview,
  "/logo": Logo,
  "/color": Color,
  "/typography": Typography,
  "/iconography": Iconography,
  "/imagery": Imagery,
  "/treatment": Treatment,
  "/motion": Motion,
  "/layout": Layout,
  "/components": Components,
  "/applications": Applications,
  "/downloads": Downloads,
  "/launch-reel": LaunchReel,
  "/halftone": Halftone,
  "/mailer": Mailer,
  "/refraction": Refraction,
};

export function App() {
  const path = usePath();
  const guide = inGuide(path);
  const label = NAV.find((n) => n.path === path)?.label ?? "Overview";

  useEffect(() => {
    document.title = path === "/" ? "Hard Launch Brand Guidelines" : `${label} · Hard Launch Brand`;
  }, [path, label]);

  return (
    <div className="shell">
      <Sidebar />
      <div className="site-sound">
        <SoundToggle size={32} />
      </div>
      {guide ? <Guide /> : <Tool path={path} />}
    </div>
  );
}

// Every chapter of the guide, one after another in a single scroll.
function Guide() {
  // On arrival (a link, a reload, or back from a tool), go to the URL's chapter.
  useLayoutEffect(() => {
    const path = location.pathname.replace(/\/+$/, "") || "/";
    const anchor = location.hash.slice(1) || undefined;
    if (path !== "/" && CHAPTERS.includes(path)) scrollToChapter(path, false, anchor);
    else window.scrollTo({ top: 0 });
  }, []);

  useReveal([]);

  return (
    <main className="main main-guide">
      {CHAPTERS.map((p) => {
        const Page = PAGES[p];
        return (
          <div key={p} className="chapter" data-chapter={p}>
            <Page />
          </div>
        );
      })}
    </main>
  );
}

// The tools stay pages of their own.
function Tool({ path }: { path: string }) {
  const Page = PAGES[path] ?? Overview;
  useReveal([path]);
  return (
    <main className="main" key={path}>
      <Page />
      <PageFooter />
    </main>
  );
}
