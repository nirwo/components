<script setup lang="ts">
import { ref } from "vue";

import Button from "../../../src/Button.vue";
import ComparisonTable from "../../../src/ComparisonTable.vue";
import CtaBand from "../../../src/CtaBand.vue";
import FaqSection from "../../../src/FaqSection.vue";
import FeatureGrid from "../../../src/FeatureGrid.vue";
import Hero from "../../../src/Hero.vue";
import LogoRow from "../../../src/LogoRow.vue";
import NewsletterForm from "../../../src/NewsletterForm.vue";
import PricingTable from "../../../src/PricingTable.vue";
import SiteFooter from "../../../src/SiteFooter.vue";
import StatBand from "../../../src/StatBand.vue";
import TestimonialWall from "../../../src/TestimonialWall.vue";
import type {
  ComparisonPlan,
  ComparisonRow,
  FaqItem,
  FeatureItem,
  FooterColumn,
  PricingBilling,
  PricingPlan,
  Stat,
  Testimonial,
} from "../../../src/types/sections";

const HOSTILE_TEXT = "<img src=x onerror=alert(1)>";
const WAVE_LEVELS = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 65, 30, 90, 55, 70, 45, 80, 35, 60, 95, 50, 40, 75, 55, 30];
const PLAYED_BARS = 11;
const SUBSCRIBE_DELAY_MS = 900;
const FULL_LIST_DOMAIN = "@full.example";

const FEATURES: Array<FeatureItem & { id: string; icon: string }> = [
  {
    id: "record",
    title: "Record everyone on their own track",
    body: "Send a guest one link. Tideline records each voice locally at full quality and syncs the tracks when the call ends, so a bad connection never ends up in the episode.",
    icon: "M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3",
  },
  { id: "edit", title: "Edit by deleting words", body: "Cut a sentence from the transcript and the audio follows.", icon: "M4 6h16M4 12h10M4 18h13" },
  { id: "publish", title: "Publish everywhere at once", body: "One schedule sends the episode to every podcast directory you use.", icon: "M12 19V5M6 11l6-6 6 6" },
  { id: "stats", title: "See who stays to the end", body: "Listener stats show where people drop off, episode by episode.", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
  { id: "notes", title: `Show notes drafted for you ${HOSTILE_TEXT}`, body: "Chapters, links and a summary, ready for you to correct.", icon: "M6 3h9l4 4v14H6zM9 12h6M9 16h6" },
];

const sharedFeatures = (tracks: number, hosting: string, included: number) => [
  { label: `Record up to ${tracks} tracks`, isIncluded: true },
  { label: hosting, isIncluded: true },
  { label: "Transcript editing", isIncluded: true },
  { label: "Listener drop-off stats", isIncluded: included >= 1 },
  { label: "Shared team workspace", isIncluded: included >= 2 },
];
const PLANS: PricingPlan[] = [
  { id: "solo", name: "Solo", description: "One show, one host, the occasional guest.", price: { monthly: "$12", yearly: "$10" }, features: sharedFeatures(2, "Hosting for 5 hours a month", 0) },
  { id: "studio", name: "Studio", description: "A weekly show with an editor and regular guests.", price: { monthly: "$29", yearly: "$24" }, isRecommended: true, features: sharedFeatures(8, "Hosting for 30 hours a month", 1) },
  { id: "network", name: "Network", description: "Several shows that share people, music and sponsors.", price: { monthly: "$79", yearly: "$66" }, features: sharedFeatures(16, "Unlimited hosting", 2) },
];

const TESTIMONIALS: Array<Testimonial & { initials: string }> = [
  { id: "margins", quote: "Deleting a sentence in the transcript and hearing it gone is the first editing tool my co-host was willing to learn.", name: "Tobias Reuel", role: "Host, Margin Notes", initials: "TR" },
  { id: "harbour", isFeatured: true, quote: "We used to lose a day to syncing tracks. Now the edit starts ten minutes after the guest hangs up.", name: "Ines Varga", role: "Producer, The Long Harbour", initials: "IV" },
  { id: "kettle", quote: "The drop-off chart told us our intro was two minutes too long. We cut it and completion went up.", name: "Dalia Moreno", role: "Editor, Kettle Hours", initials: "DM" },
  { id: "signal", quote: `Guests click one link and they are in. ${HOSTILE_TEXT}`, name: "Okon Bassey", role: "Host, Low Signal", initials: "OB" },
  { id: "fieldwork", quote: "Five shows, one music library, one sponsor calendar. It finally feels like a network and not five folders.", name: "Hanne Solberg", initials: "HS" },
];

const FAQS: FaqItem[] = [
  { question: "Do my guests need an account?", answer: "No. You send a link, they open it in a browser and allow the microphone. Their track uploads while you talk." },
  { question: "What happens if a guest loses their connection?", answer: "Their audio keeps recording on their own device and finishes uploading when they are back online. You will see the track fill in." },
  { id: "move", question: "Can I move an existing show to Tideline?" },
  { question: "Can I change plans later?", answer: `Any time, from Settings. ${HOSTILE_TEXT}` },
];

const STATS: Stat[] = [
  { value: "41,000", label: "Episodes published last year" },
  { value: "9 min", label: "Median time from hang-up to first edit" },
  { value: "99.98%", label: "Feed uptime over twelve months" },
  { value: "63", label: "Countries with active shows" },
];

const SHOWS = ["The Long Harbour", "Margin Notes", "Kettle Hours", "Low Signal", "Fieldwork Radio", HOSTILE_TEXT];

const FOOTER_COLUMNS: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Recording", href: "#recording" }, { label: "Editing", href: "#editing" }, { label: "Publishing", href: "#publishing" }, { label: "Pricing", href: "#pricing", isCurrent: true }] },
  { heading: "Learn", links: [{ label: "Start a show", href: "#start" }, { label: "Microphone guide", href: "#microphones" }, { label: "Help centre", href: "#help" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Careers", href: "#careers" }, { label: "Unsafe link (refused)", href: "javascript:alert(1)" }] },
];

const COMPARISON_PLANS: ComparisonPlan[] = [
  { id: "solo", name: "Solo" },
  { id: "studio", name: "Studio", isRecommended: true },
  { id: "network", name: "Network" },
];
const COMPARISON_ROWS: ComparisonRow[] = [
  { feature: "Shows", values: { solo: "1", studio: "3", network: "Unlimited" } },
  { feature: "Separate tracks per recording", values: { solo: "2", studio: "8", network: "16" } },
  { feature: "Transcript editing", values: { solo: true, studio: true, network: true } },
  { feature: "Scheduled publishing", values: { solo: true, studio: true, network: true } },
  { feature: "Listener drop-off stats", values: { solo: false, studio: true, network: true } },
  { feature: "Guest reminders by email", values: { studio: true, network: true } },
  { feature: "Shared music and sponsor library", values: { solo: false, studio: false, network: true } },
];

const billing = ref<PricingBilling>("monthly");
const chosenPlan = ref("none");
const isExclusive = ref(true);
const mediaPosition = ref<"start" | "end">("end");
const lastSubscribe = ref("none");

function subscribe(email: string) {
  lastSubscribe.value = `pending: ${email}`;
  return new Promise<void>((resolve, reject) => {
    window.setTimeout(() => {
      const isFull = email.endsWith(FULL_LIST_DOMAIN);
      lastSubscribe.value = `${isFull ? "rejected" : "resolved"}: ${email}`;
      if (isFull) reject(new Error("The list is full"));
      else resolve();
    }, SUBSCRIBE_DELAY_MS);
  });
}
</script>

<template>
  <section>
    <h2>Hero (media: {{ mediaPosition }})</h2>
    <div><Button id="hero-flip" size="sm" variant="quiet" @click="mediaPosition = mediaPosition === 'end' ? 'start' : 'end'">Flip media side</Button></div>
    <Hero
      headline="Your podcast, from first take to published"
      lede="Tideline records every voice on its own track, lets you edit by deleting words, and sends the finished episode to every directory on schedule."
      note="Free for your first three episodes. No card needed."
      :media-position="mediaPosition"
      :heading-level="3"
    >
      <template #primary-action><Button>Start recording free</Button></template>
      <template #secondary-action><Button variant="quiet">Hear a sample episode</Button></template>
      <template #media>
        <div class="demo-episode">
          <div>
            <p class="demo-episode__title">Episode 48: The shop that closes at noon</p>
            <p class="demo-episode__meta">Two tracks, 41 minutes after the edit</p>
          </div>
          <div class="demo-wave" role="img" aria-label="Waveform of the episode, about a third played">
            <span v-for="(level, index) in WAVE_LEVELS" :key="index" :data-played="index < PLAYED_BARS ? '' : undefined" :style="{ '--demo-level': `${level}%` }" />
          </div>
          <div class="demo-episode__row">
            <span class="pz-badge" data-tone="primary">Mastered</span>
            <span class="pz-badge" data-tone="neutral">Goes out Thursday 07:00</span>
          </div>
        </div>
      </template>
    </Hero>
  </section>
  <section>
    <h2>LogoRow</h2>
    <LogoRow caption="Shows made with Tideline every week" :items="SHOWS" />
  </section>
  <section>
    <h2>FeatureGrid</h2>
    <FeatureGrid heading="Everything between the microphone and the listener" lede="Five jobs that used to need five tools." :features="FEATURES" :heading-level="3">
      <template v-for="feature in FEATURES" :key="feature.id" #[feature.id]>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path :d="feature.icon" />
        </svg>
      </template>
    </FeatureGrid>
  </section>
  <section>
    <h2>StatBand</h2>
    <StatBand :stats="STATS" />
  </section>
  <section>
    <h2>PricingTable (v-model:billing: {{ billing }}, last chosen: {{ chosenPlan }})</h2>
    <div><Button id="billing-flip" size="sm" variant="quiet" @click="billing = billing === 'monthly' ? 'yearly' : 'monthly'">Switch billing from outside</Button></div>
    <PricingTable
      v-model:billing="billing"
      heading="Pick the plan that fits your show"
      lede="Every plan includes recording, editing and hosting."
      :plans="PLANS"
      yearly-note="Yearly billing saves about two months."
      :heading-level="3"
    >
      <template v-for="plan in PLANS" :key="plan.id" #[plan.id]="{ item, billing: period }">
        <Button :variant="item.isRecommended ? 'primary' : 'quiet'" @click="chosenPlan = `${item.id} (${period})`">Choose {{ item.name }}</Button>
      </template>
    </PricingTable>
    <h2>PricingTable (uncontrolled, starts yearly)</h2>
    <PricingTable heading="Two plans" :plans="PLANS.slice(0, 2)" default-value="yearly" :heading-level="3">
      <template #solo><Button variant="quiet">Choose Solo</Button></template>
      <template #studio><Button>Choose Studio</Button></template>
    </PricingTable>
  </section>
  <section>
    <h2>ComparisonTable</h2>
    <ComparisonTable heading="Compare plans in detail" :plans="COMPARISON_PLANS" :rows="COMPARISON_ROWS" :heading-level="3" />
  </section>
  <section>
    <h2>TestimonialWall</h2>
    <TestimonialWall heading="Producers who got their evenings back" :testimonials="TESTIMONIALS" :heading-level="3">
      <template v-for="testimonial in TESTIMONIALS" :key="testimonial.id" #[testimonial.id]>
        <span class="demo-initials" aria-hidden="true">{{ testimonial.initials }}</span>
      </template>
    </TestimonialWall>
  </section>
  <section>
    <h2>FaqSection (isExclusive: {{ isExclusive }})</h2>
    <div><Button id="faq-flip" size="sm" variant="quiet" @click="isExclusive = !isExclusive">Toggle isExclusive</Button></div>
    <FaqSection heading="Questions before you press record" :items="FAQS" :is-exclusive="isExclusive" :heading-level="3">
      <template #lede>Anything else, write to us from the <a href="#help">help centre</a>.</template>
      <template #move>
        <p>Yes. Paste your current feed address and we import every episode.</p>
        <p>The old feed is <strong>redirected</strong>, so subscribers stay subscribed.</p>
      </template>
    </FaqSection>
  </section>
  <section>
    <h2>NewsletterForm (last onSubscribe: {{ lastSubscribe }})</h2>
    <p>Try an address ending in {{ FULL_LIST_DOMAIN }} to see the error state.</p>
    <NewsletterForm
      label="Get the Tideline production letter"
      placeholder="you@yourshow.example"
      hint="One email a month on making better episodes. Unsubscribe from any issue."
      :on-subscribe="subscribe"
    />
  </section>
  <section>
    <h2>CtaBand</h2>
    <CtaBand headline="Record your next episode on Tideline" body="Your first three episodes are free, and your existing feed moves over in one step." :heading-level="3">
      <template #actions>
        <Button>Start recording free</Button>
        <Button variant="quiet">Import a show</Button>
      </template>
    </CtaBand>
  </section>
  <section>
    <h2>SiteFooter</h2>
    <SiteFooter description="A podcast studio for recording, editing, publishing and listener stats." :columns="FOOTER_COLUMNS" legal="© 2026 Tideline Audio. All rights reserved." :heading-level="3">
      <template #brand><span class="demo-brand">Tideline</span></template>
      <template #meta><span class="pz-badge" data-tone="primary">All systems normal</span></template>
    </SiteFooter>
  </section>
</template>

<style>
/* Demo content only; none of it is part of Prism. */
.demo-episode { display: grid; gap: 18px; padding: 22px; }
.demo-episode p { margin: 0; }
.demo-episode__title { font: 700 1.125rem/1.25 var(--pz-font-display); }
.demo-episode__meta { margin-block-start: 4px; font-size: 0.875rem; color: var(--pz-ink-soft); }
.demo-wave { display: flex; align-items: center; gap: 3px; block-size: 96px; }
.demo-wave span { flex: 1; block-size: var(--demo-level); border-radius: var(--pz-radius-pill); background: color-mix(in oklch, var(--pz-ink-soft) 45%, transparent); }
.demo-wave span[data-played] { background: var(--pz-primary); }
.demo-episode__row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; }
.demo-brand { font: 750 1.375rem/1 var(--pz-font-display); letter-spacing: -0.03em; }
.demo-initials { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: 50%; background: var(--pz-sunken); font: 700 0.8125rem/1 var(--pz-font-body); color: var(--pz-ink); }
</style>
