import { useId } from "react";
import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label } from "./parts";
import { pz } from "./theme";

const HIGH_RATIO = 0.9;

export type MeterProps = {
  label: string;
  value: number;
  max?: number;
  /** Text for the reading, e.g. "412 of 500 MB". */
  valueText?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** A reading against a known limit, on MUI LinearProgress. Turns to the danger colour near the limit. */
export function Meter({ label, value, max = 100, valueText, className, sx }: MeterProps) {
  const id = useId();
  const safeMax = max > 0 ? max : 1;
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const isHigh = ratio >= HIGH_RATIO;
  const reading = valueText ?? `${Math.round(ratio * 100)}%`;

  return (
    <Box className={className} data-state={isHigh ? "high" : "ok"} sx={sx}>
      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1.5, mb: 1 }}>
        <Label component="span" id={id}>
          {label}
        </Label>
        <Box component="span" sx={{ font: `600 14px/1 ${pz.fontBody}`, fontVariantNumeric: "tabular-nums", color: isHigh ? pz.danger : pz.inkSoft }}>
          {isHigh ? `${reading}, nearly full` : reading}
        </Box>
      </Box>
      <Box
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(safeMax, Math.max(0, value))}
        aria-valuetext={reading}
      >
        <LinearProgress variant="determinate" value={ratio * 100} color={isHigh ? "error" : "primary"} aria-hidden />
      </Box>
    </Box>
  );
}
