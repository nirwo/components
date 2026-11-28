# Prism elements: sections

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/sections.js"></script>
```

Page sections as custom elements. Each renders the markup of its recipe in
`packages/html/recipes/sections.html` into its own light DOM.

Shared rules:

- Buttons, links and badges are plain kit markup that you write (`class="pz-btn"`,
  `class="pz-badge"`), placed with a `slot` attribute. Sections do not depend on `<pz-button>`.
- Where React takes a node (`lede`, `note`, `body`, `hint`, `description`, `legal`, `brand`), use
  the attribute for plain text or a child with `slot="<name>"` for markup. The child wins. It is
  placed as written, so use a `<span>` rather than a `<p>`.
- `heading-level` (1 to 6, default 2) sets the section title's tag. Item headings sit one level
  below it. Any other value falls back to 2.
- A required attribute that is missing logs a `console.error` and renders nothing.
- List props (`"json"` type) can be set as a property, a JSON attribute, or a child
  `<script type="application/json" data-prop="plans">`.
- `className` has no counterpart: the host is `display: contents`, so style the section inside it.

## `<pz-hero>`

```html
<pz-hero headline="Your podcast, from first take to published" lede="Record, edit and publish in one place.">
  <button slot="primary-action" type="button" class="pz-btn" data-variant="primary" data-size="md">Start free</button>
  <a slot="secondary-action" class="pz-btn" data-variant="quiet" data-size="md" href="/sample">Hear a sample</a>
  <img slot="media" src="studio.png" alt="The Tideline editor">
</pz-hero>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headline` | string | required | The section title. |
| `lede` | string | none | Paragraph under the headline. |
| `note` | string | none | One short reassurance under the actions. |
| `media-position` / `mediaPosition` | `"start"` \| `"end"` | `"end"` | Side the media sits on when wide. |
| `heading-level` / `headingLevel` | number | `2` | Tag of the headline. |

Slots: `primary-action`, `secondary-action`, `media`, and `lede` / `note` for markup. The actions
row and the media box are left out when their slots are empty. Events: none.

## `<pz-feature-grid>`

```html
<pz-feature-grid heading="Everything between the microphone and the listener">
  <pz-feature title="Record everyone on their own track">
    <svg slot="icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">...</svg>
    Each voice is recorded locally at full quality.
  </pz-feature>
  <pz-feature title="Edit by deleting words">Cut a sentence and the audio follows.</pz-feature>
  <pz-feature title="Publish everywhere at once">One schedule for every directory.</pz-feature>
</pz-feature-grid>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | string | required | The section title. |
| `lede` | string | none | Paragraph under the title. |
| `features` | json `[{ title, body }]` | none | Plain-text features. When set, `<pz-feature>` children are ignored. |
| `heading-level` / `headingLevel` | number | `2` | Tag of the title. |

Children: three to six `<pz-feature title="...">`; the first is shown larger. Its content is the
body, and a child with `slot="icon"` is the decorative icon (give it `aria-hidden="true"`).
Slot: `lede`. Events: none.

Differs from React: a feature's `icon` is only available through `<pz-feature>`, not through the
`features` list.

## `<pz-pricing-table>`

```html
<pz-pricing-table heading="Pick the plan that fits your show" yearly-note="Yearly billing saves about two months.">
  <script type="application/json" data-prop="plans">
    [
      { "id": "solo", "name": "Solo", "price": { "monthly": "$12", "yearly": "$10" },
        "features": [{ "label": "Record up to 2 tracks", "isIncluded": true }] },
      { "id": "studio", "name": "Studio", "isRecommended": true, "price": { "monthly": "$29", "yearly": "$24" },
        "features": [{ "label": "Record up to 8 tracks", "isIncluded": true }] }
    ]
  </script>
  <a slot="action-solo" class="pz-btn" data-variant="quiet" data-size="md" href="/signup?plan=solo">Choose Solo</a>
  <a slot="action-studio" class="pz-btn" data-variant="primary" data-size="md" href="/signup?plan=studio">Choose Studio</a>
</pz-pricing-table>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | string | required | The section title. |
| `lede` | string | none | Paragraph under the title. |
| `plans` | json `[{ id, name, description?, price: { monthly, yearly }, features: [{ label, isIncluded }], isRecommended? }]` | `[]` | Two to four plans, cheapest first. |
| `value` | `"monthly"` \| `"yearly"` | none | The billing period shown. Follows the visitor's choice. |
| `default-value` / `defaultValue` | `"monthly"` \| `"yearly"` | `"monthly"` | Period shown first when `value` is unset. |
| `billing-label` / `billingLabel` | string | `"Billing"` | Legend of the billing choice. |
| `monthly-label` / `monthlyLabel` | string | `"Monthly"` | |
| `yearly-label` / `yearlyLabel` | string | `"Yearly"` | |
| `yearly-note` / `yearlyNote` | string | none | Short line under the billing choice. |
| `period-labels` / `periodLabels` | json `{ monthly, yearly }` | `"per month"`, `"per month, billed yearly"` | Text after each price. |
| `recommended-label` / `recommendedLabel` | string | `"Recommended"` | Badge on the recommended plan. |
| `included-label` / `includedLabel` | string | `"Included"` | Screen-reader text before an included feature. |
| `not-included-label` / `notIncludedLabel` | string | `"Not included"` | |
| `heading-level` / `headingLevel` | number | `2` | Tag of the title. |

Slots: `action-<plan id>` for each plan's call to action, and `lede`.

Events: `pz:billingchange` with `detail: { value }` when the visitor picks a period.

Differs from React: a plan's `action` is a slotted child, not part of the plan data. Setting
`value` re-renders without firing the event. Once the visitor has switched, or `value` was set as a
property, change it through the property: a later `value` attribute is not read.

## `<pz-testimonial-wall>`

```html
<pz-testimonial-wall heading="Producers who got their evenings back">
  <pz-testimonial name="Ines Varga" role="Producer, The Long Harbour" is-featured>
    <img slot="avatar" src="ines.jpg" alt="" width="40" height="40">
    We used to lose a day to syncing tracks.
  </pz-testimonial>
  <pz-testimonial name="Tobias Reuel">The first editing tool my co-host was willing to learn.</pz-testimonial>
</pz-testimonial-wall>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | string | required | The section title. |
| `lede` | string | none | Paragraph under the title. |
| `testimonials` | json `[{ quote, name, role?, isFeatured? }]` | none | Plain-text quotes. When set, `<pz-testimonial>` children are ignored. |
| `heading-level` / `headingLevel` | number | `2` | Tag of the title. |

Children: `<pz-testimonial name="..." role="..." is-featured>`; its content is the quote and a child
with `slot="avatar"` is the portrait. Featured quotes are moved to the front. Slot: `lede`.
Events: none.

Differs from React: `avatar` is only available through `<pz-testimonial>`; `id` is not needed.

## `<pz-faq-section>`

```html
<pz-faq-section heading="Questions before you press record" is-exclusive>
  <pz-faq-item question="Do my guests need an account?">No. You send a link.</pz-faq-item>
  <pz-faq-item question="Can I change plans later?" open>Any time, from <a href="/settings">Settings</a>.</pz-faq-item>
</pz-faq-section>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | string | required | The section title. |
| `lede` | string | none | Paragraph beside the questions. |
| `items` | json `[{ question, answer }]` | none | Plain-text questions. When set, `<pz-faq-item>` children are ignored. |
| `is-exclusive` / `isExclusive` | boolean | `false` | Opening one question closes the last. |
| `heading-level` / `headingLevel` | number | `2` | Tag of the title. |

Children: `<pz-faq-item question="...">` with the answer as content; add `open` to start opened
(from the recipe; React has no such option). Slot: `lede`. Events: none of Prism's; the native
`toggle` event fires on each `<details>`.

## `<pz-cta-band>`

```html
<pz-cta-band headline="Record your next episode on Tideline" body="Your first three episodes are free.">
  <button slot="actions" type="button" class="pz-btn" data-variant="primary" data-size="md">Start recording free</button>
  <a slot="actions" class="pz-btn" data-variant="quiet" data-size="md" href="/import">Import a show</a>
</pz-cta-band>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headline` | string | required | The section title. |
| `body` | string | none | One sentence under the headline. |
| `heading-level` / `headingLevel` | number | `2` | Tag of the headline. |

Slots: `actions` (one or two children, each with `slot="actions"`), and `body`. Events: none.

## `<pz-site-footer>`

```html
<pz-site-footer brand="Tideline" description="A podcast studio." legal="© 2026 Tideline Audio."
  columns='[{ "heading": "Product", "links": [{ "label": "Pricing", "href": "/pricing", "isCurrent": true }] },
            { "heading": "Company", "links": [{ "label": "About", "href": "/about" }] }]'>
  <span slot="meta" class="pz-badge" data-tone="primary">All systems normal</span>
</pz-site-footer>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `brand` | string | required (or `slot="brand"`) | Product name as text. |
| `description` | string | none | One line under the brand. |
| `columns` | json `[{ heading, links: [{ label, href, isCurrent? }] }]` | `[]` | Two to four link groups; each is a `nav` named by its heading. |
| `legal` | string | none | Copyright and other legal text. |
| `heading-level` / `headingLevel` | number | `2` | Tag of the group headings. |

Slots: `brand` (a logo), `meta` (end of the bottom row), and `description` / `legal` for markup.
The bottom row is left out when there is neither `legal` nor `meta`. Events: none.

## `<pz-stat-band>`

```html
<pz-stat-band stats='[{ "label": "Episodes published last year", "value": "41,000" },
                      { "label": "Feed uptime", "value": "99.98%" },
                      { "label": "Countries with active shows", "value": "63" }]'></pz-stat-band>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `stats` | json `[{ label, value }]` | `[]` | Three or four numbers, already formatted. |

No children, slots or events.

## `<pz-logo-row>`

```html
<pz-logo-row caption="Shows made with Tideline every week" items='["The Long Harbour", "Margin Notes", "Kettle Hours"]'></pz-logo-row>

<pz-logo-row caption="Used by">
  <img src="harbour.svg" alt="The Long Harbour">
  <img src="margin.svg" alt="Margin Notes">
</pz-logo-row>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | string | required | Visible caption; it also names the list. |
| `items` | json `string[]` | none | Names as text. When set, children are ignored. |

Children: without `items`, each child element becomes one list item, so logos must carry their
own `alt`. Events: none.

## `<pz-newsletter-form>`

```html
<pz-newsletter-form label="Get the production letter" placeholder="you@yourshow.example"
  hint="One email a month. Unsubscribe from any issue."></pz-newsletter-form>
<script type="module">
  document.querySelector("pz-newsletter-form").addEventListener("pz:subscribe", (event) => {
    const request = fetch("/api/subscribe", { method: "POST", body: event.detail.email });
    event.detail.waitUntil(request.then((response) => { if (!response.ok) throw new Error("Refused"); }));
  });
</script>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | `"Email address"` | Label of the field. |
| `placeholder` | string | none | |
| `submit-label` / `submitLabel` | string | `"Subscribe"` | Button text. |
| `pending-label` / `pendingLabel` | string | `"Subscribing…"` | Button text while waiting. |
| `hint` | string | none | Consent line under the field. |
| `success-message` / `successMessage` | string | `"You are subscribed. Check your inbox to confirm."` | |
| `error-message` / `errorMessage` | string | `"We could not subscribe you. Check your connection and try again."` | |
| `invalid-message` / `invalidMessage` | string | `"Enter an email address like name@example.com."` | |

Slot: `hint` for markup.

Events: `pz:subscribe` with `detail: { email, waitUntil }`, fired after the address passes
validation. The listener must call `event.detail.waitUntil(promise)` synchronously: the form shows
the pending state until the promise settles, success if it resolves, the error if it rejects. If no
listener calls `waitUntil`, the error is shown and logged.

Differs from React: there is no `onSubscribe` prop; use the event. Changing an attribute re-renders
the form, which clears a typed address and the status line.

## `<pz-comparison-table>`

```html
<pz-comparison-table heading="Compare plans in detail">
  <script type="application/json" data-prop="plans">
    [{ "id": "solo", "name": "Solo" }, { "id": "studio", "name": "Studio", "isRecommended": true }]
  </script>
  <script type="application/json" data-prop="rows">
    [{ "feature": "Shows", "values": { "solo": "1", "studio": "3" } },
     { "feature": "Listener stats", "values": { "solo": false, "studio": true } }]
  </script>
</pz-comparison-table>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `heading` | string | required | The section title; it also names the table. |
| `plans` | json `[{ id, name, isRecommended? }]` | `[]` | One column per plan. |
| `rows` | json `[{ feature, values }]` | `[]` | `values` is keyed by plan id: `true` / `false` draw a mark, text is shown as written, a missing key means no. |
| `feature-label` / `featureLabel` | string | `"Feature"` | Header of the first column, for screen readers. |
| `recommended-label` / `recommendedLabel` | string | `"Recommended"` | Badge in the recommended column's header. |
| `included-label` / `includedLabel` | string | `"Included"` | Screen-reader text for a yes mark. |
| `not-included-label` / `notIncludedLabel` | string | `"Not included"` | |
| `heading-level` / `headingLevel` | number | `2` | Tag of the title. |

No children, slots or events. A number in `values` is shown as text.
