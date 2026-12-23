import { createTheme } from "@mui/material/styles";
import type { Theme, ThemeOptions } from "@mui/material/styles";

/**
 * Prism tokens as CSS values. The tokens themselves come from tokens.css and live on the scope
 * (`.pz`), so one theme serves every hue and both schemes: changing `--pz-hue` re-themes MUI too.
 */
export const pz = {
  ground: "var(--pz-ground)",
  surface: "var(--pz-surface)",
  sunken: "var(--pz-sunken)",
  raised: "var(--pz-raised)",
  line: "var(--pz-line)",
  lineStrong: "var(--pz-line-strong)",
  ink: "var(--pz-ink)",
  inkSoft: "var(--pz-ink-soft)",
  primary: "var(--pz-primary)",
  onPrimary: "var(--pz-on-primary)",
  selected: "var(--pz-selected)",
  onSelected: "var(--pz-on-selected)",
  spark: "var(--pz-spark)",
  onSpark: "var(--pz-on-spark)",
  sparkDeep: "var(--pz-spark-deep)",
  focus: "var(--pz-focus)",
  knob: "var(--pz-knob)",
  danger: "var(--pz-danger)",
  onDanger: "var(--pz-on-danger)",
  ok: "var(--pz-ok)",
  warn: "var(--pz-warn)",
  radiusContainer: "var(--pz-radius-container)",
  radiusControl: "var(--pz-radius-control)",
  radiusPill: "var(--pz-radius-pill)",
  shadowSm: "var(--pz-shadow-sm)",
  shadow: "var(--pz-shadow)",
  shadowLift: "var(--pz-shadow-lift)",
  fontDisplay: "var(--pz-font-display)",
  fontBody: "var(--pz-font-body)",
  spring: "var(--pz-spring)",
  easeOut: "var(--pz-ease-out)",
  durationFast: "var(--pz-duration-fast)",
  duration: "var(--pz-duration)",
  durationSlow: "var(--pz-duration-slow)",
} as const;

/** `color-mix` of a token with another colour, the way the kit's stylesheet tints things. */
export function mix(color: string, percent: number, other = "transparent"): string {
  return `color-mix(in oklab, ${color} ${percent}%, ${other})`;
}

/** Light on a filled button's top edge, and a darker rim that holds its shape on any ground. */
const buttonEdge = "inset 0 1px 0 oklch(100% 0 0 / 0.28), inset 0 0 0 1px oklch(0% 0 0 / 0.12)";

const buttonShade =
  "linear-gradient(light-dark(oklch(0% 0 0 / 0), oklch(100% 0 0 / 0.13)), light-dark(oklch(0% 0 0 / 0.1), oklch(100% 0 0 / 0)))";
/** Waits off the end of a filled button and crosses it on hover. */
const buttonGlint = "linear-gradient(110deg, transparent 38%, oklch(100% 0 0 / 0.34) 50%, transparent 62%)";

const palette = {
  primary: { main: pz.primary, contrastText: pz.onPrimary },
  secondary: { main: pz.spark, contrastText: pz.onSpark },
  error: { main: pz.danger, contrastText: pz.onDanger },
  warning: { main: pz.warn, contrastText: pz.ink },
  success: { main: pz.ok, contrastText: pz.onPrimary },
  info: { main: pz.primary, contrastText: pz.onPrimary },
  background: { default: pz.ground, paper: pz.surface },
  text: { primary: pz.ink, secondary: pz.inkSoft, disabled: mix(pz.inkSoft, 60) },
  divider: pz.line,
  action: {
    active: pz.inkSoft,
    hover: mix(pz.ink, 6),
    selected: pz.selected,
    disabled: mix(pz.inkSoft, 55),
    disabledBackground: mix(pz.line, 60),
    focus: mix(pz.primary, 20),
  },
};

const shadows = [
  "none",
  pz.shadowSm,
  pz.shadowSm,
  pz.shadowSm,
  ...Array.from({ length: 4 }, () => pz.shadow),
  ...Array.from({ length: 17 }, () => pz.shadowLift),
] as Theme["shadows"];

const display = { fontFamily: pz.fontDisplay, fontWeight: 700, letterSpacing: "-0.02em" };

/** The options behind {@link createPrismTheme}, for merging into a theme of the project's own. */
export const prismThemeOptions: ThemeOptions = {
  cssVariables: {
    // Colours stay CSS: MUI derives hovers and contrast with color-mix() instead of in JavaScript,
    // which is what lets the palette point at the --pz-* tokens.
    nativeColor: true,
    // MUI's variables must be declared where the --pz-* tokens are, on the scope: a variable that
    // aliases another resolves where it is declared, and the tokens do not exist on :root.
    rootSelector: ".pz",
    colorSchemeSelector: '.pz[data-scheme="%s"]',
    // The scope sets color-scheme itself, so light-dark() in the tokens follows it.
    disableCssColorScheme: true,
  },
  colorSchemes: {
    light: { palette: { ...palette, mode: "light" } },
    dark: { palette: { ...palette, mode: "dark" } },
  },
  shape: { borderRadius: 12 },
  shadows,
  motion: { reducedMotion: "system" },
  typography: {
    fontFamily: pz.fontBody,
    h1: { ...display, fontSize: "clamp(2.4rem, 5vw, 4rem)", lineHeight: 1.02 },
    h2: { ...display, fontSize: "clamp(1.9rem, 3.4vw, 2.75rem)", lineHeight: 1.08 },
    h3: { ...display, fontSize: "1.25rem", lineHeight: 1.2 },
    h4: { ...display, fontSize: "1.125rem", lineHeight: 1.25 },
    h5: { ...display, fontSize: "1rem" },
    h6: { ...display, fontSize: "0.9375rem" },
    button: { textTransform: "none", fontWeight: 600, fontSize: "0.9375rem", letterSpacing: 0 },
    overline: { fontWeight: 700, letterSpacing: "0.08em" },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true, variant: "contained" },
      styleOverrides: {
        root: {
          minHeight: 44,
          padding: "0 20px",
          borderRadius: pz.radiusControl,
          lineHeight: 1,
          transition: "scale 0.15s ease-out, box-shadow 0.15s ease-out, background-color 0.15s",
          "&:active:not(.Mui-disabled)": { scale: "0.975" },
          "&.Mui-disabled": { opacity: 0.5 },
        },
        sizeSmall: { minHeight: 36, padding: "0 14px", fontSize: 14 },
        contained: {
          // Shading goes away from the label's colour in both schemes, so it only adds contrast.
          backgroundImage: `${buttonGlint}, ${buttonShade}`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "260% 100%, 100% 100%",
          backgroundPosition: "130% 0, 0 0",
          boxShadow: `${buttonEdge}, ${pz.shadowSm}`,
          "&:hover": { boxShadow: `${buttonEdge}, ${pz.shadowSm}` },
          "@media (prefers-reduced-motion: no-preference)": {
            "&:hover": {
              backgroundPosition: "-30% 0, 0 0",
              transition: "background-position 0.7s cubic-bezier(0.22, 1, 0.36, 1), scale 0.15s ease-out, background-color 0.15s",
            },
          },
          "&:active": { boxShadow: buttonEdge },
          // The spark's label is dark in both schemes, and black would muddy it.
          "&.MuiButton-colorSecondary": {
            backgroundImage: `${buttonGlint}, linear-gradient(oklch(100% 0 0 / 0.3), oklch(100% 0 0 / 0))`,
          },
          "&.Mui-disabled": { background: "var(--variant-containedBg)", color: "var(--variant-containedColor)" },
        },
        outlined: {
          color: pz.ink,
          border: 0,
          background: mix(pz.raised, 70),
          boxShadow: `inset 0 0 0 1px ${pz.line}`,
          "&:hover": { border: 0, background: pz.raised, boxShadow: `inset 0 0 0 1px ${pz.lineStrong}` },
        },
        text: { color: pz.ink, "&:hover": { background: pz.sunken } },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { color: pz.ink, borderRadius: pz.radiusControl, "&:hover": { background: pz.sunken } } },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", color: pz.ink },
        rounded: { borderRadius: pz.radiusContainer },
        outlined: { borderColor: pz.line },
      },
    },
    MuiCard: { defaultProps: { elevation: 4 }, styleOverrides: { root: { borderRadius: pz.radiusContainer } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: pz.radiusPill, fontWeight: 600 },
        filled: {
          variants: [
            { props: { color: "default" }, style: { background: mix(pz.ink, 8), color: pz.ink } },
            { props: { color: "primary" }, style: { background: mix(pz.primary, 16, pz.surface), color: pz.ink } },
            { props: { color: "secondary" }, style: { background: pz.spark, color: pz.onSpark } },
            { props: { color: "error" }, style: { background: mix(pz.danger, 16, pz.surface), color: pz.ink } },
          ],
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: pz.inkSoft, "&.Mui-focused": { color: pz.primary } } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: pz.radiusControl,
          background: pz.surface,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: pz.lineStrong, borderWidth: 1 },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: pz.inkSoft },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: pz.primary, borderWidth: 2 },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: pz.danger },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { marginInline: 0, color: pz.inkSoft, "&.Mui-error": { color: pz.danger, fontWeight: 600 } } },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { width: 52, height: 32, padding: 0, overflow: "visible" },
        switchBase: {
          padding: 4,
          "&.Mui-checked": { transform: "translateX(20px)" },
          "&.Mui-checked + .MuiSwitch-track": { background: pz.primary, opacity: 1, boxShadow: "none" },
          "&.Mui-checked .MuiSwitch-thumb": { background: pz.onPrimary, boxShadow: pz.shadowSm },
          "&.Mui-focusVisible + .MuiSwitch-track": { outline: `2px solid ${pz.focus}`, outlineOffset: 2 },
        },
        thumb: { width: 24, height: 24, background: pz.raised, boxShadow: `0 0 0 1px ${pz.lineStrong}, ${pz.shadowSm}` },
        track: { borderRadius: pz.radiusPill, background: pz.sunken, opacity: 1, boxShadow: `inset 0 0 0 1px ${pz.lineStrong}` },
      },
    },
    MuiCheckbox: { styleOverrides: { root: { color: pz.lineStrong, "&.Mui-checked": { color: pz.primary } } } },
    MuiRadio: { styleOverrides: { root: { color: pz.lineStrong, "&.Mui-checked": { color: pz.primary } } } },
    MuiSlider: {
      styleOverrides: {
        root: { height: 8 },
        rail: { background: pz.sunken, opacity: 1 },
        track: { border: 0 },
        thumb: {
          width: 24,
          height: 24,
          background: `radial-gradient(circle, ${pz.primary} 0 5px, ${pz.knob} 6px)`,
          boxShadow: `0 0 0 1px ${pz.lineStrong}, ${pz.shadowSm}`,
          "&::before": { boxShadow: "none" },
          "&:hover, &.Mui-active": { boxShadow: `0 0 0 1px ${pz.lineStrong}, 0 0 0 6px ${mix(pz.primary, 16)}` },
          "&.Mui-focusVisible": { boxShadow: `0 0 0 2px ${pz.surface}, 0 0 0 4px ${pz.focus}` },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 10, borderRadius: pz.radiusPill, background: pz.sunken },
        bar: { borderRadius: pz.radiusPill },
      },
    },
    MuiCircularProgress: { styleOverrides: { circle: { strokeLinecap: "round" } } },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: { height: 2, borderRadius: 2, background: pz.primary },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { minHeight: 44, textTransform: "none", fontWeight: 600, color: pz.inkSoft, "&.Mui-selected": { color: pz.ink } },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: { root: { padding: 3, borderRadius: pz.radiusControl, background: pz.sunken, boxShadow: `inset 0 0 0 1px ${pz.line}` } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: 0,
          borderRadius: "9px !important",
          minHeight: 40,
          textTransform: "none",
          fontWeight: 600,
          color: pz.inkSoft,
          "&.Mui-selected, &.Mui-selected:hover": {
            background: pz.raised,
            color: pz.ink,
            boxShadow: `0 0 0 1px ${pz.line}, ${pz.shadowSm}`,
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { background: pz.ink, color: pz.ground, fontSize: 13, fontWeight: 500, borderRadius: 10, padding: "6px 10px" },
        arrow: { color: pz.ink },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: pz.radiusContainer, background: pz.surface, boxShadow: pz.shadowLift, padding: 8 },
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { fontFamily: pz.fontDisplay, fontWeight: 700 } } },
    MuiBackdrop: {
      styleOverrides: {
        root: { "&:not(.MuiBackdrop-invisible)": { background: "oklch(15% 0.03 var(--pz-hue) / 0.45)", backdropFilter: "blur(4px)" } },
      },
    },
    // MUI pulls a label's control 11px outwards to line up the checkbox's ripple padding; a Prism
    // switch has none, so it gets that space back and a gap before its text.
    MuiFormControlLabel: { styleOverrides: { root: { "& > .MuiSwitch-root": { marginInline: "11px 12px" } } } },
    MuiDrawer: { styleOverrides: { paper: { background: pz.surface, borderColor: pz.line } } },
    MuiPopover: {
      styleOverrides: { paper: { borderRadius: 14, boxShadow: pz.shadowLift } },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { borderRadius: 10, marginInline: 6, minHeight: 40, "&.Mui-focusVisible": { background: pz.sunken } },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: pz.radiusControl,
          color: pz.ink,
          alignItems: "flex-start",
          variants: [
            { props: { variant: "standard", severity: "info" }, style: { background: mix(pz.primary, 12, pz.surface) } },
            { props: { variant: "standard", severity: "success" }, style: { background: mix(pz.ok, 14, pz.surface) } },
            { props: { variant: "standard", severity: "warning" }, style: { background: mix(pz.warn, 18, pz.surface) } },
            { props: { variant: "standard", severity: "error" }, style: { background: mix(pz.danger, 12, pz.surface) } },
          ],
        },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: { root: { background: pz.ink, color: pz.ground, borderRadius: pz.radiusControl } },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          background: "transparent",
          borderBottom: `1px solid ${pz.line}`,
          "&::before": { display: "none" },
        },
      },
    },
    MuiAccordionSummary: { styleOverrides: { root: { minHeight: 56, paddingInline: 4, fontWeight: 600 } } },
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 600,
          "&.Mui-selected, &.Mui-selected:hover": { background: pz.selected, color: pz.onSelected },
        },
      },
    },
    MuiStepIcon: {
      styleOverrides: {
        root: {
          color: pz.sunken,
          borderRadius: "50%",
          "&.Mui-active": { color: pz.spark, boxShadow: `0 0 0 5px ${mix(pz.sparkDeep, 24)}` }, "&.Mui-completed": { color: pz.primary },
        },
        text: { fill: pz.ink, fontWeight: 700 },
      },
    },
    MuiRating: { styleOverrides: { iconFilled: { color: pz.primary }, iconEmpty: { color: pz.line } } },
    MuiSkeleton: { styleOverrides: { root: { background: pz.sunken } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: pz.line }, head: { fontWeight: 700, color: pz.inkSoft } } },
    MuiLink: { defaultProps: { underline: "hover" }, styleOverrides: { root: { color: pz.primary, fontWeight: 600 } } },
    MuiDivider: { styleOverrides: { root: { borderColor: pz.line } } },
    MuiAvatar: { styleOverrides: { root: { fontWeight: 700, fontSize: 14 } } },
  },
};

/**
 * A Material UI theme that draws every colour, radius, shadow and font from the Prism tokens.
 * Pass extra options to adjust it; they are merged over the Prism ones.
 */
export function createPrismTheme(...overrides: ThemeOptions[]): Theme {
  return createTheme(prismThemeOptions, ...overrides);
}

/** The theme PrismScope uses when it is not given one. */
export const prismTheme = createPrismTheme();
