import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import MuiAlert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import type { SxProps, Theme } from "@mui/material/styles";

import { OverlayIcon } from "./OverlayParts";
import type { OverlayGlyph } from "./OverlayParts";
import { pz } from "./theme";

export type AlertTone = "neutral" | "primary" | "danger";

export type AlertProps = {
  /** Danger is announced at once (role="alert"); the others wait their turn (role="status"). */
  tone?: AlertTone;
  title: string;
  /** The body: what happened and what to do next. */
  children?: ReactNode;
  /** Replaces the default icon for the tone. Treated as decoration. */
  icon?: ReactNode;
  /** Buttons or links that act on the message. */
  actions?: ReactNode;
  className?: string;
  sx?: SxProps<Theme>;
};

const TONE_GLYPHS: Record<AlertTone, OverlayGlyph> = { neutral: "info", primary: "check", danger: "warning" };
const SEVERITY = { neutral: "info", primary: "success", danger: "error" } as const;

/** Inline message that stays in the page flow next to the thing it is about. MUI Alert. */
export function Alert({ tone = "neutral", title, children, icon, actions, className, sx }: AlertProps) {
  return (
    <MuiAlert
      severity={SEVERITY[tone]}
      role={tone === "danger" ? "alert" : "status"}
      data-tone={tone}
      icon={<Box component="span" aria-hidden sx={{ display: "flex", "& svg": { inlineSize: 22, blockSize: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } }}>{icon ?? <OverlayIcon glyph={TONE_GLYPHS[tone]} />}</Box>}
      className={className}
      sx={[
        tone === "neutral" && { background: pz.sunken, "& .MuiAlert-icon": { color: pz.inkSoft } },
        tone === "primary" && { background: `color-mix(in oklch, ${pz.primary} 12%, ${pz.surface})`, "& .MuiAlert-icon": { color: pz.primary } },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <AlertTitle dir="auto" sx={{ font: `700 15px/1.35 ${pz.fontBody}`, mb: children ? 0.5 : 0 }}>
        {title}
      </AlertTitle>
      {children ? <Box sx={{ color: pz.inkSoft, lineHeight: 1.5 }}>{children}</Box> : null}
      {actions ? <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>{actions}</Box> : null}
    </MuiAlert>
  );
}
