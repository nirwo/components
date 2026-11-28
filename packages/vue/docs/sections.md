# Sections

Whole page sections. Types come from `src/types/sections.ts`. Every section except `StatBand`,
`LogoRow` and `NewsletterForm` takes `headingLevel` (1 to 6, default `2`); headings inside a section
sit one level below it. `class` and other attributes fall through to the root element.

Where a text prop also has a slot of the same name, the slot wins. Slots marked *inline* are
rendered inside a `<p>`, so they take inline content only (text, links, `<strong>`), never blocks.

## `Hero`

```vue
<Hero headline="Your podcast, from first take to published" lede="Record, edit and publish." note="No card needed.">
  <template #primary-action><Button>Start recording free</Button></template>
  <template #secondary-action><Button variant="quiet">Hear a sample</Button></template>
  <template #media><img src="/shot.png" alt="The editor" /></template>
</Hero>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headline` | `string` | required | The section heading. |
| `lede` | `string` | | Supporting paragraph. |
| `note` | `string` | | One short reassurance under the actions. |
| `mediaPosition` | `"start" \| "end"` | `"end"` | Side the media sits on. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

Slots: `#primary-action`, `#secondary-action`, `#media`, `#lede` (inline), `#note` (inline).
Differs from React: node props are slots.

## `FeatureGrid`

```vue
<FeatureGrid heading="What it does" :features="[{ id: 'record', title: 'Record', body: 'Every voice on its own track.' }]">
  <template #record><svg aria-hidden="true" ... /></template>
</FeatureGrid>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | The section heading. |
| `lede` | `string` | | Supporting paragraph. |
| `features` | `FeatureItem[]` (`{ id?, title, body }`) | required | Three to six; the first is shown larger. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

Slots: `#lede` (inline); one slot per feature named after its `id` for the icon, receiving `{ item }`.
Differs from React: `FeatureItem` gains an optional `id`, `icon` is that slot, and `body` is text only.

## `PricingTable`

```vue
<PricingTable v-model:billing="billing" heading="Plans" :plans="plans">
  <template #solo="{ item }"><Button>Choose {{ item.name }}</Button></template>
</PricingTable>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | The section heading. |
| `lede` | `string` | | Supporting paragraph. |
| `plans` | `PricingPlan[]` (`{ id, name, description?, price: { monthly, yearly }, features: { label, isIncluded }[], isRecommended? }`) | required | Two to four, cheapest first. |
| `defaultValue` | `"monthly" \| "yearly"` | `"monthly"` | Starting period when `v-model:billing` is not bound. |
| `billingLabel` / `monthlyLabel` / `yearlyLabel` | `string` | `"Billing"` / `"Monthly"` / `"Yearly"` | Billing choice texts. |
| `yearlyNote` | `string` | | Line under the billing choice. |
| `periodLabels` | `Record<PricingBilling, string>` | `per month` / `per month, billed yearly` | Text after each price. |
| `recommendedLabel` / `includedLabel` / `notIncludedLabel` | `string` | `"Recommended"` / `"Included"` / `"Not included"` | Badge and screen reader texts. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

v-model: `v-model:billing` (`"monthly" | "yearly"`), optional. A bound value always wins: user input only emits `update:billing`, and what shows changes only when the parent changes the value. Emits: `update:billing` with the new period.
Slots: `#lede` (inline); one slot per plan named after its `id` for the plan's action, receiving `{ item, billing }`.
Differs from React: `value` / `onValueChange` are `v-model:billing`; `PricingPlan.action` is the plan's slot.

## `TestimonialWall`

```vue
<TestimonialWall heading="What producers say" :testimonials="[{ id: 'ines', quote: 'It just works.', name: 'Ines Varga', role: 'Producer' }]">
  <template #ines><img src="/ines.jpg" alt="" width="40" height="40" /></template>
</TestimonialWall>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | The section heading. |
| `lede` | `string` | | Supporting paragraph. |
| `testimonials` | `Testimonial[]` (`{ id, quote, name, role?, isFeatured? }`) | required | Featured quotes are placed first. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

Slots: `#lede` (inline); one slot per testimonial named after its `id` for the avatar, receiving `{ item }`.
Differs from React: `avatar` is that slot and `quote` is text only.

## `FaqSection`

```vue
<FaqSection heading="Questions" is-exclusive :items="[{ question: 'Do guests need an account?', answer: 'No.' }, { id: 'move', question: 'Can I move a show?' }]">
  <template #move><p>Yes. See the <a href="/import">import guide</a>.</p></template>
</FaqSection>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | The section heading. |
| `lede` | `string` | | Supporting paragraph. |
| `items` | `FaqItem[]` (`{ id?, question, answer? }`) | required | Questions in order. |
| `isExclusive` | `boolean` | `false` | Opening one question closes the open one. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

Slots: `#lede` (inline); one slot per item named after its `id` for an answer with markup (block content
allowed), receiving `{ item }`. Without the slot the `answer` text is shown.
Differs from React: `FaqItem` gains an optional `id`; `answer` is text, markup goes in the slot.

## `CtaBand`

```vue
<CtaBand headline="Record your next episode" body="Your first three are free.">
  <template #actions><Button>Start free</Button></template>
</CtaBand>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headline` | `string` | required | The section heading. |
| `body` | `string` | | One sentence under the headline. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

Slots: `#actions` (one or two actions), `#body` (inline).

## `SiteFooter`

```vue
<SiteFooter brand="Tideline" description="A podcast studio." legal="© 2026 Tideline Audio." :columns="[{ heading: 'Product', links: [{ label: 'Pricing', href: '/pricing', isCurrent: true }] }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `brand` | `string` | | Product name. |
| `description` | `string` | | One line under the brand. |
| `columns` | `FooterColumn[]` (`{ heading, links: { label, href, isCurrent? }[] }`) | required | Two to four link groups; each is a `nav` named by its heading. |
| `legal` | `string` | | Copyright and legal text. |
| `headingLevel` | `1`-`6` | `2` | Tag of the column headings. |

Slots: `#brand` (e.g. a logo), `#description` (inline), `#legal` (inline), `#meta` (end of the bottom row).
Differs from React: `brand` is optional here because the slot can replace it. An unsafe `href`
(for example `javascript:`) is dropped and logged.

## `StatBand`

```vue
<StatBand :stats="[{ value: '41,000', label: 'Episodes published' }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `stats` | `Stat[]` (`{ value, label }`) | required | Three or four numbers, already formatted. |

## `LogoRow`

```vue
<LogoRow caption="Shows made with Tideline" :items="['Margin Notes', 'Kettle Hours']" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | `string` | required | Visible caption; it also names the list. |
| `items` | `string[]` | required | Names as text. |

Slots: `#item="{ item, index }"` replaces the text of every entry, e.g. with a logo that carries its own
text alternative. Differs from React: `items` holds strings, not nodes; logos go through `#item`.

## `NewsletterForm`

```vue
<NewsletterForm label="Get the letter" hint="One email a month." :on-subscribe="(email) => api.subscribe(email)" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `onSubscribe` | `(email: string) => void \| Promise<void>` | required | Called with the trimmed address. Return a promise for a pending state; reject or throw to show the error. |
| `label` | `string` | `"Email address"` | Field label. |
| `placeholder` | `string` | | Field placeholder. |
| `submitLabel` / `pendingLabel` | `string` | `"Subscribe"` / `"Subscribing…"` | Button text. |
| `hint` | `string` | | Consent line under the field. |
| `successMessage` / `errorMessage` / `invalidMessage` | `string` | see source | Announced status texts. |

Slots: `#hint` (inline). No emits: `onSubscribe` is a function prop because the form awaits it
(`@subscribe="fn"` binds the same prop). Same as React otherwise.

## `ComparisonTable`

```vue
<ComparisonTable heading="Compare plans" :plans="[{ id: 'solo', name: 'Solo' }, { id: 'studio', name: 'Studio', isRecommended: true }]" :rows="[{ feature: 'Shows', values: { solo: '1', studio: '3' } }, { feature: 'Stats', values: { studio: true } }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | `string` | required | The section heading; it also names the table. |
| `plans` | `ComparisonPlan[]` (`{ id, name, isRecommended? }`) | required | Columns. |
| `rows` | `ComparisonRow[]` (`{ feature, values }`) | required | `values` is keyed by plan id: `true`/`false` draws a mark, a string is shown as written, a missing key means no. |
| `featureLabel` | `string` | `"Feature"` | First column header, for screen readers. |
| `recommendedLabel` / `includedLabel` / `notIncludedLabel` | `string` | `"Recommended"` / `"Included"` / `"Not included"` | Badge and screen reader texts. |
| `headingLevel` | `1`-`6` | `2` | Heading tag. |

No slots, no emits. Same as React.
