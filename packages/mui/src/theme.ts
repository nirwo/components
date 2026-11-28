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
  line: "var(--pz-line)",
  ink: "var(--pz-ink)",
  inkSoft: "var(--pz-ink-soft)",
  primary: "var(--pz-primary)",
  onPrimary: "var(--pz-on-primary)",
  spark: "var(--pz-spark)",
  onSpark: "var(--pz-on-spark)",
  danger: "var(--pz-danger)",
  onDanger: "var(--pz-on-danger)",
  ok: "var(--pz-ok)",
  warn: "var(--pz-warn)",
  radiusContainer: "var(--pz-radius-container)",
  radiusControl: "var(--pz-radius-control)",
  radiusPill: "var(--pz-radius-pill)",
  shadowSm: "var(--pz-shadow-sm)",
  shadow: "var(--pz-shadow)",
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
  return `color-mix(in oklch, ${color} ${percent}%, ${other})`;
}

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
    selected: mix(pz.primary, 14),
    disabled: mix(pz.inkSoft, 55),
    disabledBackground: mix(pz.line, 60),
    focus: mix(pz.spark, 40),
  },
};

const shadows = [
  "none",
  pz.shadowSm,
  pz.shadowSm,
  pz.shadowSm,
  ...Array.from({ length: 21 }, () => pz.shadow),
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
  shape: { borderRadius: 14 },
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
          transition: "translate 0.12s ease-out, box-shadow 0.12s ease-out, background-color 0.15s",
          "&:active:not(.Mui-disabled)": { translate: "0 2px" },
          "&.Mui-disabled": { opacity: 0.5 },
        },
        sizeSmall: { minHeight: 36, padding: "0 14px", fontSize: 14 },
        contained: {
          boxShadow: `inset 0 -3px 0 oklch(0% 0 0 / 0.2), ${pz.shadowSm}`,
          "&:hover": { boxShadow: `inset 0 -3px 0 oklch(0% 0 0 / 0.2), ${pz.shadowSm}` },
          "&:active": { boxShadow: "inset 0 0 0 oklch(0% 0 0 / 0.2)" },
          "&.Mui-disabled": { background: "var(--variant-containedBg)", color: "var(--variant-containedColor)" },
        },
        outlined: {
          color: pz.ink,
          border: 0,
          boxShadow: `inset 0 0 0 1.5px ${pz.line}`,
          "&:hover": { border: 0, background: pz.sunken },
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
            { props: { color: "default" }, style: { background: pz.sunken, color: pz.ink } },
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
          "& .MuiOutlinedInput-notchedOutline": { borderColor: pz.line, borderWidth: 1.5 },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: pz.inkSoft },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: pz.primary, borderWidth: 1.5 },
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
          "&.Mui-checked .MuiSwitch-thumb": { background: pz.spark, boxShadow: "none" },
          "&.Mui-focusVisible + .MuiSwitch-track": { outline: `2px solid ${pz.ink}`, outlineOffset: 2 },
        },
        thumb: { width: 24, height: 24, background: pz.surface, boxShadow: `0 0 0 1.5px ${pz.line}, ${pz.shadowSm}` },
        track: { borderRadius: pz.radiusPill, background: pz.sunken, opacity: 1, boxShadow: `inset 0 0 0 1.5px ${pz.line}` },
      },
    },
    MuiCheckbox: { styleOverrides: { root: { color: pz.line, "&.Mui-checked": { color: pz.primary } } } },
    MuiRadio: { styleOverrides: { root: { color: pz.line, "&.Mui-checked": { color: pz.primary } } } },
    MuiSlider: {
      styleOverrides: {
        root: { height: 10 },
        rail: { background: pz.sunken, opacity: 1 },
        track: { border: 0 },
        thumb: {
          width: 26,
          height: 26,
          background: pz.spark,
          border: `4px solid ${pz.ink}`,
          boxShadow: pz.shadowSm,
          "&:hover, &.Mui-focusVisible, &.Mui-active": { boxShadow: `0 0 0 6px ${mix(pz.spark, 45)}` },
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
        indicator: { height: 3, borderRadius: 3, background: pz.spark },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { minHeight: 44, textTransform: "none", fontWeight: 600, color: pz.inkSoft, "&.Mui-selected": { color: pz.ink } },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: { root: { padding: 4, gap: 4, borderRadius: 16, background: pz.sunken } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: 0,
          borderRadius: "12px !important",
          minHeight: 40,
          textTransform: "none",
          fontWeight: 600,
          color: pz.inkSoft,
          "&.Mui-selected, &.Mui-selected:hover": { background: pz.spark, color: pz.onSpark, boxShadow: pz.shadowSm },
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
        paper: { borderRadius: pz.radiusContainer, background: pz.surface, boxShadow: pz.shadow, padding: 8 },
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
      styleOverrides: { paper: { borderRadius: 16, boxShadow: pz.shadow, border: `1px solid ${pz.line}` } },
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
          "&.Mui-selected, &.Mui-selected:hover": { background: pz.spark, color: pz.onSpark },
        },
      },
    },
    MuiStepIcon: {
      styleOverrides: {
        root: { color: pz.sunken, "&.Mui-active": { color: pz.spark }, "&.Mui-completed": { color: pz.primary } },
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
