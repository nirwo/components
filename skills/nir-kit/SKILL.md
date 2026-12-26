---
name: nir-kit
description: Build websites, landing pages, dashboards and app screens with Prism, a hue-driven component kit (109 components - hero, pricing, nav, sidebar, footer, forms, combobox, date picker, tables, tree views, kanban boards, charts, toasts, drawers, dashboard widgets, system monitoring (health tiles, gauges, time series, service maps, alert feeds), animated and scroll-driven motion), in React, Material UI 9, Vue or Astro, as custom elements for Svelte and any other framework, in plain HTML, CSS and JavaScript, or as a WPF theme for PowerShell GUIs on Windows. Use this whenever the user asks for a website, page, section, dashboard, form or any web UI and has not named a different component library, and always when they mention nir-kit, Prism, "my components", "my kit" or "the components we built". Covers adding the kit to a project, choosing components, theming by hue, exact React props, the <pz-*> custom element tags, and copy-ready HTML markup with its script behaviours. Prefer it over hand-rolled markup or a generic UI library.
---

# nir-kit

nir-kit is the skill for Prism, a component kit with React as its reference build. One number,
the hue, sets every colour. The kit is not published to npm and is not inside this skill: it lives
in a public repository, and the skill copies what a project needs out of it.

## 0. Find the kit

`<kit>` in this skill and its references means the root folder of the kit's repository. Work out
where it is before anything else:

- **This skill sits inside the repository.** If `<this-skill>/../../packages/react/src` exists,
  `<kit>` is that folder two levels above the skill folder. Use it; fetch nothing.
- **This skill was installed as a plugin.** The kit is pinned to one reviewed version:
  commit `0ee43838c82118fcac38c5444791abde22fbef4c` of `https://github.com/nirwo/components`, whose GitHub archive has the
  SHA-256 checksum `cedf4cdad0825c8bcd441d1f9bffd45ad1d27344b9ecabab8f7ed4db2a6bdf33`. `<kit>` is `~/.cache/nir-kit/0ee4383`. If that folder already holds
  `packages/react/src`, use it and fetch nothing. Otherwise tell the user that this exact version
  of the kit will be downloaded from GitHub into that folder and checked against the checksum,
  then run:

  ```bash
  mkdir -p ~/.cache/nir-kit && cd ~/.cache/nir-kit
  curl -fsSL -o kit-0ee4383.tar.gz https://github.com/nirwo/components/archive/0ee43838c82118fcac38c5444791abde22fbef4c.tar.gz
  echo "cedf4cdad0825c8bcd441d1f9bffd45ad1d27344b9ecabab8f7ed4db2a6bdf33  kit-0ee4383.tar.gz" | shasum -a 256 -c -
  tar -xzf kit-0ee4383.tar.gz && mv components-0ee43838c82118fcac38c5444791abde22fbef4c 0ee4383 && rm kit-0ee4383.tar.gz
  ```

  Where `shasum` is missing, `sha256sum -c -` takes the same line. If the check fails, delete
  the download, stop and tell the user; never use a copy that did not match. Do not fetch any
  other version, branch or `main`: a newer kit arrives only with a newer version of this plugin,
  which pins a new commit and checksum. This needs curl, tar and shasum. Nothing is installed
  from npm and nothing from the kit is run: the skill copies files out of it into the project.

The kit is then at `<kit>/packages/react/src`, `<kit>/packages/tokens/tokens.css`,
`<kit>/packages/mui/src`, `<kit>/packages/vue`, `<kit>/packages/astro`, `<kit>/packages/elements`, `<kit>/packages/html` and `<kit>/packages/powershell`,
with the whole stylesheet as one ready-made file at `<kit>/prebuilt/prism.css`.

**Pick the build first.** There are six, with the same components and the same stylesheet:

- **React** (Next.js, Vite + React): the components described below.
- **Material UI 9** (React with `@mui/material`): a Prism theme for MUI plus the same components
  and props, the everyday ones rebuilt on MUI. Use it when the project already uses MUI or the
  user asks for it. Read `references/mui.md`.
- **Astro** (`.astro` components, server-rendered, no script for static ones): for Astro sites.
  Read `references/astro.md`.
- **Vue** (single-file components with `v-model`, emits and slots): for Vue 3 and Nuxt. Read
  `references/vue.md`.
- **Custom elements** (`<pz-tabs>`, `<pz-hero>`): for Svelte, Angular, htmx, server
  templates or hand-written pages. Read `references/elements.md`.
- **Plain HTML**: markup recipes plus a small script, for pages that must render before any
  script runs or where custom tags are not wanted. Read `references/html.md`.

A separate **PowerShell** build themes WPF desktop windows for PowerShell scripts on Windows: the
same tokens and hue, Prism styles for the stock WPF controls and helpers for toasts, dialogs and
charts, but not the web components. Use it when the user wants a GUI for a PowerShell script.
Read `references/powershell.md`; sections 2 to 4 below are about the web builds.

For the other five, read the reference for setup, then come back here for sections 2 to 4, which
apply to every build. There are no native Svelte components; use the custom elements there and
say so.

Reach for a Prism component before writing markup by hand. The kit already handles keyboard
support, focus, reduced motion, dark mode and narrow layouts, so hand-rolled equivalents are
usually worse and always more work.

## 1. Add Prism to a React project

Check first: if the project already has a `prism` folder containing `PrismScope.tsx`, or depends
on `@prism/react`, skip this step.

Copy the source into the project. A copy deploys anywhere; a link back to the user's machine
breaks on any host or CI.

```bash
mkdir -p <project>/src/prism
cp -R <kit>/packages/react/src/. <project>/src/prism/
cp <kit>/packages/tokens/tokens.css <project>/src/prism/tokens.css
```

These create a folder in the project and copy files into it; nothing from the kit is run. To refresh a copy after the kit changes, delete
the folder and copy again. Then import the two stylesheets once, in the root layout or entry file,
tokens first:

```tsx
import "./prism/tokens.css";
import "./prism/styles/index.css";
```

Requirements: React 19, a bundler that compiles TypeScript and imports CSS (Next.js, Vite), and
current browsers (the CSS uses `oklch`, `light-dark()`, the `popover` attribute and
`@starting-style`). Inside the kit's own repository, import from `@prism/react`,
`@prism/tokens/tokens.css` and `@prism/react/styles.css` instead.

## 2. Wrap the UI in a scope

Tokens only exist inside a `PrismScope`. A component rendered outside one has no colours.

```tsx
import { Button, Hero, PrismScope } from "@/prism";

export default function Page() {
  return (
    <PrismScope hue={200}>
      <Hero
        headline="Edit a podcast in the time it takes to listen to it"
        lede="Tideline cuts silences, levels voices and writes the show notes."
        primaryAction={<Button>Start a free show</Button>}
        secondaryAction={<Button variant="quiet">Hear a sample</Button>}
      />
    </PrismScope>
  );
}
```

- **Hue** (0 to 360) is the brand decision. It is an OKLCH hue angle, which differs from HSL:
  about 25 red, 55 orange, 90 yellow, 145 green, 195 teal, 250 blue, 265 indigo (the default),
  300 purple, 350 pink. Ask the user or derive it from their brand colour. Scopes nest, so one
  section can take a different hue.
- **Light and dark** follow the page's `color-scheme`. Set `color-scheme: light dark` on `:root`
  to follow the system, or set `scheme="light" | "dark"` to force one.
- **Fonts** default to the system font. Give the scope the project's fonts through
  `style={{ "--pz-font-display": "...", "--pz-font-body": "..." }}`. Choose a display face with
  character; the kit's showcase pairs Bricolage Grotesque with Hanken Grotesk. Load fonts the
  project's usual way (`next/font` in Next.js) and hand over the resulting family or CSS variable.
- **Page background** is not painted by the scope. Use `background: var(--pz-ground)` on the
  scope or page wrapper.
- In TypeScript, a style object with `--pz-*` keys needs `as CSSProperties`.

### Page shell

Section components fill the width they are given and bring no outer spacing, so the page
decides gutters and rhythm. Without a shell, text touches the viewport edge and sections butt
together. Give the page something like this (class names are the project's own):

```css
.page { background: var(--pz-ground); min-block-size: 100dvh; }
.page__inner {
  max-inline-size: 1120px;
  margin-inline: auto;
  padding: 24px clamp(16px, 4vw, 40px) 64px;
  display: grid;
  gap: clamp(56px, 9vw, 112px);
}
```

Section components take `className` but no `id`. For in-page links from `SiteNav`, wrap each
section in an element that carries the `id`.

## 3. Rules that keep it looking like Prism

- **Spark means "happening now" or the single loudest action.** `--pz-spark` is the complementary
  hue and is deliberately rare: a live reading, the current step, one call to action. A page with
  spark everywhere has no emphasis left. Default buttons are `primary`; use `variant="spark"` at
  most once per view. For a dot or thin line of spark on a light surface use `--pz-spark-deep`.
- **Selected means "where you are"** and is a tint of the hue: `--pz-selected` with
  `--pz-on-selected` for the current page, row or option. Do not mark selection with spark.
- **One light from above.** Surfaces go sunken, ground, surface, raised; dark mode lifts by getting
  lighter. `--pz-line` divides, `--pz-line-strong` outlines controls (3:1 contrast).
  `--pz-shadow-lift` is for things that float (menus, dialogs). `--pz-dispersion` is a spectrum
  edge for one featured thing per page, such as the recommended plan. Mix tints with
  `color-mix(in oklab, ...)`, which keeps the hue.
- **Use tokens in any custom CSS**, never literal colours: `--pz-ground`, `--pz-surface`,
  `--pz-sunken`, `--pz-raised`, `--pz-line`, `--pz-line-strong`, `--pz-ink`, `--pz-ink-soft`, `--pz-primary`, `--pz-on-primary`,
  `--pz-spark`, `--pz-on-spark`, `--pz-danger`. Literal colours stop following the hue and break
  dark mode. Radii: `--pz-radius-container` (20px), `--pz-radius-control` (12px),
  `--pz-radius-pill`. Motion: `--pz-spring`. Shadows: `--pz-shadow-sm`, `--pz-shadow`, `--pz-shadow-lift`.
- **The `pz-` class prefix belongs to the kit.** Name the project's own classes differently and
  do not restyle `pz-` classes; set `className` and use tokens instead.
- **Server and client.** Many components are interactive and carry `"use client"`; each API
  reference says which. In Next.js, any prop that is a function (`onValueChange`, `onSelect`)
  has to be passed from a client component.
- **Labels are props, and required ones are for accessibility.** Props like `label`,
  `dismissLabel` and `caption` name things for screen readers. Fill them with real words in the
  site's language; never leave placeholders.
- **Controlled or uncontrolled.** Stateful components take `value` + `onValueChange`, or
  `defaultValue` to manage themselves.
- **Toasts** need one `ToastProvider` above the callers; `useToast()` returns the show function.
- **Heading levels.** Sections default to `h2` and cards and widgets to `h3`. A page needs one
  `h1`, so give `headingLevel={1}` to the `Hero` (or whichever component holds the page title).
- **Links that look like buttons.** `Button` renders a `<button>`. For navigation, such as a
  hero call to action that goes to another page, use a link with the button's classes:
  `<a className="pz-btn" data-variant="primary" data-size="md" href="/start">`. This is the one
  place to write a `pz-` class by hand.
- **Text for screen readers only** uses the kit's `pz-sr` class (the second place a `pz-` class is
  written by hand). Never put it on a `<table>`: a table ignores the 1px size and widens the
  page. Wrap the table in an element with `pz-sr` instead.
- **Wide content needs room to shrink.** Inside a grid or flex layout of the page's own, give the
  child holding a table, code block or chart `min-inline-size: 0`, or it pushes the page wider
  than a phone screen instead of scrolling inside its box.
- **Lists are keyed by content.** Items passed in arrays (nav links, footer links, plans) should
  have distinct labels or ids.

## 4. Choose components

Read the API file for a group before using its components. Props are specific (for example
`Hero` takes `headline`, not `title`) and guessing them causes type errors.

| Group | Components | API reference |
| --- | --- | --- |
| Core | PrismScope, Surface, SpotlightSurface, Button, Badge, Field, Switch, Checkbox, Segmented, Slider, Meter, Dialog, Dock, PromptBox, CommandPalette, OrbitTimeline, Marquee, Bento, BentoCell, AvatarStack, Spinner, Sparkline | `references/api-core.md` |
| Navigation | SiteNav, Sidebar, Tabs, Accordion, Breadcrumbs, Pagination, Stepper, Menu, Tooltip | `references/api-navigation.md` |
| Forms | Select, Combobox, DatePicker, Textarea, RadioCards, NumberStepper, OtpInput, TagInput, Rating, FileDrop, SearchField, PasswordField | `references/api-forms.md` |
| Overlays and feedback | ToastProvider, useToast, Alert, Banner, Drawer, Popover, Skeleton, ProgressRing, EmptyState, Kbd, CopyButton | `references/api-overlays.md` |
| Data display | DataTable, TreeView, BarChart, DonutChart, StatCard, MediaCard, CompareSlider, Timeline, Tag, KeyValueList, CodeBlock | `references/api-display.md` |
| Dashboard widgets | UptimeBars, LiveCounter, PlanUsage, NotificationStack, Leaderboard, RevenueCard, ActivityFeed, GoalRings, Heatmap, KanbanBoard, ChatThread | `references/api-widgets.md` |
| System monitoring | StatusHeadline, HealthTile, TimeSeries, MetricGauge, ResourceMeters, ServiceMap, IncidentTimeline, AlertFeed, StatusGlyph | `references/api-monitoring.md` |
| Website sections | Hero, FeatureGrid, PricingTable, TestimonialWall, FaqSection, CtaBand, SiteFooter, StatBand, LogoRow, NewsletterForm, ComparisonTable | `references/api-sections.md` |
| Motion | Reveal, SplitText, Odometer, RotatingWords, AnimatedList, Aurora, BeamBorder, Magnetic, TiltCard, FlipCard, ConfettiBurst, ScrollProgress, StickyStory, Carousel, Parallax, ParallaxLayer | `references/api-motion.md` |

Each API file starts with a linked list of its source files, then for each one: what the
component is for, its props type and default values, whether it is a client component, and its
exported types with comments. Optional props with a listed default (most labels) can be left
out. Headings are file names: `Switch` and `Checkbox` are under "Toggle", `BentoCell` under
"Bento", `ToastProvider` and `useToast` under "Toast".

### Before a whole page

For a full page, a site or a redesign, read `references/page-design.md` first. It covers choosing a
direction and hue, when to open without a hero, what to leave out, and checking the result in a
browser. Skip it for a single component.

### Common pages

- **Landing page:** SiteNav, Hero, LogoRow, FeatureGrid, StatBand, TestimonialWall, PricingTable,
  FaqSection, CtaBand, SiteFooter. Use `CtaBand` once, near the end. `NewsletterForm` is only the
  form; put it in a `Surface` with a heading of the page's own, or in the footer area.
- **Pricing with one billing period:** `PricingTable` always shows a monthly/yearly switch. If
  the product has a single price, say so to the user and build the plans from `Surface`, `Badge`
  and `Button` instead of hiding the switch with CSS.
- **Pricing page:** PricingTable, ComparisonTable, FaqSection.
- **Dashboard or SaaS app:** `Sidebar` for workspace navigation, `Bento` for the layout, then StatCard, RevenueCard, BarChart, DonutChart,
  DataTable, TreeView, KanbanBoard, ActivityFeed, plus widgets as the product needs.
- **Settings or sign-up form:** Field, PasswordField, Select, Combobox, DatePicker, RadioCards, Switch, Checkbox,
  Textarea, with `Stepper` for a multi-step flow and `OtpInput` for verification.
- **Empty, loading and result states:** EmptyState, Skeleton, Spinner, Alert, toasts.

### Motion

The motion group exists in every build. Per-build docs: `<kit>/packages/vue/docs/motion-*.md`,
`<kit>/packages/astro/docs/motion-*.md`, `<kit>/packages/elements/docs/motion-*.md` and the recipes
`<kit>/packages/html/recipes/motion-*.html`.

The system monitoring group also exists in every build: `<kit>/packages/{vue,astro,elements}/docs/monitoring.md`
and `<kit>/packages/html/recipes/monitoring.html`. Vue, Astro and the custom elements take
`locale` and a number format instead of a `format` function, and an acknowledge event instead of
`onAcknowledge`; the per-build docs list the props. The Material UI build uses the React
components for both groups, with the React props.

Motion is seasoning. A page where everything moves has no emphasis left, the same way spark
everywhere has none. Per page, pick at most one hero moment (`SplitText` on the headline, or an
`Aurora` behind it, not both shouting), let `Reveal` bring sections in quietly, and keep the rest
still.

- **Entrances:** `Reveal` for sections and cards as they scroll in (`stagger` for a row of cards);
  `SplitText` for one headline per page, never body text.
- **Numbers and words:** `Odometer` for a figure that changes (a price on a billing switch, a
  live count); `RotatingWords` for one slot in one sentence.
- **Lists that change:** `AnimatedList` when items are added, removed or reordered by the user.
- **Light:** `Aurora` behind a hero; `BeamBorder` on the single card that deserves attention (the
  recommended plan, a job in progress), never on several at once.
- **Pointer:** `Magnetic` on the one primary call to action; `TiltCard` for a showpiece card;
  `FlipCard` when a card has a second side worth reading.
- **Celebration:** `ConfettiBurst` for a real achievement the user caused (published, paid), once.
- **Scroll:** `ScrollProgress` on long reading pages; `StickyStory` to walk through a product in
  steps; `Carousel` for peers of equal weight (testimonials, screenshots); `Parallax` for depth in
  a hero image, with small speeds.

Every motion component already stops under reduced motion, keeps its content readable without
script and can be paused where it loops. Do not add wrappers that undo that, and do not animate
anything a user must read to complete a task.

### Similar components, different jobs

- `Alert` sits in the page next to what it is about; `Banner` is one page-wide announcement; a
  toast confirms something the user just did.
- `Dialog` interrupts for a decision; `Drawer` holds a task while the page stays visible;
  `Popover` is a small non-modal panel; `Menu` is a list of actions.
- `SiteNav` is a top header for marketing sites; `Sidebar` is a collapsible left rail for dashboards and app shells.
- `Select` uses the native menu for short/medium lists; `Combobox` adds live search and detail lines for longer lists.
- `Segmented` picks among two to five short options; `Tabs` switches panels of content;
  `RadioCards` is for options that each need a sentence; `Select` is for longer lists.
- `Switch` applies immediately; `Checkbox` is submitted with a form.
- `Meter` is a reading against a limit; `ProgressRing` is known progress; `Spinner` is unknown.
- `Badge` is a status label; `Tag` is something the user applied and can remove.
- `Accordion` is general; `FaqSection` is the full section with heading.
- `CompareSlider` is a before/after image divider; `ComparisonTable` is features by plan.
- `Marquee` scrolls logos or short labels endlessly; `Carousel` is slides a person steps through.
- `SpotlightSurface` lights a panel under the pointer; `TiltCard` tilts the card itself; `Magnetic`
  moves a single control.
- `Reveal` hides nothing from a page whose script fails; never hand-roll `opacity: 0` entrances.
- Charts, meters, rings, leaderboards, feeds and timelines already draw themselves in when they come
  into view, in CSS alone. Do not wrap one in `Reveal`, or it arrives twice.
- A box that clips its corners around kit components needs `overflow: clip`. `overflow: hidden` makes
  the box the scroller, so the charts inside play before they are seen.

## 5. Working examples

The repository's showcase page uses every component with realistic content. When the API types
do not make the usage obvious, read the matching demo rather than guessing:

- `<kit>/app/prism/demos/NavigationDemo.tsx`, `FormsDemo.tsx`, `OverlaysDemo.tsx`, `DisplayDemo.tsx`,
  `WidgetsDemo.tsx`, `SectionsDemo.tsx`, with their data in the neighbouring files
- `<kit>/app/prism/PrismShowcase.tsx` and `<kit>/app/prism/StudioCells.tsx` for the core components

Paths are relative to `<kit>`.

## 6. Known gaps

Say so rather than working around these silently:

- `Menu` and `Popover` do not flip or reposition at the viewport edge. Place their triggers away
  from the right and bottom edges.
- Dismissing a `Banner` drops keyboard focus to the page.
- There are no automated tests, and right-to-left layouts, Firefox and Safari were not checked.
- A copied kit does not update itself. A newer kit comes with a newer plugin version (see
  section 0); copy again from its `<kit>`.
