"use client";

import type { CSSProperties } from "react";

import {
  Badge,
  Button,
  ComparisonTable,
  CtaBand,
  FaqSection,
  FeatureGrid,
  Hero,
  LogoRow,
  NewsletterForm,
  PricingTable,
  SiteFooter,
  StatBand,
  TestimonialWall,
} from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import {
  COMPARISON_PLANS,
  COMPARISON_ROWS,
  FAQS,
  FEATURES,
  FOOTER_COLUMNS,
  PLANS,
  SHOWS,
  STATS,
  TESTIMONIALS,
} from "./sections-content";
import "./sections.css";

const WAVE_LEVELS = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 65, 30, 90, 55, 70, 45, 80, 35, 60, 95, 50, 40, 75, 55, 30];
const PLAYED_BARS = 11;
const SUBSCRIBE_DELAY_MS = 900;
const FULL_LIST_DOMAIN = "@full.example";

function EpisodePreview() {
  return (
    <div className="pzd-sections-episode">
      <div>
        <p className="pzd-sections-episode__title">Episode 48: The shop that closes at noon</p>
        <p className="pzd-sections-episode__meta">Two tracks, 41 minutes after the edit</p>
      </div>
      <div className="pzd-sections-wave" role="img" aria-label="Waveform of the episode, about a third played">
        {WAVE_LEVELS.map((level, index) => (
          <span
            key={index}
            data-played={index < PLAYED_BARS ? "" : undefined}
            style={{ "--pzd-level": `${level}%` } as CSSProperties}
          />
        ))}
      </div>
      <div className="pzd-sections-episode__row">
        <Badge tone="primary">Mastered</Badge>
        <Badge>Goes out Thursday 07:00</Badge>
      </div>
    </div>
  );
}

function subscribe(email: string) {
  return new Promise<void>((resolve, reject) => {
    window.setTimeout(() => {
      if (email.endsWith(FULL_LIST_DOMAIN)) reject(new Error("The list is full"));
      else resolve();
    }, SUBSCRIBE_DELAY_MS);
  });
}

const PLANS_WITH_ACTIONS = PLANS.map((plan) => ({
  ...plan,
  action: <Button variant={plan.isRecommended ? "primary" : "quiet"}>Choose {plan.name}</Button>,
}));

/** Showcase blocks for the website sections, composed as a landing page for Tideline. */
export function SectionsDemo() {
  return (
    <>
      <DemoBlock title="Hero" note="Opens a page. The media sits in a lifted frame and drops under the text when narrow." isWide>
        <Hero
          headline="Your podcast, from first take to published"
          lede="Tideline records every voice on its own track, lets you edit by deleting words, and sends the finished episode to every directory on schedule."
          primaryAction={<Button>Start recording free</Button>}
          secondaryAction={<Button variant="quiet">Hear a sample episode</Button>}
          note="Free for your first three episodes. No card needed."
          media={<EpisodePreview />}
          headingLevel={4}
        />
      </DemoBlock>
      <DemoBlock title="LogoRow" note="Names of who already uses the product, as a captioned list." isWide>
        <LogoRow caption="Shows made with Tideline every week" items={SHOWS} />
      </DemoBlock>
      <DemoBlock title="FeatureGrid" note="The first feature leads; the rest sit beside it as a ruled list." isWide>
        <FeatureGrid
          heading="Everything between the microphone and the listener"
          lede="Five jobs that used to need five tools."
          features={FEATURES}
          headingLevel={4}
        />
      </DemoBlock>
      <DemoBlock title="StatBand" note="Key numbers as a description list, divided by rules." isWide>
        <StatBand stats={STATS} />
      </DemoBlock>
      <DemoBlock title="PricingTable" note="Switch billing to change every price. The recommended plan is the one with the spectrum edge." isWide>
        <PricingTable
          heading="Pick the plan that fits your show"
          lede="Every plan includes recording, editing and hosting."
          plans={PLANS_WITH_ACTIONS}
          yearlyNote="Yearly billing saves about two months."
          headingLevel={4}
        />
      </DemoBlock>
      <DemoBlock title="ComparisonTable" note="A real table. Narrow it and the feature names stay in view while plans scroll." isWide>
        <ComparisonTable heading="Compare plans in detail" plans={COMPARISON_PLANS} rows={COMPARISON_ROWS} headingLevel={4} />
      </DemoBlock>
      <DemoBlock title="TestimonialWall" note="Quotes flow down columns; one featured quote is set larger." isWide>
        <TestimonialWall heading="Producers who got their evenings back" testimonials={TESTIMONIALS} headingLevel={4} />
      </DemoBlock>
      <DemoBlock title="FaqSection" note="Native details and summary. Opening one question closes the last." isWide>
        <FaqSection
          heading="Questions before you press record"
          lede="Anything else, write to us from the help centre."
          items={FAQS}
          isExclusive
          headingLevel={4}
        />
      </DemoBlock>
      <DemoBlock title="NewsletterForm" note={`Try an address ending in ${FULL_LIST_DOMAIN} to see the error state.`} isWide>
        <NewsletterForm
          label="Get the Tideline production letter"
          placeholder="you@yourshow.example"
          hint="One email a month on making better episodes. Unsubscribe from any issue."
          onSubscribe={subscribe}
        />
      </DemoBlock>
      <DemoBlock title="CtaBand" note="Closes a page. The only section that sits on the primary colour." isWide>
        <CtaBand
          headline="Record your next episode on Tideline"
          body="Your first three episodes are free, and your existing feed moves over in one step."
          headingLevel={4}
          actions={
            <>
              <Button>Start recording free</Button>
              <Button variant="quiet">Import a show</Button>
            </>
          }
        />
      </DemoBlock>
      <DemoBlock title="SiteFooter" note="Brand, labelled link groups and a legal row." isWide>
        <SiteFooter
          brand={<span className="pzd-sections-brand">Tideline</span>}
          description="A podcast studio for recording, editing, publishing and listener stats."
          columns={FOOTER_COLUMNS}
          legal="© 2026 Tideline Audio. All rights reserved."
          meta={<Badge tone="primary">All systems normal</Badge>}
          headingLevel={4}
        />
      </DemoBlock>
    </>
  );
}
