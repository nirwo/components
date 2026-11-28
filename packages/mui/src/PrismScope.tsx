"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import Box from "@mui/material/Box";
import DefaultPropsProvider from "@mui/material/DefaultPropsProvider";
import { ThemeProvider, useTheme } from "@mui/material/styles";
import type { SxProps, Theme } from "@mui/material/styles";

import { cx } from "./cx";
import { mix, prismTheme, pz } from "./theme";

export type PrismScopeProps = HTMLAttributes<HTMLDivElement> & {
  /** Hue in degrees (0-360). Every colour inside the scope derives from it, MUI's included. */
  hue?: number;
  /** Force a scheme. Leave unset to follow the page's `color-scheme`. */
  scheme?: "light" | "dark";
  /** A theme from `createPrismTheme()`, for projects that extend it. The outermost scope applies it. */
  theme?: Theme;
  sx?: SxProps<Theme>;
};

const InsidePrism = createContext(false);

const PORTALLED = ["MuiModal", "MuiPopover", "MuiPopper"] as const;

/**
 * Menus, dialogs and tooltips render into the scope instead of the end of <body>, so they keep
 * the scope's tokens and hue. Other default props from the theme are kept.
 */
function PortalIntoScope({ node, children }: { node: HTMLElement | null; children: React.ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => {
    const components = (theme.components ?? {}) as Record<string, { defaultProps?: object } | undefined>;
    const next: Record<string, object | undefined> = { ...components };
    if (node) {
      for (const name of PORTALLED) next[name] = { ...components[name]?.defaultProps, container: node };
    }
    return next;
  }, [theme, node]);
  return <DefaultPropsProvider value={value as object}>{children}</DefaultPropsProvider>;
}

const scopeStyles = {
  color: pz.ink,
  fontFamily: pz.fontBody,
  // MUI text inputs show focus on their outline instead, so their inner <input> is left alone.
  "& :focus-visible:not(.MuiInputBase-input)": {
    outline: `2px solid ${pz.ink}`,
    outlineOffset: "2px",
    boxShadow: `0 0 0 6px ${mix(pz.spark, 75)}`,
  },
  "@media (prefers-reduced-motion: reduce)": {
    "& *, & *::before, & *::after": { transitionDuration: "0.01ms !important", animationDuration: "0.01ms !important" },
  },
} as const;

/** Wrap any part of an app to give it Prism tokens and the Prism theme for Material UI. */
export function PrismScope({ hue, scheme, theme, className, style, sx, children, ...rest }: PrismScopeProps) {
  const isNested = useContext(InsidePrism);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const scoped = { ...(hue === undefined ? {} : { "--pz-hue": hue }), ...style } as CSSProperties;

  const scope = (
    <Box
      ref={setNode}
      className={cx("pz", className)}
      data-scheme={scheme}
      style={scoped}
      sx={[scopeStyles, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      <PortalIntoScope node={node}>{children}</PortalIntoScope>
    </Box>
  );

  if (isNested && !theme) return scope;
  return (
    // colorSchemeNode={null}: each scope carries its own data-scheme, so MUI leaves <html> alone.
    <ThemeProvider theme={theme ?? prismTheme} {...({ colorSchemeNode: null } as object)}>
      <InsidePrism.Provider value>{scope}</InsidePrism.Provider>
    </ThemeProvider>
  );
}
