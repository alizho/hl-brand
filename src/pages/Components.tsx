import { CodeBlock } from "../components/CodeBlock";
import { Demo, Divider, Section } from "../components/Page";
import { Button } from "../components/kit/Button";
import { Directory } from "../components/kit/Directory";
import { IconButton } from "../components/kit/IconButton";
import { KeywordPreview } from "../components/kit/KeywordPreview";
import { Pill } from "../components/kit/Pill";
import { ShineLogo } from "../components/kit/ShineLogo";
import { SkyShader } from "../components/kit/SkyShader";
import { SoundToggle } from "../components/kit/SoundToggle";
import { launches } from "../data/companies";
import { routeClick } from "../lib/router";

// The real source of every component on this page, so what you copy is what runs.
import buttonCss from "../components/kit/Button.css?raw";
import buttonTsx from "../components/kit/Button.tsx?raw";
import directoryCss from "../components/kit/Directory.css?raw";
import directoryTsx from "../components/kit/Directory.tsx?raw";
import outlineCss from "../components/kit/DotOutline.css?raw";
import outlineTsx from "../components/kit/DotOutline.tsx?raw";
import iconCss from "../components/kit/IconButton.css?raw";
import iconTsx from "../components/kit/IconButton.tsx?raw";
import keywordCss from "../components/kit/KeywordPreview.css?raw";
import keywordTsx from "../components/kit/KeywordPreview.tsx?raw";
import pillCss from "../components/kit/Pill.css?raw";
import pillTsx from "../components/kit/Pill.tsx?raw";
import shineCss from "../components/kit/ShineLogo.css?raw";
import shineTsx from "../components/kit/ShineLogo.tsx?raw";
import skyCss from "../components/kit/SkyShader.css?raw";
import skyTsx from "../components/kit/SkyShader.tsx?raw";
import soundCss from "../components/kit/SoundToggle.css?raw";
import soundTsx from "../components/kit/SoundToggle.tsx?raw";
import risoTs from "../lib/riso.ts?raw";
import shineTs from "../lib/shine.ts?raw";

const KEYWORDS = [
  { word: "videos", image: "/brand/applications/video.png", ratio: 0.543 },
  { word: "sites", image: "/brand/applications/sites.png", ratio: 0.608 },
  { word: "events", image: "/brand/applications/events.png", ratio: 0.605 },
];

const COMPONENTS = [
  ["pill", "Pill"],
  ["button", "Button"],
  ["icon-button", "Icon button"],
  ["directory", "Directory"],
  ["sky", "Sky shader"],
  ["shine", "Shine logo"],
  ["keyword", "Keyword preview"],
  ["sound", "Sound toggle"],
  ["dotted", "Dotted container"],
];

export function Components() {
  return (
    <>
      <Divider title="Components" />

      <Section
        title="Index"
        notes={
          <p>
            React 19 + plain CSS, no dependencies. Each part is a <code>.tsx</code> and a <code>.css</code> in <code>src/components/kit</code>. Colors and
            easings are on the{" "}
            <a href="/color" onClick={routeClick}>
              Color
            </a>{" "}
            and{" "}
            <a href="/motion" onClick={routeClick}>
              Motion
            </a>{" "}
            pages.
          </p>
        }
      >
        <nav className="component-index">
          {COMPONENTS.map(([id, name]) => (
            <a key={id} href={`#${id}`} className="component-index-link">
              {name}
            </a>
          ))}
        </nav>
      </Section>

      <Section id="pill" title="Pill" notes={<p>Glossy mono labels. A light fill and a deeper ink from the same hue. For companies, years, categories.</p>}>
        <Demo
          tone="white"
          code={[
            { title: "Pill.tsx", code: pillTsx },
            { title: "Pill.css", code: pillCss },
            { title: "Usage", code: `<Pill tone="yellow">Tomo</Pill>\n<Pill tone="blue" size="lg">2026</Pill>` },
          ]}
        >
          <Pill tone="white">Ghost</Pill>
          <Pill tone="yellow">Tomo</Pill>
          <Pill tone="green">Eigen</Pill>
          <Pill tone="blue">2026</Pill>
          <Pill tone="pink">2026</Pill>
          <Pill tone="purple">Listen Labs</Pill>
          <Pill tone="amber">Omen</Pill>
          <Pill tone="blue" size="lg">
            New edition
          </Pill>
        </Demo>
      </Section>

      <Section id="button" title="Button" notes={<p>The interactive pill. Solid blue, or white on blue backgrounds. Presses in and springs back.</p>}>
        <Demo
          tone="white"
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
          tone="white"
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

      <Section
        id="directory"
        title="Directory"
        notes={<p>The launch list with the dotted selection. One outline for the whole list; its top and bottom edges are separate springs, so it stretches in the direction you move.</p>}
      >
        <Demo
          tone="white"
          center={false}
          code={[
            { title: "Directory.tsx", code: directoryTsx },
            { title: "DotOutline.tsx", code: outlineTsx },
            { title: "DotOutline.css", code: outlineCss },
            { title: "Directory.css", code: directoryCss },
          ]}
        >
          <div className="motion-directory">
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
          <SkyShader top={0.4} className="component-sky">
            <div className="component-sky-inner">
              <span className="display component-sky-title">Something is coming</span>
            </div>
          </SkyShader>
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
          tone="blue"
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

      <Section id="sound" title="Sound toggle" notes={<p>The site’s audio switch. Shares the icon buttons’ hover; the two icons swap with a spring.</p>}>
        <Demo
          tone="white"
          code={[
            { title: "SoundToggle.tsx", code: soundTsx },
            { title: "SoundToggle.css", code: soundCss },
          ]}
        >
          <SoundToggle size={48} />
        </Demo>
      </Section>

      <Section id="dotted" title="Dotted container" notes={<p>The deck’s circle-dotted borders. Blue on paper or white, white on blue.</p>}>
        <Demo tone="white">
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
