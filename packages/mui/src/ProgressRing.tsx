import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type ProgressRingProps = {
  /** Accessible name, e.g. "Upload progress". */
  label: string;
  value: number;
  max?: number;
  /** Diameter in pixels. */
  size?: number;
  /** Text for the centre and for assistive tech. Defaults to a whole percentage. */
  format?: (value: number, max: number) => string;
  className?: string;
  sx?: SxProps<Theme>;
};

const PERCENT = 100;
const DEFAULT_SIZE = 96;
const formatPercent = (value: number, max: number) => `${Math.round((value / max) * PERCENT)}%`;

/** Circular progress for work with a known amount: a determinate MUI CircularProgress over its track. */
export function ProgressRing({ label, value, max = 100, size = DEFAULT_SIZE, format = formatPercent, className, sx }: ProgressRingProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const text = format(clamped, safeMax);

  return (
    <Box
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={text}
      className={className}
      sx={[{ position: "relative", display: "inline-grid", placeItems: "center", inlineSize: size, blockSize: size }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <CircularProgress variant="determinate" value={100} size={size} thickness={4.6} aria-hidden sx={{ gridArea: "1 / 1", color: pz.sunken }} />
      <CircularProgress variant="determinate" value={(clamped / safeMax) * PERCENT} size={size} thickness={4.6} aria-hidden sx={{ gridArea: "1 / 1", color: pz.primary }} />
      <Box component="span" aria-hidden sx={{ position: "absolute", font: `700 ${Math.max(13, size * 0.2)}px/1 ${pz.fontDisplay}`, fontVariantNumeric: "tabular-nums" }}>
        {text}
      </Box>
    </Box>
  );
}
