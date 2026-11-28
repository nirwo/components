import Paper from "@mui/material/Paper";
import type { PaperProps } from "@mui/material/Paper";

import { pz } from "./theme";

export type SurfaceProps = Omit<PaperProps, "variant"> & { tone?: "raised" | "sunken" };

/** A Paper with the kit's container radius: raised panel or inset well. */
export function Surface({ tone = "raised", sx, ...rest }: SurfaceProps) {
  const isSunken = tone === "sunken";
  return (
    <Paper
      elevation={isSunken ? 0 : 4}
      data-tone={tone}
      sx={[
        { p: 3, borderRadius: pz.radiusContainer, background: isSunken ? pz.sunken : pz.surface },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
