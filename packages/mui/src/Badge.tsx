import Chip from "@mui/material/Chip";
import Box from "@mui/material/Box";
import type { HTMLAttributes } from "react";
import type { SxProps, Theme } from "@mui/material/styles";

import { mix, pz } from "./theme";

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "color"> & {
  tone?: "neutral" | "primary" | "spark" | "danger";
  sx?: SxProps<Theme>;
};

const TONE = {
  neutral: { bg: mix(pz.ink, 8), fg: pz.ink, dot: pz.inkSoft },
  primary: { bg: mix(pz.primary, 16, pz.surface), fg: pz.ink, dot: pz.primary },
  spark: { bg: pz.spark, fg: pz.onSpark, dot: pz.onSpark },
  danger: { bg: mix(pz.danger, 16, pz.surface), fg: pz.ink, dot: pz.danger },
};

/** A status label: an MUI Chip with the kit's dot. */
export function Badge({ tone = "neutral", children, sx, ...rest }: BadgeProps) {
  const look = TONE[tone] ?? TONE.neutral;
  return (
    <Chip
      component="span"
      size="small"
      data-tone={tone}
      icon={<Box component="span" aria-hidden sx={{ inlineSize: 8, blockSize: 8, borderRadius: "50%", background: look.dot }} />}
      label={children}
      sx={[
        {
          height: "auto",
          px: "10px",
          py: "4px",
          gap: "6px",
          background: look.bg,
          color: look.fg,
          font: `600 13px/1.2 ${pz.fontBody}`,
          "& .MuiChip-icon": { m: 0 },
          "& .MuiChip-label": { p: 0 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...(rest as object)}
    />
  );
}
