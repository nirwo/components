# Sections

Page sections for marketing and product sites. All take `class`, and every titled section takes
`headingLevel` (1 to 6, default 2); headings inside a section sit one level below it. Only
`PricingTable` and `NewsletterForm` load script. Text props are escaped; where a prop says "or slot",
the slot of the same name takes markup and wins over the prop. Those slots are wrapped in a `<p>`,
so give them inline content only (text, links, emphasis), not a `<p>`, `<div>` or list.

Differences from React that apply to the whole group: node props are slots, per-item nodes are the
slot named after the item's `id`, and callbacks are `pz:` events.

## `<Hero>`

```astro
<Hero headline="Your podcast, from first take to published" lede="Record, edit and publish in one place." note="No card needed.">
  <Button slot="primary-action">Start recording free</Button>
  <Button slot="secondary-action" variant="quiet">Hear a sample</Button>
  <img slot="media" src="/studio.png" alt="The Tideline editor" />
</Hero>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headline` | `string` | required | The section title. |
| `lede` | `string` | none | Paragraph under the headline (or slot). |
| `note` | `string` | none | One short reassurance under the actions (or slot). |
| `mediaPosition` | `"start" \| "end"` | `"end"` | Side the media sits on; it stacks under the text when narrow. |
| `headingLevel` | `1`-`6` | `2` | |

Slots: `primary-action`, `secondary-action`, `media`, `lede`, `note`. Empty ones leave no wrapper.
Events and runtime functions: none.

## `<FeatureGrid>`

```astro
<FeatureGrid heading="What it does" features={[
  { id: "record", title: "Record on separate tracks", body: "One link per guest." },
  { title: "Edit by deleting words", body: "The audio follows the transcript." },
  { title: "Publish everywhere", body: "One schedule for every directory." },
]}>
  <svg slot="record" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">...</svg>
</FeatureGrid>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | |
| `lede` | `string` | none | Sentence under the heading (or slot). |
| `features` | `FeatureItem[]` | required | Three to six; the first is shown larger. |
| `headingLevel` | `1`-`6` | `2` | |

`FeatureItem`: `{ id?: string; title: string; body: string }`.
Slots: `<id>` is that feature's decorative icon (give it `aria-hidden="true"`); `lede`.
Differs from React: `icon` is a slot and needs an `id` on the item; `body` is text only.

## `<PricingTable>`

```astro
<PricingTable heading="Pick a plan" yearlyNote="Yearly saves two months." plans={[
  { id: "solo", name: "Solo", price: { monthly: "$12", yearly: "$10" }, features: [{ label: "2 tracks", isIncluded: true }] },
  { id: "studio", name: "Studio", isRecommended: true, price: { monthly: "$29", yearly: "$24" }, features: [{ label: "8 tracks", isIncluded: true }] },
]}>
  <Button slot="solo" variant="quiet">Choose Solo</Button>
  <Button slot="studio">Choose Studio</Button>
</PricingTable>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | |
| `lede` | `string` | none | Sentence under the heading (or slot). |
| `plans` | `PricingPlan[]` | required | Two to four, cheapest first. |
| `defaultValue` | `"monthly" \| "yearly"` | `"monthly"` | Billing period shown at first. |
| `billingLabel` | `string` | `"Billing"` | Legend of the billing switch. |
| `monthlyLabel` / `yearlyLabel` | `string` | `"Monthly"` / `"Yearly"` | |
| `yearlyNote` | `string` | none | Line under the switch. |
| `periodLabels` | `Record<PricingBilling, string>` | `per month` / `per month, billed yearly` | Text after each price. |
| `recommendedLabel` | `string` | `"Recommended"` | Badge on the recommended plan. |
| `includedLabel` / `notIncludedLabel` | `string` | `"Included"` / `"Not included"` | Screen-reader text before each feature. |
| `headingLevel` | `1`-`6` | `2` | |

`PricingPlan`: `{ id; name; description?; price: { monthly, yearly }; features: { label, isIncluded }[]; isRecommended? }`.
Slots: `<plan id>` is that plan's call to action; `lede`.
Event: `pz:billingchange` on the section, bubbling, detail `{ value: "monthly" | "yearly" }`.
Runtime: no exported setter; check the other radio and dispatch a bubbling `change` on it.
Differs from React: no `value` / `onValueChange`; `action` is a slot.

## `<TestimonialWall>`

```astro
<TestimonialWall heading="What producers say" testimonials={[
  { id: "ines", quote: "The edit starts ten minutes after the call.", name: "Ines Varga", role: "Producer", isFeatured: true },
  { id: "tobias", quote: "The first editor my co-host would learn.", name: "Tobias Reuel" },
]}>
  <img slot="ines" src="/ines.jpg" alt="" width="40" height="40" />
</TestimonialWall>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | |
| `lede` | `string` | none | Sentence under the heading (or slot). |
| `testimonials` | `Testimonial[]` | required | Featured quotes are moved first. |
| `headingLevel` | `1`-`6` | `2` | |

`Testimonial`: `{ id; quote: string; name; role?; isFeatured? }`.
Slots: `<id>` is that person's decorative portrait or initials; `lede`.
Differs from React: `avatar` is a slot; `quote` is text only.

## `<FaqSection>`

```astro
<FaqSection heading="Questions" isExclusive items={[
  { question: "Do guests need an account?", answer: "No, they open a link." },
  { id: "move", question: "Can I move my show?" },
]}>
  <p slot="move">Yes, <a href="/import">import your feed</a>.</p>
</FaqSection>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | |
| `lede` | `string` | none | Sentence under the heading (or slot). |
| `items` | `FaqItem[]` | required | |
| `isExclusive` | `boolean` | `false` | Opening one question closes the last. |
| `headingLevel` | `1`-`6` | `2` | |

`FaqItem`: `{ id?: string; question: string; answer?: string }`.
Slots: `<id>` is that item's answer with markup (wins over `answer`); `lede`.
Events: none of ours; it is native `details`, so listen for `toggle` if needed. No script.

## `<CtaBand>`

```astro
<CtaBand headline="Record your next episode on Tideline" body="Your first three episodes are free.">
  <Fragment slot="actions">
    <Button>Start recording free</Button>
    <Button variant="quiet">Import a show</Button>
  </Fragment>
</CtaBand>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headline` | `string` | required | |
| `body` | `string` | none | One sentence under the headline (or slot). |
| `headingLevel` | `1`-`6` | `2` | |

Slots: `actions` (one or two buttons; required in React, so always fill it), `body`.

## `<SiteFooter>`

```astro
<SiteFooter description="A podcast studio." legal="© 2026 Tideline Audio." columns={[
  { heading: "Product", links: [{ label: "Pricing", href: "/pricing", isCurrent: true }] },
  { heading: "Company", links: [{ label: "About", href: "/about" }] },
]}>
  <img slot="brand" src="/logo.svg" alt="Tideline" />
</SiteFooter>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `columns` | `FooterColumn[]` | required | Two to four link groups; each is a `nav` named by its heading. |
| `description` | `string` | none | Line under the brand (or slot). |
| `legal` | `string` | none | Copyright text in the bottom row (or slot). |
| `headingLevel` | `1`-`6` | `2` | Level of the group headings. |

`FooterColumn`: `{ heading; links: { label; href; isCurrent? }[] }`. An `href` that is not http,
https, mailto, tel or relative stops the build.
Slots: `brand` (logo or product name; always fill it), `meta` (end of the bottom row), `description`, `legal`.

## `<StatBand>`

```astro
<StatBand stats={[
  { label: "Episodes published last year", value: "41,000" },
  { label: "Feed uptime", value: "99.98%" },
  { label: "Countries", value: "63" },
]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `stats` | `{ value: string; label: string }[]` | required | Three or four numbers, already formatted. |

No slots, events or script.

## `<LogoRow>`

```astro
<LogoRow caption="Shows made with Tideline" items={["Margin Notes", "Low Signal", { id: "harbour", name: "The Long Harbour" }]}>
  <img slot="harbour" src="/harbour.svg" alt="The Long Harbour" height="24" />
</LogoRow>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | `string` | required | Visible caption; it also names the list. |
| `items` | `(string \| LogoItem)[]` | required | A name, or `{ id, name }` for a logo. |

Slots: `<id>` is that item's logo and must carry its own text alternative; without it `name` is shown.
Differs from React: items are strings or `{ id, name }` plus a slot, not nodes.

## `<NewsletterForm>`

```astro
<NewsletterForm label="Get the production letter" placeholder="you@yourshow.example" hint="One email a month." />

<script>
  document.addEventListener("pz:subscribe", (event) => {
    const { email, waitUntil } = (event as CustomEvent).detail;
    waitUntil(
      fetch("/api/subscribe", { method: "POST", body: JSON.stringify({ email }) }).then((response) => {
        if (!response.ok) throw new Error("Subscribe failed");
      }),
    );
  });
</script>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Email address"` | Field label. |
| `placeholder` | `string` | none | |
| `submitLabel` | `string` | `"Subscribe"` | |
| `pendingLabel` | `string` | `"Subscribing…"` | Button text while waiting. |
| `hint` | `string` | none | Consent line under the field (or slot). |
| `successMessage` | `string` | `"You are subscribed. Check your inbox to confirm."` | |
| `errorMessage` | `string` | `"We could not subscribe you. Check your connection and try again."` | |
| `invalidMessage` | `string` | `"Enter an email address like name@example.com."` | |

Slot: `hint`.
Event: `pz:subscribe` on the form's root, bubbling, detail `{ email: string, waitUntil(promise) }`.
Call `waitUntil` synchronously in the listener. The form is pending until the promise settles:
resolved shows success and clears the field, rejected shows `errorMessage`. If no listener calls
it, the error is shown and logged, never a false success.
State for styling or tests: `data-state` (`idle`, `pending`, `success`, `error`) on the status line.
Differs from React: `onSubscribe` is this event. The field is always named `email`.

## `<ComparisonTable>`

```astro
<ComparisonTable heading="Compare plans"
  plans={[{ id: "solo", name: "Solo" }, { id: "studio", name: "Studio", isRecommended: true }]}
  rows={[
    { feature: "Shows", values: { solo: "1", studio: "3" } },
    { feature: "Drop-off stats", values: { solo: false, studio: true } },
  ]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | Also names the table and its scroll region. |
| `plans` | `{ id; name; isRecommended? }[]` | required | One column each. |
| `rows` | `ComparisonRow[]` | required | One row per feature. |
| `featureLabel` | `string` | `"Feature"` | First column's header, for screen readers. |
| `recommendedLabel` | `string` | `"Recommended"` | |
| `includedLabel` / `notIncludedLabel` | `string` | `"Included"` / `"Not included"` | Screen-reader text of the marks. |
| `headingLevel` | `1`-`6` | `2` | |

`ComparisonRow`: `{ feature; values: Record<planId, boolean | string> }`. `true` / `false` draw a
mark, a string is shown as written, a missing key means no. Import the type to annotate rows that
leave a plan out: `import type { ComparisonRow } from ".../ComparisonTable.astro"`.
No slots, events or script.
