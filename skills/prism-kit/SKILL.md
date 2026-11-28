---
name: prism-kit
description: Build React websites, landing pages, dashboards and app screens with Prism, the user's own hue-driven component kit (80 components - hero, pricing, nav, footer, forms, tables, charts, toasts, drawers, dashboard widgets). Use this whenever the user asks for a website, page, section, dashboard, form or any React UI and has not named a different component library, and always when they mention Prism, "my components", "my kit" or "the components we built". Covers adding the kit to a project, choosing components, theming by hue, and the exact props. Prefer it over hand-rolled markup or a generic UI library.
---

# Prism kit

Prism is a React 19 component kit written by the user. One number, the hue, sets every colour. The
source lives in the `componentsreact` repository, three folders above this file
(`packages/react/src` and `packages/tokens/tokens.css`). It is not published to npm.

Reach for a Prism component before writing markup by hand. The kit already handles keyboard
support, focus, reduced motion, dark mode and narrow layouts, so hand-rolled equivalents are
usually worse and always more work.

## 1. Add Prism to the project

Check first: if the project already has a `prism` folder containing `PrismScope.tsx`, or depends
on `@prism/react`, skip this step.

Copy the source into the project. A copy deploys anywhere; a link back to the user's machine
breaks on any host or CI.

```bash
node <this-skill>/scripts/add-prism.mjs <project>/src/prism
```

Use `--update` to refresh an existing copy. Then import the two stylesheets once, in the root
layout or entry file, tokens first:

```tsx
import "./prism/tokens.css";
import "./prism/styles/index.css";
```

Requirements: React 19, a bundler that compiles TypeScript and imports CSS (Next.js, Vite), and
current browsers (the CSS uses `oklch`, `light-dark()`, the `popover` attribute and
`@starting-style`). Inside the `componentsreact` repo itself, import from `@prism/react`,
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

- **Hue** (0 to 360) is the brand decision. Ask the user or derive it from their brand colour.
  Scopes nest, so one section can take a different hue.
- **Light and dark** follow the page's `color-scheme`. Set `color-scheme: light dark` on `:root`
  to follow the system, or pass `scheme="light" | "dark"` to force one.
- **Fonts** default to the system font. Give the scope the project's fonts through
  `style={{ "--pz-font-display": "...", "--pz-font-body": "..." }}`. Choose a display face with
  character; the kit's showcase pairs Bricolage Grotesque with Hanken Grotesk.
- **Page background** is not painted by the scope. Use `background: var(--pz-ground)` on the
  scope or page wrapper.

## 3. Rules that keep it looking like Prism

- **Spark means selected or the single loudest action.** `--pz-spark` is the complementary hue
  and is deliberately rare: the recommended pricing plan, the active item. A page with spark
  everywhere has no emphasis left. Default buttons are `primary`; use `variant="spark"` at most
  once per view.
- **Use tokens in any custom CSS**, never literal colours: `--pz-ground`, `--pz-surface`,
  `--pz-sunken`, `--pz-line`, `--pz-ink`, `--pz-ink-soft`, `--pz-primary`, `--pz-on-primary`,
  `--pz-spark`, `--pz-on-spark`, `--pz-danger`. Literal colours stop following the hue and break
  dark mode. Radii: `--pz-radius-container` (22px), `--pz-radius-control` (14px),
  `--pz-radius-pill`. Motion: `--pz-spring`. Shadows: `--pz-shadow-sm`, `--pz-shadow`.
- **The `pz-` class prefix belongs to the kit.** Name the project's own classes differently and
  do not restyle `pz-` classes; pass `className` and use tokens instead.
- **Server and client.** Many components are interactive and carry `"use client"`; each API
  reference says which. In Next.js, any prop that is a function (`onValueChange`, `onSelect`)
  has to be passed from a client component.
- **Labels are props, and required ones are for accessibility.** Props like `label`,
  `dismissLabel` and `caption` name things for screen readers. Fill them with real words in the
  site's language; never leave placeholders.
- **Controlled or uncontrolled.** Stateful components take `value` + `onValueChange`, or
  `defaultValue` to manage themselves.
- **Toasts** need one `ToastProvider` above the callers; `useToast()` returns the show function.

## 4. Choose components

Read the API file for a group before using its components. Props are specific (for example
`Hero` takes `headline`, not `title`) and guessing them causes type errors.

| Group | Components | API reference |
| --- | --- | --- |
| Core | PrismScope, Surface, SpotlightSurface, Button, Badge, Field, Switch, Checkbox, Segmented, Slider, Meter, Dialog, Dock, PromptBox, CommandPalette, OrbitTimeline, Marquee, Bento, BentoCell, AvatarStack, Spinner, Sparkline | `references/api-core.md` |
| Navigation | SiteNav, Tabs, Accordion, Breadcrumbs, Pagination, Stepper, Menu, Tooltip | `references/api-navigation.md` |
| Forms | Select, Textarea, RadioCards, NumberStepper, OtpInput, TagInput, Rating, FileDrop, SearchField, PasswordField | `references/api-forms.md` |
| Overlays and feedback | ToastProvider, useToast, Alert, Banner, Drawer, Popover, Skeleton, ProgressRing, EmptyState, Kbd, CopyButton | `references/api-overlays.md` |
| Data display | DataTable, BarChart, DonutChart, StatCard, MediaCard, CompareSlider, Timeline, Tag, KeyValueList, CodeBlock | `references/api-display.md` |
| Dashboard widgets | UptimeBars, LiveCounter, PlanUsage, NotificationStack, Leaderboard, RevenueCard, ActivityFeed, GoalRings, Heatmap, ChatThread | `references/api-widgets.md` |
| Website sections | Hero, FeatureGrid, PricingTable, TestimonialWall, FaqSection, CtaBand, SiteFooter, StatBand, LogoRow, NewsletterForm, ComparisonTable | `references/api-sections.md` |

Each API file starts with a linked list of its components, then for each one: a sentence on what
it is for, whether it is a client component, and its exported types with comments.

### Common pages

- **Landing page:** SiteNav, Hero, LogoRow, FeatureGrid, StatBand, TestimonialWall, PricingTable,
  FaqSection, CtaBand, SiteFooter. Use `CtaBand` once, near the end.
- **Pricing page:** PricingTable, ComparisonTable, FaqSection.
- **Dashboard:** `Bento` for the layout, then StatCard, RevenueCard, BarChart, DonutChart,
  DataTable, ActivityFeed, plus widgets as the product needs.
- **Settings or sign-up form:** Field, PasswordField, Select, RadioCards, Switch, Checkbox,
  Textarea, with `Stepper` for a multi-step flow and `OtpInput` for verification.
- **Empty, loading and result states:** EmptyState, Skeleton, Spinner, Alert, toasts.

### Similar components, different jobs

- `Alert` sits in the page next to what it is about; `Banner` is one page-wide announcement; a
  toast confirms something the user just did.
- `Dialog` interrupts for a decision; `Drawer` holds a task while the page stays visible;
  `Popover` is a small non-modal panel; `Menu` is a list of actions.
- `Segmented` picks among two to five short options; `Tabs` switches panels of content;
  `RadioCards` is for options that each need a sentence; `Select` is for longer lists.
- `Switch` applies immediately; `Checkbox` is submitted with a form.
- `Meter` is a reading against a limit; `ProgressRing` is known progress; `Spinner` is unknown.
- `Badge` is a status label; `Tag` is something the user applied and can remove.
- `Accordion` is general; `FaqSection` is the full section with heading.
- `CompareSlider` is a before/after image divider; `ComparisonTable` is features by plan.

## 5. Working examples

The repository's showcase page uses every component with realistic content. When the API types
do not make the usage obvious, read the matching demo rather than guessing:

- `app/prism/demos/NavigationDemo.tsx`, `FormsDemo.tsx`, `OverlaysDemo.tsx`, `DisplayDemo.tsx`,
  `WidgetsDemo.tsx`, `SectionsDemo.tsx`, with their data in the neighbouring files
- `app/prism/PrismShowcase.tsx` and `app/prism/StudioCells.tsx` for the core components

Paths are relative to the repository root, three folders above this file.

## 6. Known gaps

Say so rather than working around these silently:

- `Menu` and `Popover` do not flip or reposition at the viewport edge. Place their triggers away
  from the right and bottom edges.
- Dismissing a `Banner` drops keyboard focus to the page.
- There are no automated tests, and right-to-left layouts, Firefox and Safari were not checked.
- A copied kit does not update itself. Rerun the add script with `--update` after the kit changes.

## Keeping this skill current

After components are added or their props change, regenerate the API references:

```bash
node <this-skill>/scripts/generate-api.mjs <repo>/packages/react/src
```

New components also need a line in the table in section 4.
