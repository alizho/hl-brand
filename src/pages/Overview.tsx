import { Divider, Section } from "../components/Page";

export function Overview() {
  return (
    <>

      <Divider title="Overview" />

      <Section
        title="Brand idea"
        notes={<p>The strategy guide for your launch. Your company is the new release, and we make the issue that gets everyone excited for it.</p>}
      >
        <div className="prose overview-lede">
          <p className="overview-big">
            <span>Everyone wants to root for someone.</span> <span>We’ll make them root for your hard launch.</span>
          </p>
          <p>
            The branding is <strong>playful yet impactful</strong>. We direct launch videos, build sites, design brands, and run events with
            the same care as the product itself, because launch day only happens once and it should be the best thing people see all year.
          </p>
        </div>
      </Section>

      <Section title="Positioning" notes={<p>Why Hard Launch exists, in one breath.</p>}>
        <div className="prose">
          <p>
            Every company gets one first impression. Most spend years building something good and then a week figuring out how to tell
            people about it. <strong>We think the launch deserves the same care as the product.</strong>
          </p>
          <p>
            Hard Launch gets the world to root for you and your company. We make the launch video, shape the product marketing, design the
            brand, build the site, throw the event, and do whatever else it takes to make your hard launch one people remember.
          </p>
        </div>
      </Section>

    </>
  );
}
