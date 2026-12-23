# Prism for Material UI

Use this in a React project that already uses Material UI 9, or that the user wants built on it.
It gives two things: a Prism theme for MUI, so stock MUI components take the hue, the tokens and
light and dark mode, and all 104 Prism components with the React build's names and props, the
everyday ones rebuilt on MUI. For a React project without MUI, use the plain React build instead.

## Set up

The project needs Material UI 9 and Emotion. If `@mui/material` is missing from its
`package.json`, tell the user and install it with the project's package manager:

```bash
npm install @mui/material @emotion/react @emotion/styled
```

Then copy the kit:

```bash
mkdir -p <project>/src/prism
cp <kit>/prebuilt/prism.css <project>/src/prism/prism.css
cp -R <kit>/packages/mui/src <project>/src/prism/mui
```

These create a folder in the project and copy files into it; nothing from the kit is run. To refresh a copy after the kit changes,
delete the `mui` folder and copy again. Import the stylesheet once, in the root layout or entry
file. It holds the tokens and the styles of the components that render the kit's own markup:

```tsx
import "./prism/prism.css";
```

Then wrap the UI in a scope. `PrismScope` is the MUI `ThemeProvider` as well, so there is no
separate provider to add:

```tsx
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";

import { Hero, PrismScope, Tabs } from "@/prism/mui";

export default function Page() {
  return (
    <PrismScope hue={200} style={{ background: "var(--pz-ground)", minBlockSize: "100dvh" }}>
      <Hero headingLevel={1} headline="Edit a podcast in the time it takes to listen to it" />
      <TextField label="Episode title" />
      <Button>Publish</Button>
    </PrismScope>
  );
}
```

- Requires React 19, Material UI 9 and Emotion 11. In the Next.js App Router, wrap the root
  layout's body in `AppRouterCacheProvider` from `@mui/material-nextjs` (MUI's own setup) so
  styles are in the server HTML; everything else works as in SKILL.md section 1.
- Everything in SKILL.md sections 2 to 4 applies: hue, scheme, fonts, page shell, spark, tokens,
  heading levels and the API references. Props are the React build's, so `references/api-*.md`
  is the API for this build too.

## The theme

`PrismScope` applies `prismTheme`. The palette, radii, shadows and fonts point at the `--pz-*`
tokens (MUI 9's `cssVariables.nativeColor`), so:

- Changing `hue` on a scope re-themes every MUI component inside it, with no new theme object.
  Nested scopes with their own hue work.
- `scheme="light" | "dark"` forces a scheme for MUI too; unset, both follow the page.
- Stock MUI components take Prism's look: `Button` (contained is primary,
  `color="secondary"` is spark, `outlined` is quiet), `TextField`, `Chip`, `Switch`,
  `Checkbox`, `Slider`, `Tabs`, `ToggleButtonGroup`, `Alert`, `Dialog`, `Menu`, `Tooltip`,
  `Pagination`, `Stepper`, `Table`, `Snackbar` and the rest.
- In `sx` and `styled`, use the theme (`color: "text.secondary"`, `bgcolor: "background.paper"`) or
  the token helper: `import { pz, mix } from "@/prism/mui"`, then `color: pz.inkSoft`,
  `background: mix(pz.primary, 12, pz.surface)`.
- To extend it, build your own and pass it in: `createPrismTheme({ components: { ... } })`, then
  `<PrismScope theme={myTheme}>`. The outermost scope applies the theme; inner scopes only change
  the hue and scheme. Keep `cssVariables` as Prism sets it, or the colours stop following the hue.
- Menus, dialogs, drawers, popovers and tooltips render inside the scope instead of at the end of
  `<body>`, so they keep its hue. Do not give the scope element `transform`, `filter` or
  `contain`, which would trap fixed-position overlays inside it.

## Which components are MUI

Rebuilt on Material UI, with the React props plus `sx` (most also take `className`):

| Group | Components and the MUI parts under them |
| --- | --- |
| Core | Button (Button), Surface and SpotlightSurface (Paper), Badge (Chip), Field (OutlinedInput), Switch and Checkbox (FormControlLabel), Segmented (RadioGroup), Slider (Slider), Meter (LinearProgress), Dialog (Dialog), CommandPalette (Dialog, InputBase), PromptBox (InputBase), AvatarStack (Avatar), Spinner (CircularProgress) |
| Navigation | Tabs, Accordion, Breadcrumbs, Pagination, Stepper, Menu, Tooltip (each on its MUI namesake) |
| Forms | Select (NativeSelect), Textarea, NumberStepper, SearchField and PasswordField (OutlinedInput), RadioCards (RadioGroup), Rating (Rating), TagInput (Chip, InputBase) |
| Overlays and feedback | Alert (Alert), Banner, Drawer (Drawer), Popover (Popover), Skeleton (Skeleton), ProgressRing (CircularProgress), ToastProvider and useToast (Paper, Grow) |
| Data display | DataTable (Table, TableSortLabel), Tag (Chip) |

`Button` takes every MUI Button prop as well, so `href`, `startIcon` and `component` work; Prism's
`variant` (`primary`, `spark`, `quiet`, `glass`, `danger`) and `size` (`md`, `sm`) replace MUI's
`variant`, `color` and `size`.

The rest (website sections, dashboard widgets, charts, system monitoring, motion, SiteNav,
OtpInput, FileDrop, Dock, OrbitTimeline, Marquee, Bento, Kbd, EmptyState, CopyButton) have no MUI
counterpart. They are the React build's components, kept in step with it, and render the kit's
own markup styled by `prism.css`. Inside them, buttons, surfaces, badges and meters are the MUI
versions above. They take `className`, not `sx`; wrap one in a `Box` to place it with `sx`.

## How it differs from the React build

- **Imports** come from the copied `mui` folder (`@/prism/mui`), which also exports
  `createPrismTheme`, `prismTheme`, `prismThemeOptions`, `pz` and `mix`.
- **Dialog** closes on a backdrop click as well as Escape; **Menu** and **Popover** flip at the
  viewport edge (the React build's known gap does not apply).
- **Select** is MUI's `NativeSelect`, so it keeps the platform menu; for a styled list menu use
  MUI's own `Select` or `TextField select`, which the theme already styles.
- **Stepper** follows MUI 9: an ordered list, and with `onStepSelect` a set of step buttons with
  arrow-key navigation.

## Known gaps

- Checked in Chrome in a Vite app and through React's server renderer. Next.js itself, Firefox,
  Safari and screen readers were not checked.
- The components that render the kit's own markup need `prism.css`; leaving it out leaves them
  unstyled while the MUI ones still look right.
- There are no automated tests.
