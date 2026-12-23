# Install and onboard nir-kit

nir-kit is a Claude skill for building websites, landing pages, dashboards and app screens with
Prism, a component kit where one number, the hue, sets every colour. This page covers how to
install it in Claude Code, the Claude desktop app and claude.ai, with or without an internet
connection, and what to ask it for once it is installed.

- [How it works](#how-it-works)
- [Online install](#online-install)
- [Offline install](#offline-install)
- [Check that it works](#check-that-it-works)
- [What the skill can do](#what-the-skill-can-do)
- [Update and uninstall](#update-and-uninstall)
- [Troubleshooting](#troubleshooting)

## How it works

The plugin holds instructions and reference pages only, not the components. The components live
in this public repository. Each plugin version is pinned to one commit of it and the SHA-256
checksum of that commit's archive (this version: commit `0ee4383`). The first time you use the skill
in a project, Claude tells you it will download that archive into `~/.cache/nir-kit/0ee4383`, checks
the checksum and stops if it does not match, then copies the build your project needs (for
example `packages/react/src` or `prebuilt/prism.css`) into the project.

After that, the skill writes to your project as it builds: it creates the kit folder (such as
`src/prism`), writes pages and components, and edits existing files, for example to add the
stylesheet import to the root layout. You approve these edits like any other edit Claude makes.

Nothing from the repository is run and nothing is installed from npm. The copies have no link
back to the cache, so the project deploys anywhere. The requirements are curl, tar and shasum
(or sha256sum), or a copy of the pinned commit you put in `~/.cache/nir-kit/0ee4383` yourself (see
[Offline install](#offline-install)).

## Online install

### Claude Code (terminal, IDE or desktop)

Add this repository as a plugin marketplace, then install the plugin from it:

```
/plugin marketplace add nirwo/components
/plugin install nir-kit@nir-kit
```

The same from a shell, outside a Claude session:

```bash
claude plugin marketplace add nirwo/components
claude plugin install nir-kit@nir-kit
```

Add `--scope project` to the install command to record the plugin in the project's
`.claude/settings.json`, so everyone who opens the project gets it.

Restart Claude Code (or start a new session) after installing.

### From the Claude plugin directory

nir-kit has been submitted to the Claude plugin directory and is waiting for review. Once it is
listed, you can find it by searching for "nir-kit" in `/plugin` (Discover tab) in Claude Code, or
under Customize > Plugins > Discover in the Claude app, and install it from there without adding
the marketplace yourself. Until then, use the marketplace commands above.

### Claude desktop app and Cowork

Plugins in the desktop app need a Pro, Max, Ultra, Team or Enterprise plan.

1. Open **Customize**, then the **Plugins** tab. In Cowork, open the Cowork tab first.
2. Choose **Add**, then **Add marketplace**, and enter `https://github.com/nirwo/components`.
3. Find **nir-kit** in the marketplace and add it.

### claude.ai (web) as an uploaded skill

claude.ai takes skills, not plugins, so upload the skill folder as a ZIP. This works on every
plan, including Free.

1. Make the ZIP. The archive must contain the `nir-kit` folder itself, not its contents:

   ```bash
   git clone --depth 1 https://github.com/nirwo/components
   cd components/plugins/nir-kit/skills
   zip -r nir-kit.zip nir-kit
   ```

   Or download the repository ZIP from GitHub (Code > Download ZIP), unzip it, and compress the
   `plugins/nir-kit/skills/nir-kit` folder.
2. Turn on **Code execution and file creation** under Settings > Capabilities (Team and
   Enterprise: Organization settings > Capabilities).
3. Go to **Customize > Skills**, choose **+**, then **Create skill > Upload a skill**, and pick
   `nir-kit.zip`.

The skill downloads the pinned kit archive from github.com inside Claude's sandbox. github.com is
on the default allowed list when network egress is on (the default for Free, Pro, Max and Ultra).
On Team and Enterprise an owner may need to allow github.com. If the sandbox has no network,
see [claude.ai with no network](#claudeai-with-no-network).

The same ZIP uploads in the Claude desktop app, through the same Customize > Skills path.

## Offline install

Every offline route starts from the archive of the commit the plugin pins, downloaded on a
machine with a connection and moved to the one without:

```bash
curl -fsSL -o kit-0ee4383.tar.gz https://github.com/nirwo/components/archive/0ee43838c82118fcac38c5444791abde22fbef4c.tar.gz
echo "cedf4cdad0825c8bcd441d1f9bffd45ad1d27344b9ecabab8f7ed4db2a6bdf33  kit-0ee4383.tar.gz" | shasum -a 256 -c -
```

The second line must print `OK`. The plugin pins a new commit and checksum in each new version;
the current pair is in `plugins/nir-kit/skills/nir-kit/SKILL.md`, section 0.

### 1. Put the kit where the skill looks for it

The skill uses `~/.cache/nir-kit/0ee4383` when it already holds the kit, and only downloads when it
does not. Put your copy there first and the skill never needs the network:

```bash
mkdir -p ~/.cache/nir-kit
tar -xzf kit-0ee4383.tar.gz -C ~/.cache/nir-kit
mv ~/.cache/nir-kit/components-0ee43838c82118fcac38c5444791abde22fbef4c ~/.cache/nir-kit/0ee4383
```

Check it: `ls ~/.cache/nir-kit/0ee4383/packages/react/src ~/.cache/nir-kit/0ee4383/prebuilt/prism.css`
should list the components and the stylesheet.

### 2. Install the plugin from the local copy (Claude Code)

Pick one.

**Local marketplace (stays installed).** Point the marketplace at the folder instead of GitHub:

```
/plugin marketplace add /path/to/components
/plugin install nir-kit@nir-kit
```

The path can be a clone, the unzipped GitHub folder or `~/.cache/nir-kit/0ee4383` itself. To pick up a
newer copy later, replace the folder and run `/plugin marketplace update nir-kit`.

**One session only.** Load the plugin folder directly, without installing it:

```bash
claude --plugin-dir /path/to/components/plugins/nir-kit
```

**As a plain skill.** Copy the skill folder into your personal skills:

```bash
mkdir -p ~/.claude/skills
cp -R /path/to/components/plugins/nir-kit/skills/nir-kit ~/.claude/skills/
```

For one project only, copy it into `<project>/.claude/skills/` instead. Step 1 still applies: the
skill finds the components in `~/.cache/nir-kit/0ee4383`.

### 3. Claude desktop app or claude.ai without GitHub

Upload `nir-kit.zip` as in [claude.ai as an uploaded skill](#claudeai-web-as-an-uploaded-skill),
building the ZIP from your local copy.

#### claude.ai with no network

claude.ai's sandbox cannot see your `~/.cache`, so with network egress off the skill cannot get
the components. Attach the files the build needs to the chat and ask Claude to use them:

- Plain HTML, Vue or Astro: `prebuilt/prism.css`, plus a ZIP of `packages/html`, `packages/vue`
  or `packages/astro`.
- Custom elements: `prebuilt/prism.css`, plus a ZIP of `packages/elements/src` and
  `packages/html/src`.
- React: a ZIP of `packages/react/src` and `packages/tokens/tokens.css`.
- Material UI: `prebuilt/prism.css`, plus a ZIP of `packages/mui/src`.

## Check that it works

1. In Claude Code, run `/plugin` and confirm `nir-kit@nir-kit` is listed as enabled, or run
   `claude plugin list` in a shell. On claude.ai, the skill appears under Customize > Skills.
2. Ask for something small in an empty folder, for example:

   > Build a one-page landing page for a podcast editor with nir-kit, in plain HTML, hue 200.

3. The first time, Claude says it will download the pinned kit into `~/.cache/nir-kit/0ee4383`
   and check its checksum (skipped when you pre-filled it), then copies `prism.css` into the
   project and writes the page.

To check a local copy of the plugin before installing it:

```bash
claude plugin validate /path/to/components/plugins/nir-kit
```

## What the skill can do

You do not need to name components. Describe the page and say "with nir-kit" or "using Prism";
the skill also triggers on "my components" and "my kit".

### Six builds, one stylesheet

| Build | For | What gets copied |
| --- | --- | --- |
| React | Next.js, Vite + React (React 19) | `packages/react/src` and `tokens.css` into `src/prism` |
| Material UI 9 | React apps on `@mui/material`: a Prism theme for stock MUI, plus the kit's components built on MUI | `packages/mui/src` and `prism.css` into `src/prism` |
| Vue 3 | Vue and Nuxt, with `v-model`, emits and slots | Vue components and `prism.css` |
| Astro | Astro sites, server-rendered, no script for static parts | `.astro` components and `prism.css` |
| Custom elements | Svelte, Angular, htmx, server templates (`<pz-tabs>`, `<pz-hero>`) | the elements script and `prism.css` |
| Plain HTML | pages that must render before any script, or no custom tags | markup recipes, a small script, `prism.css` |

A PowerShell build is also included: a WPF theme and helpers for PowerShell GUIs on Windows, with
the same hue and tokens (the `packages/powershell/Prism` module folder is copied next to the script).

The skill picks the build from the project, or asks. There are no native Svelte components;
Svelte uses the custom elements.

### Theming by hue

One number from 0 to 360 sets every colour: about 25 red, 145 green, 195 teal, 250 blue, 265
indigo (the default), 300 purple, 350 pink. Give it a brand colour and it derives the hue. Light
and dark mode follow the system, or can be forced, and sections can take their own hue.

### Component groups

| Group | Examples |
| --- | --- |
| Core | Surface, Button, Badge, Field, Switch, Slider, Dialog, CommandPalette, Bento, Sparkline |
| Navigation | SiteNav, Tabs, Accordion, Breadcrumbs, Pagination, Stepper, Menu, Tooltip |
| Forms | Select, RadioCards, OtpInput, TagInput, FileDrop, SearchField, PasswordField |
| Overlays and feedback | toasts, Alert, Banner, Drawer, Popover, Skeleton, EmptyState |
| Data display | DataTable, BarChart, DonutChart, StatCard, Timeline, CodeBlock |
| Dashboard widgets | UptimeBars, LiveCounter, PlanUsage, Leaderboard, RevenueCard, Heatmap, ChatThread |
| Website sections | Hero, FeatureGrid, PricingTable, TestimonialWall, FaqSection, CtaBand, SiteFooter |
| System monitoring | StatusHeadline, HealthTile, TimeSeries, MetricGauge, ServiceMap, AlertFeed |
| Motion | Reveal, SplitText, Odometer, Aurora, BeamBorder, Carousel, StickyStory, Parallax |

Every component handles keyboard use, focus, reduced motion, dark mode and narrow screens.

### Motion

Sixteen animated and scroll-driven components: entrances (`Reveal`, `SplitText`), changing
numbers and words (`Odometer`, `RotatingWords`), lists that reorder (`AnimatedList`), light
(`Aurora`, `BeamBorder`), pointer effects (`Magnetic`, `TiltCard`, `FlipCard`), celebration
(`ConfettiBurst`) and scroll (`ScrollProgress`, `StickyStory`, `Carousel`, `Parallax`).

The skill treats motion as seasoning: one hero moment per page, quiet entrances, everything else
still. Every motion component stops under reduced motion, keeps its content readable without
script and can be paused where it loops.

Motion is in every build: React, Material UI, Vue, Astro, the custom elements and plain HTML (recipes in
`packages/html/recipes/motion-*.html`, behaviours wired in by the shared `index.js`).

### System monitoring

Nine components for status pages and ops dashboards, in every build:

- `StatusHeadline`: one line that says all is fine or what is broken, with a dot per service.
- `HealthTile`: one service at a glance, its state, a figure and the recent trend.
- `TimeSeries`: a line over time with a limit, an earlier period behind it and a one-line summary
  of the peak and how long the limit was crossed. Readable with the arrow keys.
- `MetricGauge` and `ResourceMeters`: a dial for one reading, and bars for how full each resource
  is against warning and danger marks.
- `ServiceMap`: services as nodes with traffic along the lines; a failing service shows what it
  takes down with it.
- `IncidentTimeline` and `AlertFeed`: incidents on a time track, and alerts as they fire with
  critical ones on top.
- `StatusGlyph`: health as shape and colour together, so it reads without colour.

### Things to ask for

- "Build a landing page for a budgeting app with nir-kit, hue 145, in Next.js."
- "Add a pricing section with three plans and a monthly/yearly switch using Prism."
- "Make a status page for our API, database and queue with my kit, showing an incident in
  progress."
- "Add a settings form with a password field and two-factor code entry, in Vue."
- "Theme our Material UI dashboard with Prism, hue 260, and add a pricing section."
- "Give the hero an Aurora backdrop and reveal the sections as they scroll in."
- "Turn this HTML page into Prism components, keeping the content."

## Update and uninstall

- **Newer components:** they come with a newer plugin version, which pins a new commit and
  checksum and downloads it into its own folder under `~/.cache/nir-kit`. After updating the
  plugin, ask Claude to copy the kit into the project again. Copies in a project never update by
  themselves.
- **Newer skill:** `/plugin marketplace update nir-kit`, then `/plugin update nir-kit@nir-kit` and
  restart. For an uploaded skill, upload a new ZIP.
- **Remove:** `/plugin uninstall nir-kit@nir-kit` and `/plugin marketplace remove nir-kit`;
  delete `~/.cache/nir-kit` to remove the downloaded kits. Projects keep their copies.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `/plugin install` says the plugin is not found | Add the marketplace first, then install with the full id `nir-kit@nir-kit`. |
| The skill does not start | Mention nir-kit or Prism in the request, and restart Claude Code after installing. |
| The kit download fails | No network or no curl: pre-fill `~/.cache/nir-kit/0ee4383` (see [Offline install](#offline-install)). |
| The checksum check fails | The download is not the reviewed commit. Delete it and try again; if it still fails, open an issue. |
| claude.ai rejects the ZIP | The ZIP must hold the `nir-kit` folder with `SKILL.md` inside it, not `SKILL.md` at the top. |
| Components have no colours | They must sit inside a `PrismScope` (React) or an element with the `pz` class and `prism.css` loaded. |
