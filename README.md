# Cairn

Looking for the Claude skill? See [Install and onboard nir-kit](docs/install.md).

Cairn is an original React component library of dashboard instruments: token budgets, gauges, knobs, empty states, and team activity. The shapes are familiar. The drawings, names, and styling are not taken from any commercial kit.

The gallery is a Next.js App Router app. Every instrument is one self-contained file under `components/<category>/`, styled with Tailwind utility classes (including `dark:`) and no component-library dependency.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Gallery with live previews |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:generated` | Fails when a generated copy no longer matches its source |
| `npm test` | Browser tests. Run `npm run build` and `npm run build:demos` first |

Use the category chips to filter the shelf, the search field to match a name, and the round button in the header to switch light and dark. The choice is stored in `localStorage` under `cairn.theme.v1`.

## Copy a component into another app

1. Copy one file, for example `components/ai/TokenBudget.tsx`, into your project.
2. The file imports only React. It does not import other Cairn files.
3. The host app needs Tailwind CSS. Class names are built-in utilities plus arbitrary colors such as `bg-[#fffcf6]`, so you do not need a custom theme.
4. Dark mode is class-based. Put `class="dark"` on `<html>` (Cairn toggles it for you in this repo).

   Tailwind v4:

   ```css
   @import "tailwindcss";
   @custom-variant dark (&:where(.dark, .dark *));
   ```

   Tailwind v3:

   ```js
   // tailwind.config.js
   darkMode: "class",
   ```

5. Render it. Every component ships demo defaults, so `<TokenBudget />` is enough. Pass props to replace the sample data.
6. Optional type: this gallery sets `--font-serif` to [Fraunces](https://fonts.google.com/specimen/Fraunces) and the UI to [Outfit](https://fonts.google.com/specimen/Outfit). Without those fonts, numbers fall back to Georgia and the UI to the system sans.

Example:

```tsx
import { TokenBudget } from "./TokenBudget";

export function Panel() {
  return <TokenBudget prompt={1200} completion={800} system={100} limit={4000} />;
}
```

Open any instrument in the gallery and use **Copy code** to put the full file on the clipboard.

## Layout

```
app/                     gallery routes
components/maritime/     maritime & telemetry
components/ai/           AI & developer
components/analytics/    analytics
components/charts/       charts & progress
components/controls/     interactive controls
components/states/       notifications & states
components/social/       social & activity
components/gallery/      gallery chrome (not part of the copy-paste set)
lib/catalog.ts           names, slugs, and file paths
```

## Instruments

### Maritime & Telemetry

| Component | File |
| --- | --- |
| Vessel watch | `components/maritime/VesselWatch.tsx` |
| GPS jamming | `components/maritime/GpsJamming.tsx` |
| Threat meter | `components/maritime/ThreatMeter.tsx` |
| Radar sweep | `components/maritime/RadarSweep.tsx` |
| Signal spectrum | `components/maritime/SignalSpectrum.tsx` |
| Corridor status | `components/maritime/CorridorStatus.tsx` |

### AI & Developer

| Component | File |
| --- | --- |
| Token budget | `components/ai/TokenBudget.tsx` |
| Endpoint pulse | `components/ai/EndpointPulse.tsx` |
| Log ribbon | `components/ai/LogRibbon.tsx` |
| Shell pane | `components/ai/ShellPane.tsx` |
| Release track | `components/ai/ReleaseTrack.tsx` |
| Prompt bench | `components/ai/PromptBench.tsx` |
| Throttle dial | `components/ai/ThrottleDial.tsx` |
| Latency spread | `components/ai/LatencySpread.tsx` |

### Analytics

| Component | File |
| --- | --- |
| Revenue spark | `components/analytics/RevenueSpark.tsx` |
| Visitor pulse | `components/analytics/VisitorPulse.tsx` |
| Funnel steps | `components/analytics/FunnelSteps.tsx` |
| Goal rings | `components/analytics/GoalRings.tsx` |
| Retention grid | `components/analytics/RetentionGrid.tsx` |
| Source split | `components/analytics/SourceSplit.tsx` |
| Page rank | `components/analytics/PageRank.tsx` |
| NPS arc | `components/analytics/NpsArc.tsx` |

### Charts & Progress

| Component | File |
| --- | --- |
| Usage stack | `components/charts/UsageStack.tsx` |
| Petal chart | `components/charts/PetalChart.tsx` |
| Liquid gauge | `components/charts/LiquidGauge.tsx` |
| Countdown block | `components/charts/CountdownBlock.tsx` |
| Day ring | `components/charts/DayRing.tsx` |
| Cell battery | `components/charts/CellBattery.tsx` |
| Milestone rail | `components/charts/MilestoneRail.tsx` |
| Tick gauge | `components/charts/TickGauge.tsx` |

### Interactive Controls

| Component | File |
| --- | --- |
| Field sliders | `components/controls/FieldSliders.tsx` |
| Rotation dial | `components/controls/RotationDial.tsx` |
| Ratio frame | `components/controls/RatioFrame.tsx` |
| Pill switch | `components/controls/PillSwitch.tsx` |
| Dual range | `components/controls/DualRange.tsx` |
| Climate knob | `components/controls/ClimateKnob.tsx` |
| Segmented bar | `components/controls/SegmentedBar.tsx` |
| Swatch picker | `components/controls/SwatchPicker.tsx` |

### Notifications & States

| Component | File |
| --- | --- |
| Notice stack | `components/states/NoticeStack.tsx` |
| Status toast | `components/states/StatusToast.tsx` |
| Promo banner | `components/states/PromoBanner.tsx` |
| Upload queue | `components/states/UploadQueue.tsx` |
| Payment seal | `components/states/PaymentSeal.tsx` |
| Retry panel | `components/states/RetryPanel.tsx` |
| Empty inbox | `components/states/EmptyInbox.tsx` |
| Delete dialog | `components/states/DeleteDialog.tsx` |

### Social & Activity

| Component | File |
| --- | --- |
| Rank board | `components/social/RankBoard.tsx` |
| Request list | `components/social/RequestList.tsx` |
| Profile plaque | `components/social/ProfilePlaque.tsx` |
| Points rail | `components/social/PointsRail.tsx` |
| Activity feed | `components/social/ActivityFeed.tsx` |
| Streak calendar | `components/social/StreakCalendar.tsx` |
| Presence row | `components/social/PresenceRow.tsx` |
| Reaction strip | `components/social/ReactionStrip.tsx` |

## Visual language

Warm paper (`#f3efe6`) and ink (`#1d1a16`) in the light theme. A near-black field and bone text in the dark theme. Copper marks emphasis. Moss marks health. Figures use a serif; labels use a plain sans. Corners are soft, motion is short, and status is never color alone: every dot has a word next to it.

## Prism kit

> **Use Prism with Claude:** install the nir-kit skill in Claude Code, the Claude app or claude.ai, online or offline. See [docs/install.md](docs/install.md).

Prism is a second, separate component set that lives in `packages/`. It does not use Tailwind and does not share styles with Cairn. Every colour derives from one hue through OKLCH, so `--pz-hue` (or the `hue` prop) re-themes everything inside a scope. Light and dark follow the page's `color-scheme`.

See it at [http://localhost:3000/prism](http://localhost:3000/prism).

| Package | Contents |
| --- | --- |
| `@prism/tokens` | `tokens.css`: colours, radii, shadows, motion, scoped to `.pz` |
| `@prism/react` | `PrismScope`, `Surface`, `SpotlightSurface`, `Button`, `Badge`, `Field`, `Switch`, `Checkbox`, `Segmented`, `Slider`, `Meter`, `Dialog`, `Dock`, `PromptBox`, `CommandPalette`, `OrbitTimeline`, `Marquee`, `Bento`, `AvatarStack`, `Spinner`, `Sparkline` |

```tsx
import "@prism/tokens/tokens.css";
import "@prism/react/styles.css";
import { Button, PrismScope } from "@prism/react";

<PrismScope hue={265}>
  <Button>Publish</Button>
</PrismScope>;
```

### Component groups

Prism has 80 component files. Beyond the core set above, `@prism/react` exports these groups, each demonstrated under its own heading on `/prism`:

| Group | Components |
| --- | --- |
| Navigation | `Tabs`, `Accordion`, `Breadcrumbs`, `Pagination`, `SiteNav`, `Stepper`, `Menu`, `Tooltip` |
| Forms | `Select`, `Textarea`, `RadioCards`, `NumberStepper`, `OtpInput`, `TagInput`, `Rating`, `FileDrop`, `SearchField`, `PasswordField` |
| Overlays and feedback | `ToastProvider`/`useToast`, `Alert`, `Drawer`, `Popover`, `Skeleton`, `ProgressRing`, `EmptyState`, `Kbd`, `CopyButton`, `Banner` |
| Data display | `DataTable`, `BarChart`, `DonutChart`, `StatCard`, `MediaCard`, `CompareSlider`, `Timeline`, `Tag`, `KeyValueList`, `CodeBlock` |
| Dashboard widgets | `UptimeBars`, `LiveCounter`, `PlanUsage`, `NotificationStack`, `Leaderboard`, `RevenueCard`, `ActivityFeed`, `GoalRings`, `Heatmap`, `ChatThread` |
| Website sections | `Hero`, `FeatureGrid`, `PricingTable`, `TestimonialWall`, `FaqSection`, `CtaBand`, `SiteFooter`, `StatBand`, `LogoRow`, `NewsletterForm`, `ComparisonTable` |

`Menu`, `Popover` and toasts use the native `popover` attribute.

Both packages are npm workspaces that export TypeScript source, so the host bundler must transpile them (`transpilePackages` in `next.config.ts`). They have no build step and are not published. Set `--pz-font-display` and `--pz-font-body` on the scope to use your own fonts.

### Go

`packages/go` renders Prism from Go with only the standard library: typed components that return `template.HTML`, the stylesheet and behaviours embedded, and `prism.Recipe(name)` for every other component. Run `cd packages/go && go run ./cmd/prism-demo` and see [packages/go/README.md](packages/go/README.md).

### PowerShell

`packages/powershell` brings Prism to PowerShell GUIs on Windows as a WPF theme: the same hue and tokens, Prism styles for stock WPF controls, and helpers for toasts, dialogs, sparklines, bar charts, rings and gauges. Run `.\packages\powershell\demo\Show-PrismDemo.ps1` and see [packages/powershell/README.md](packages/powershell/README.md).

Prism needs a browser with `light-dark()`, `oklch()` and `color-mix()` (2024 and later).
