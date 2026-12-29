import { CodeBlock } from "../components/CodeBlock";
import { Demo, Divider, Section } from "../components/Page";
import { Button } from "../components/kit/Button";
import { Directory } from "../components/kit/Directory";
import { HalftoneLoader } from "../components/kit/HalftoneLoader";
import { IconButton } from "../components/kit/IconButton";
import { KeywordPreview } from "../components/kit/KeywordPreview";
import { MediaFrame } from "../components/kit/MediaFrame";
import { NavMenu } from "../components/kit/NavMenu";
import { Pill } from "../components/kit/Pill";
import { Deboss, Plate } from "../components/kit/Plate";
import { ShineLogo } from "../components/kit/ShineLogo";
import { SkyShader } from "../components/kit/SkyShader";
import { TeamFolder } from "../components/kit/TeamFolder";
import { Zine } from "../components/kit/Zine";
import { launches } from "../data/companies";
import { ROLES, team } from "../data/team";
import { LOADER_NAMES, LOADERS } from "../lib/halftoneLoaders";
import { routeClick } from "../lib/router";

// The real source of every component on this page, so what you copy is what runs.
import buttonCss from "../components/kit/Button.css?raw";
import buttonTsx from "../components/kit/Button.tsx?raw";
import directoryCss from "../components/kit/Directory.css?raw";
import directoryTsx from "../components/kit/Directory.tsx?raw";
import outlineCss from "../components/kit/DotOutline.css?raw";
import outlineTsx from "../components/kit/DotOutline.tsx?raw";
import portraitTsx from "../components/kit/HalftonePhoto.tsx?raw";
import loaderCss from "../components/kit/HalftoneLoader.css?raw";
import loaderTsx from "../components/kit/HalftoneLoader.tsx?raw";
import iconCss from "../components/kit/IconButton.css?raw";
import iconTsx from "../components/kit/IconButton.tsx?raw";
import keywordCss from "../components/kit/KeywordPreview.css?raw";
import keywordTsx from "../components/kit/KeywordPreview.tsx?raw";
import frameCss from "../components/kit/MediaFrame.css?raw";
import frameTsx from "../components/kit/MediaFrame.tsx?raw";
import menuCss from "../components/kit/NavMenu.css?raw";
import menuTsx from "../components/kit/NavMenu.tsx?raw";
import pillCss from "../components/kit/Pill.css?raw";
import pillTsx from "../components/kit/Pill.tsx?raw";
import plateCss from "../components/kit/Plate.css?raw";
import plateTsx from "../components/kit/Plate.tsx?raw";
import shineCss from "../components/kit/ShineLogo.css?raw";
import shineTsx from "../components/kit/ShineLogo.tsx?raw";
import skyCss from "../components/kit/SkyShader.css?raw";
import skyTsx from "../components/kit/SkyShader.tsx?raw";
import teamCss from "../components/kit/TeamFolder.css?raw";
import teamTsx from "../components/kit/TeamFolder.tsx?raw";
import zineCss from "../components/kit/Zine.css?raw";
import zineTsx from "../components/kit/Zine.tsx?raw";
import loadersTs from "../lib/halftoneLoaders.ts?raw";
import risoTs from "../lib/riso.ts?raw";
import shineTs from "../lib/shine.ts?raw";

const KEYWORDS = [
  { word: "videos", image: "/brand/applications/video.png", ratio: 0.543 },
  { word: "sites", image: "/brand/applications/sites.png", ratio: 0.608 },
  { word: "events", image: "/brand/applications/events.png", ratio: 0.605 },
];

const MENU = [
  { icon: "/brand/icons/menu-launches.svg", label: "Launches" },
  { icon: "/brand/icons/menu-news.svg", label: "Blog" },
  { icon: "/brand/icons/menu-about.svg", label: "About" },
];

const ZINE = [1, 2, 3, 4, 5, 6].map((n) => `/brand/media/zine-ghost-${n}.webp`);

export function Components() {
  return (
    <>
      <Divider title="Components" />

      <Section
        id="pill"
        title="Pill"
        notes={
          <p>
            Mono labels: a light fill, a deeper ink, and shading in a richer shade of the fill. Four kinds: glossy on the page, pressed into a
            frame, pale blue over a column, and one per role on the team.
          </p>
        }
      >
        <Demo
          tone="plain"
          center={false}
          code={[
            { title: "Pill.tsx", code: pillTsx },
            { title: "Pill.css", code: pillCss },
            {
              title: "Usage",
              code: `<Pill tone="yellow">Tomo</Pill>\n<Pill tone="green" look="pressed">Eigen</Pill>\n<Pill look="label">Backed by</Pill>\n<Pill color="#f5128c">Design</Pill>`,
            },
          ]}
        >
          <dl className="pill-kinds">
            <dt className="caption">Gloss</dt>
            <dd>
              <Pill tone="white">Ghost</Pill>
              <Pill tone="yellow">Tomo</Pill>
              <Pill tone="green">Eigen</Pill>
              <Pill tone="leaf">Metis</Pill>
              <Pill tone="blue">Osmosis</Pill>
              <Pill tone="rose">Spur</Pill>
              <Pill tone="gray">Flora</Pill>
              <Pill tone="pink">2026</Pill>
              <Pill tone="purple">Listen Labs</Pill>
              <Pill tone="amber">Omen</Pill>
            </dd>
            <dt className="caption">Pressed</dt>
            <dd>
              <Pill look="pressed" tone="white">Ghost</Pill>
              <Pill look="pressed" tone="yellow">Tomo</Pill>
              <Pill look="pressed" tone="green">Eigen</Pill>
              <Pill look="pressed" tone="leaf">Metis</Pill>
              <Pill look="pressed" tone="blue">Osmosis</Pill>
              <Pill look="pressed" tone="rose">Spur</Pill>
              <Pill look="pressed" tone="gray">Flora</Pill>
            </dd>
            <dt className="caption">Label</dt>
            <dd>
              <Pill look="label">Backed by</Pill>
              <Pill look="label">Launch</Pill>
              <Pill look="label">Website</Pill>
              <Pill look="label">← Back</Pill>
            </dd>
            <dt className="caption">Role</dt>
            <dd>
              {Object.entries(ROLES).map(([role, color]) => (
                <Pill key={role} color={color}>
                  {role}
                </Pill>
              ))}
            </dd>
          </dl>
        </Demo>
      </Section>

      <Section
        id="deboss"
        title="Deboss + plate"
        notes={<p>Years and captions are pressed into the surface they sit on. Work without a frame gets a white plate to carry its pill and year.</p>}
      >
        <Demo
          tone="plain"
          code={[
            { title: "Plate.tsx", code: plateTsx },
            { title: "Plate.css", code: plateCss },
            { title: "Usage", code: `<Plate>\n  <Pill look="pressed" tone="white">Ghost</Pill>\n  <Deboss>2026</Deboss>\n</Plate>` },
          ]}
        >
          <Plate>
            <Pill look="pressed" tone="white">
              Ghost
            </Pill>
            <Deboss>2026</Deboss>
          </Plate>
          <Plate>
            <Pill look="pressed" tone="yellow">
              Tomo
            </Pill>
            <Deboss>2026</Deboss>
          </Plate>
          <Plate>
            <Pill look="pressed" tone="blue">
              Osmosis
            </Pill>
            <Deboss>2025</Deboss>
          </Plate>
        </Demo>
      </Section>

      <Section id="menu" title="Menu" notes={<p>Three colored icons and one pill between them. It slides to whichever you point at, with the name debossed into it.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "NavMenu.tsx", code: menuTsx },
            { title: "NavMenu.css", code: menuCss },
          ]}
        >
          <NavMenu items={MENU} />
        </Demo>
      </Section>

      <Section id="button" title="Button" notes={<p>The interactive pill. Solid blue, or white on blue backgrounds. Presses in and springs back.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "Button.tsx", code: buttonTsx },
            { title: "Button.css", code: buttonCss },
            { title: "Usage", code: `<Button onClick={openDirectory}>All launches</Button>\n<Button variant="white">Reset</Button>` },
          ]}
        >
          <Button>All launches</Button>
          <Button variant="white">Reset</Button>
          <Button disabled>Sold out</Button>
        </Demo>
        <Demo tone="blue">
          <Button variant="white">Work with us</Button>
        </Demo>
      </Section>

      <Section id="icon-button" title="Icon button" notes={<p>3D icons that lean toward the cursor and tilt to face it, then spring back. Pass <code>href</code> for a link.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "IconButton.tsx", code: iconTsx },
            { title: "IconButton.css", code: iconCss },
            { title: "Usage", code: `<IconButton icon="/brand/icons/x.svg" href="https://x.com/hardlaunching" label="Hard Launch on X" size={40} />` },
          ]}
        >
          <IconButton icon="/brand/icons/x.svg" href="https://x.com/hardlaunching" label="Hard Launch on X" size={44} />
          <IconButton icon="/brand/icons/linkedin.svg" href="https://www.linkedin.com/company/hardlaunching" label="LinkedIn" size={44} />
          <IconButton icon="/brand/icons/mail.svg" href="mailto:Jacky@hardlaunchcompany.com" label="Email" size={44} />
          <IconButton icon="/brand/icons/3d-globe.svg" label="Globe" size={60} />
          <IconButton icon="/brand/icons/3d-calendar.svg" label="Calendar" size={60} />
        </Demo>
      </Section>

      <Section id="video" title="Video" notes={<p>A chunky screen for launch films, with the pill and year on its chin, right of the pink button. The year is debossed in #A3A3A3.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "MediaFrame.tsx", code: frameTsx },
            { title: "MediaFrame.css", code: frameCss },
            { title: "Usage", code: `<MediaFrame kind="video" label={{ name: "Ghost", tone: "white", year: "2026" }}>\n  <video src="launch.mp4" muted loop playsInline autoPlay />\n</MediaFrame>` },
          ]}
        >
          <div className="media-item">
            <MediaFrame kind="video" label={{ name: "Ghost", tone: "white", year: "2026" }}>
              <img src="/brand/media/video-ghost.webp" alt="Still from Ghost’s launch video" />
            </MediaFrame>
          </div>
          <div className="media-item">
            <MediaFrame kind="video" label={{ name: "Eigen", tone: "green", year: "2026" }}>
              <img src="/brand/media/video-eigen.webp" alt="Still from Eigen’s launch video" />
            </MediaFrame>
          </div>
        </Demo>
      </Section>

      <Section id="site" title="Site" notes={<p>A browser window for websites and web toys. The label sits in the bar, opposite the three buttons, with the year debossed in #0089C8.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "MediaFrame.tsx", code: frameTsx },
            { title: "MediaFrame.css", code: frameCss },
            { title: "Usage", code: `<MediaFrame kind="site" label={{ name: "Tomo", tone: "yellow", year: "2026" }}>\n  <img src="site.webp" alt="" />\n</MediaFrame>` },
          ]}
        >
          <div className="media-item">
            <MediaFrame kind="site" label={{ name: "Tomo", tone: "yellow", year: "2026" }}>
              <img src="/brand/media/site-tomo.webp" alt="Tomo’s launch site" />
            </MediaFrame>
          </div>
          <div className="media-item">
            <MediaFrame kind="site" label={{ name: "Ghost", tone: "white", year: "2026" }}>
              <img src="/brand/media/site-ghost.webp" alt="Ghost Factory" />
            </MediaFrame>
          </div>
        </Demo>
      </Section>

      <Section id="zine" title="Zine" notes={<p>An open booklet on a gray board, under a plate. Click the right or left page to turn it: the leaf bends as it goes over.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "MediaFrame.tsx", code: frameTsx },
            { title: "MediaFrame.css", code: frameCss },
            { title: "Zine.tsx", code: zineTsx },
            { title: "Zine.css", code: zineCss },
            { title: "Usage", code: `<MediaFrame kind="zine" label={{ name: "Ghost", tone: "white", year: "2026" }}>\n  <Zine label="Ghost zine" spreads={["spread-1.webp", "spread-2.webp"]} />\n</MediaFrame>` },
          ]}
        >
          <div className="media-item media-item-wide">
            <MediaFrame kind="zine" label={{ name: "Ghost", tone: "white", year: "2026" }}>
              <Zine spreads={ZINE} label="Ghost zine" />
            </MediaFrame>
          </div>
        </Demo>
      </Section>

      <Section id="polaroid" title="Polaroid" notes={<p>For photos of people and events. An even border, a deeper chin for the label, and a photo cropped to 263:169.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "MediaFrame.tsx", code: frameTsx },
            { title: "MediaFrame.css", code: frameCss },
            { title: "Usage", code: `<MediaFrame kind="polaroid" label={{ name: "Metis", tone: "leaf", year: "2026" }}>\n  <img src="photo.webp" alt="" />\n</MediaFrame>` },
          ]}
        >
          <div className="media-item">
            <MediaFrame kind="polaroid" label={{ name: "Osmosis", tone: "blue", year: "2025" }}>
              <img src="/brand/media/polaroid-osmosis.webp" alt="Osmosis’s launch event" />
            </MediaFrame>
          </div>
          <div className="media-item">
            <MediaFrame kind="polaroid" label={{ name: "Metis", tone: "leaf", year: "2026" }}>
              <img src="/brand/media/polaroid-metis.webp" alt="Metis’s launch event" />
            </MediaFrame>
          </div>
        </Demo>
      </Section>

      <Section id="merch" title="Merch" notes={<p>A cut-out with no box and no shadow, shown whole, under a plate. Use a transparent PNG, WebP or SVG.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "MediaFrame.tsx", code: frameTsx },
            { title: "MediaFrame.css", code: frameCss },
            { title: "Usage", code: `<MediaFrame kind="merch" label={{ name: "Hard Launch", tone: "sky", year: "2026" }}>\n  <img src="cut-out.webp" alt="" />\n</MediaFrame>` },
          ]}
        >
          <div className="media-item media-item-small">
            <MediaFrame kind="merch" label={{ name: "Hard Launch", tone: "sky", year: "2026" }}>
              <img src="/brand/stickers/i-heart-hl.svg" alt="I heart HL sticker" />
            </MediaFrame>
          </div>
          <div className="media-item media-item-small">
            <MediaFrame kind="merch" label={{ name: "Hard Launch", tone: "pink", year: "2026" }}>
              <img src="/brand/stickers/script.svg" alt="HL script sticker" />
            </MediaFrame>
          </div>
        </Demo>
      </Section>

      <Section id="cover" title="Cover" notes={<p>The soft gray frame round pictures in posts. With a caption strip in the post, and as a thin, even ring in lists.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "MediaFrame.tsx", code: frameTsx },
            { title: "MediaFrame.css", code: frameCss },
            { title: "Usage", code: `<MediaFrame kind="cover" caption="Camp Hard Launch, 2026">\n  <img src="photo.webp" alt="" />\n</MediaFrame>\n\n<MediaFrame kind="thin">\n  <img src="photo.webp" alt="" />\n</MediaFrame>` },
          ]}
        >
          <div className="media-item">
            <MediaFrame kind="cover" caption="Camp Hard Launch, 2026">
              <img src="/brand/photos/camp.webp" alt="Everyone at Camp Hard Launch" />
            </MediaFrame>
          </div>
          <div className="media-item">
            <MediaFrame kind="thin">
              <img src="/brand/photos/field.webp" alt="Four people with cameras in a field" />
            </MediaFrame>
          </div>
        </Demo>
      </Section>

      <Section
        wide
        id="team-folder"
        title="Team folder"
        notes={<p>A folder about whoever is chosen, beside everyone’s photo. People are printed in halftone, each in their own ink, until you point at them.</p>}
      >
        <Demo
          tone="plain"
          code={[
            { title: "TeamFolder.tsx", code: teamTsx },
            { title: "TeamFolder.css", code: teamCss },
            { title: "HalftonePhoto.tsx", code: portraitTsx },
          ]}
        >
          <TeamFolder team={team} />
        </Demo>
      </Section>

      <Section
        wide
        id="directory"
        title="Directory"
        notes={
          <p>
            Every launch: name, type, founders, lead backer and month. Click a row to open its images, story and links; the images here are gray stand-ins. The dotted outline springs from row to
            row, and stretches with the one that opens.
          </p>
        }
      >
        <Demo
          tone="plain"
          center={false}
          code={[
            { title: "Directory.tsx", code: directoryTsx },
            { title: "Directory.css", code: directoryCss },
            { title: "DotOutline.tsx", code: outlineTsx },
            { title: "DotOutline.css", code: outlineCss },
          ]}
        >
          <div className="component-directory">
            <Directory items={launches} />
          </div>
        </Demo>
      </Section>

      <Section id="sky" title="Sky shader" notes={<p>WebGL clouds over blue, with the risograph halftone. Pauses offscreen and for reduced motion; falls back to a CSS gradient without WebGL.</p>}>
        <Demo
          tone="none"
          code={[
            { title: "SkyShader.tsx", code: skyTsx },
            { title: "SkyShader.css", code: skyCss },
            { title: "lib/riso.ts", code: risoTs },
            { title: "Usage", code: `<SkyShader top={0.4}>\n  <YourHero />\n</SkyShader>\n\n// Footer: solid on top, clear below\n<SkyShader flip />` },
          ]}
        >
          <SkyShader top={0.4} className="component-sky" />
        </Demo>
      </Section>

      <Section
        id="loaders"
        title="Halftone loaders"
        notes={
          <p>
            Blue dots on whatever’s behind them, no background. The dot wave fills its box, so it can stand in for an image while it loads; the others sit in
            the middle. They pause offscreen and hold still for reduced motion. Looping SVGs are in{" "}
            <a href="/downloads#downloads-loaders" onClick={routeClick}>
              Downloads
            </a>
            .
          </p>
        }
      >
        <Demo
          tone="none"
          center={false}
          code={[
            { title: "HalftoneLoader.tsx", code: loaderTsx },
            { title: "HalftoneLoader.css", code: loaderCss },
            { title: "lib/halftoneLoaders.ts", code: loadersTs },
            { title: "Usage", code: `<div style={{ width: 320, height: 200, borderRadius: 16 }}>\n  <HalftoneLoader name="wave" />\n</div>\n\n<div style={{ width: 150, height: 100 }}>\n  <HalftoneLoader name="cloud" /> {/* or "sparkles", "unicorn" */}\n</div>` },
          ]}
        >
          <div className="loader-grid">
            {LOADER_NAMES.map((name) => (
              <figure key={name} className="loader-item">
                <div className="loader-stage">
                  <div style={{ width: LOADERS[name].fills ? "100%" : LOADERS[name].width, height: LOADERS[name].fills ? "100%" : LOADERS[name].height }}>
                    <HalftoneLoader name={name} label={LOADERS[name].label} />
                  </div>
                </div>
                <figcaption className="caption">{LOADERS[name].label}</figcaption>
              </figure>
            ))}
          </div>
        </Demo>
      </Section>

      <Section id="shine" title="Shine logo" notes={<p>Holographic light crosses the logo once on load and on every click. Masked to the logo, blended with soft-light.</p>}>
        <Demo
          tone="sky"
          code={[
            { title: "ShineLogo.tsx", code: shineTsx },
            { title: "ShineLogo.css", code: shineCss },
            { title: "lib/shine.ts", code: shineTs },
          ]}
        >
          <ShineLogo width={300} />
        </Demo>
      </Section>

      <Section id="keyword" title="Keyword preview" notes={<p>Underlined words that reveal an example. One shared preview pops in, slides between words, and closes fast.</p>}>
        <Demo
          tone="plain"
          code={[
            { title: "KeywordPreview.tsx", code: keywordTsx },
            { title: "KeywordPreview.css", code: keywordCss },
          ]}
        >
          <div className="component-tagline">
            <KeywordPreview before="We get the world rooting for you through" keywords={KEYWORDS} after="& more." />
          </div>
        </Demo>
      </Section>

      <Section id="dotted" title="Dotted container" notes={<p>The deck’s circle-dotted borders. Blue on paper, white on blue.</p>}>
        <Demo tone="plain">
          <div className="dotted dotted-sample">
            <span className="mono-label">2026 Recap</span>
          </div>
          <div className="dotted-sample dotted-sample-blue">
            <div className="dotted dotted-white dotted-sample">
              <span className="mono-label">On blue</span>
            </div>
          </div>
        </Demo>
        <CodeBlock
          title="CSS"
          code={`.dotted {
  border: 2px dotted var(--brand); /* #00AFFF */
  border-radius: 20px;
}

.dotted-white {
  border-color: #fff;
}`}
        />
      </Section>
    </>
  );
}
