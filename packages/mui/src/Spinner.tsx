import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import type { SxProps, Theme } from "@mui/material/styles";

import { srOnly } from "./parts";
import { pz } from "./theme";

export type SpinnerProps = { label?: string; isLabelVisible?: boolean; className?: string; sx?: SxProps<Theme> };

/** Says that something is in progress when the amount of work is unknown. */
export function Spinner({ label = "Loading", isLabelVisible = true, className, sx }: SpinnerProps) {
  return (
    <Box
      component="span"
      role="status"
      className={className}
      sx={[{ display: "inline-flex", alignItems: "center", gap: 1.25, font: `500 14px/1 ${pz.fontBody}`, color: pz.inkSoft }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <CircularProgress size={20} thickness={5} aria-hidden />
      <Box component="span" sx={isLabelVisible ? undefined : srOnly}>
        {label}
      </Box>
    </Box>
  );
}
