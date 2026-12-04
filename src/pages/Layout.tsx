import { CodeBlock } from "../components/CodeBlock";
import { Divider, Section } from "../components/Page";
import { Button } from "../components/kit/Button";
import { toggleGrid, useGrid } from "../lib/grid";

export function Layout() {
  const grid = useGrid();

  return (
    <>
      <Divider title="Layout" />

      <Section
        title="Deck grid"
        notes={<p>Every slide is 1920 × 1080 with 280px margins left and right. The running head sits 119px down; the slide title 217px down, on the left margin.</p>}
      >
        <div className="slide-diagram">
          <div className="slide-diagram-frame">
            <span className="sd-margin sd-margin-l" />
            <span className="sd-margin sd-margin-r" />
            <span className="sd-head" style={{ top: `${(119 / 1080) * 100}%` }}>
              <span>Brand guidelines</span>
              <span>Section</span>
              <span>Dec 2026</span>
            </span>
            <span className="sd-title" style={{ top: `${(217 / 1080) * 100}%` }}>
              Title
            </span>
            <span className="sd-content" style={{ top: "32%" }} />
            <span className="sd-measure sd-measure-l">280</span>
            <span className="sd-measure sd-measure-c">1360</span>
            <span className="sd-measure sd-measure-r">280</span>
          </div>
        </div>
      </Section>

      <Section
        title="Web scale"
        notes={
          <>
            <p>The website is designed on a 1728px-wide Figma frame. One rem is ten design pixels, so every Figma number divides by ten.</p>
            <p>On phones the same rem is a 43rd of the screen width.</p>
          </>
        }
      >
        <CodeBlock
          title="hard-launch/src/styles.css"
          code={`/* 1rem = 10 design px at the 1728-wide Figma frame. */
html {
  font-size: min(calc(100vw / 172.8), 13px);
}

/* The directory: a centered 1114px column. */
.launches-table {
  width: 111.4rem;
  margin: 0 auto;
}

@media (max-width: 899px) {
  html {
    font-size: min(calc(100vw / 43), 16px);
  }
}`}
        />
      </Section>

      <Section title="Rules and borders" notes={<p>Lines are always round dots: 2px dots for rules, 3px for the directory outline. Solid lines don’t appear in the system.</p>}>
        <div className="rules-demo">
          <div className="rule-row">
            <span className="caption">Rule · 2px dotted</span>
            <span className="rule rule-dotted" />
          </div>
          <div className="rule-row">
            <span className="caption">Outline · 3px dots, 7.5px apart</span>
            <span className="rule rule-dots" />
          </div>
          <div className="rule-row">
            <span className="caption">Container · 2px dotted, 20px radius</span>
            <span className="dotted rule-box" />
          </div>
        </div>
      </Section>

      <Section title="This site’s grid" notes={<p>Turn on the overlay to see the 12 columns this page is laid out on, or press Shift+G on any page.</p>}>
        <Button onClick={toggleGrid} aria-pressed={grid}>
          {grid ? "Hide grid" : "Show grid"}
        </Button>
      </Section>
    </>
  );
}
