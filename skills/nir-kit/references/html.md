# Prism without React (plain HTML, CSS and JS)

Use this for static sites, server-rendered templates (PHP, Django, Rails, Go, Astro, 11ty) and
any project with no React. The components are the same; here each one is a block of markup (a
"recipe") styled by the same stylesheet, and a small dependency-free ES module supplies the
behaviour React state provided.

## Set up

```bash
mkdir -p <project>/assets/prism
cp <kit>/prebuilt/prism.css <project>/assets/prism/prism.css
cp -R <kit>/packages/html/src <project>/assets/prism/js
```

These create a folder in the project and copy files into it; nothing from the kit is run. To refresh a copy after the kit changes,
delete the folder and copy again.

This writes one flattened `prism.css` (tokens and every component, no bundler needed) and a `js/`
folder. Then in every page:

```html
<html lang="en" style="color-scheme: light dark">
<head>
  <link rel="stylesheet" href="/assets/prism/prism.css">
  <script type="module" src="/assets/prism/js/index.js"></script>
</head>
<body class="pz" style="--pz-hue: 200; background: var(--pz-ground)">
```

- `class="pz"` is the scope (the React `PrismScope`). Tokens exist only inside it. Set
  `--pz-hue`, `--pz-font-display` and `--pz-font-body` on it. Scopes nest.
- `index.js` wires every component on the page when it loads. After inserting markup later
  (fetch, htmx, a template), call `init(container)`; it skips what is already wired.
- Everything in SKILL.md sections 2 and 3 (hue, spark, tokens, page shell, heading levels) applies
  unchanged.

## Find the markup for a component

Recipes live in the repository at `<kit>/packages/html/recipes/<group>.html` (`<kit>` is the kit's repository; see "Find the kit" in
SKILL.md), one block per component:

```html
<!-- pz:Tabs
What to change, which attributes carry state, which events fire, related JS functions.
-->
<div class="pz-tabs">...</div>
<!-- /pz:Tabs -->
```

Find one with `grep -n "pz:Tabs" <kit>/packages/html/recipes/*.html` and read just that block; the
files are long. Groups match the table in SKILL.md: `core`, `navigation`, `forms`, `overlays`,
`display`, `widgets`, `sections`. A working page for each group is in `<kit>/packages/html/demo/`.

Copy the markup exactly. The stylesheet depends on the classes, attributes and element order, so
change text, ids, counts and the documented `data-pz-*` values and nothing else. Ids referenced by
`for`, `aria-controls`, `aria-labelledby` and `popovertarget` must be unique per page; rename them
together when a recipe is used twice.

## Behaviour

Import what is needed from `js/index.js`:

```html
<script type="module">
  import { toast } from "/assets/prism/js/index.js";

  document.addEventListener("pz:valuechange", (event) => {
    console.log(event.target, event.detail.value);
  });
  document.querySelector("#save").addEventListener("click", () => {
    toast({ title: "Episode saved", tone: "success" });
  });
</script>
```

**Events** bubble from the component's root element and carry their data in `event.detail`.

| Event | Fired by | Detail |
| --- | --- | --- |
| `pz:valuechange` | Segmented, Slider, OrbitTimeline, Tabs, Pagination, Select, Textarea, RadioCards, NumberStepper, OtpInput, TagInput, Rating, SearchField, CompareSlider | `{ value }` |
| `pz:select` | Dock (`{ id }`), Menu (`{ value }`), Stepper with buttons (`{ value, index }`) | see left |
| `pz:send` | PromptBox | `{ text }` |
| `pz:run` | CommandPalette | `{ id }` |
| `pz:complete` | OtpInput, when every box is filled | `{ value }` |
| `pz:fileschange` | FileDrop | `{ files }` |
| `pz:sortchange` | DataTable | `{ columnId, direction }` |
| `pz:remove` | Tag | `{ label }` |
| `pz:dismiss` | Banner; NotificationStack (`{ id, item }`) | see left |
| `pz:close` | Drawer | none |
| `pz:markallread` | NotificationStack | `{ count }` |
| `pz:pausedchange` | LiveCounter | `{ isPaused }` |
| `pz:rangechange` | RevenueCard | `{ value, range }` |
| `pz:billingchange` | PricingTable | `{ value }` |
| `pz:subscribe` | NewsletterForm | `{ email, waitUntil }` |
| `pz:valuechange` | Carousel | `{ value }` (index of the leading slide) |
| `pz:pausedchange` | RotatingWords, Carousel | `{ isPaused }` |
| `pz:flippedchange` | FlipCard | `{ isFlipped }` |
| `pz:activechange` | StickyStory | `{ id, index }` |

`NewsletterForm` needs a listener: call `event.detail.waitUntil(promise)` synchronously with the
request that stores the address. With no listener the form reports an error, so that it never
claims success for an address nobody saved.

**Functions** stand in for React props that change at runtime. Setters do not fire events.

- Feedback: `toast(options)`, `configureToasts(options)`, `openDrawer(dialog)`,
  `closeDrawer(dialog)`, `setProgress(ring, value, options)`, `setFieldError(field, message)`,
  `setMeter(meter, options)`, `setPasswordStrength(field, strength, labels)`
- Navigation: `setTab(tabs, value)`, `setPage(pagination, page)`, `setStep(stepper, value)`
- Data: `sortDataTable(table, sort)`, `setCompareValue(compare, value)`,
  `setSparklineValues(figure, values, format)`, `renderBarChart(figure, options)`,
  `renderDonutChart(figure, options)`, `barChartMarkup`, `donutChartMarkup`,
  `computeBarHeights`, `computeDonutArcs`
- Widgets: `setLiveCounterValue`, `setLiveCounterPaused`, `pushNotification`,
  `selectRevenueRange`, `appendChatMessage`, `setChatWriting`, `areaChartPaths`,
  `goalRingGeometry`, `heatmapLayout`, `numberFormatOf`

Each function's parameters are documented in JSDoc above it in `<kit>/packages/html/src/<group>*.js`
and summarised in the matching recipe comment. Dialogs and drawers open from any element with
`data-pz-dialog-open="<dialog id>"` or `data-pz-drawer-open="<dialog id>"`, with no script.

## Motion

The motion group has its own recipes, `<kit>/packages/html/recipes/motion-entrance.html`,
`motion-light.html` and `motion-scroll.html`, and is wired by the same `js/index.js`. Markup is
written in its plain, readable form (a headline, a number, both faces of a card); the script
adds the animation, and with scripting off the page still shows everything. Functions for
changing things later: `setOdometerValue`, `setRotatorPaused`, `splitText`, `animateListChange`,
`insertListItem`, `removeListItem`, `reorderListItems`, `setAuroraPaused`, `setBeamActive`,
`setFlipped`, `burst`, `setCarouselIndex`, `setCarouselPaused`. A confetti burst can also be
fired from any element with `data-pz-confetti-burst="<id of the confetti element>"`.

## Monitoring

The system monitoring group has its recipes in `<kit>/packages/html/recipes/monitoring.html`,
wired by the same `js/index.js`. The markup is the finished picture; script adds the chart
readout, map tracing, the traffic pause and Acknowledge buttons (`pz:acknowledge` with `{ id }`).
Functions for new data: `setStatusGlyph`, `setStatusHeadline`, `setHealthTile`, `setTimeSeries`,
`setMetricGauge`, `setResourceMeters`, `setServiceMap`, `setServiceMapPaused`,
`setIncidentTimeline`, `setAlertFeed`, `acknowledgeAlert`.

## Differences from the React kit

- Components that React kept controlled change themselves here and then fire their event
  (Dock's current item, a removed Tag, a dismissed notification).
- Charts, rings and the heatmap are static markup with computed numbers. The recipe comment gives
  the formula; for data known only at runtime use the render or geometry functions above.
- Marquee content is pasted twice by hand; nothing clones it.
- A component with broken markup is reported in the console and skipped; the rest still work.
- Some generated text is English only (pagination "Page N", stepper state words).
- Checked in Chrome only, with scripted events. Real keyboard and screen-reader use, Firefox and
  Safari were not checked.
