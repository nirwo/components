import Typography from "@mui/material/Typography";
import type { TypographyProps } from "@mui/material/Typography";

import { pz } from "./theme";

/** Private to the MUI build: hides content visually and keeps it for screen readers. */
export const srOnly = {
  position: "absolute",
  inlineSize: "1px",
  blockSize: "1px",
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

/** Private to the MUI build: the kit's field label (600 14px, ink). */
export function Label(props: TypographyProps<"label"> & { component?: React.ElementType; htmlFor?: string }) {
  const { sx, component = "label", ...rest } = props;
  return (
    <Typography
      component={component}
      sx={[{ display: "block", font: `600 14px/1.3 ${pz.fontBody}`, color: pz.ink }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    />
  );
}

/** Private to the MUI build: the kit's note under a field. */
export function Hint({ isError, ...rest }: TypographyProps<"p"> & { isError?: boolean }) {
  return (
    <Typography
      component="p"
      sx={{ m: "6px 0 0", font: `400 13px/1.4 ${pz.fontBody}`, color: isError ? pz.danger : pz.inkSoft, fontWeight: isError ? 600 : 400 }}
      {...rest}
    />
  );
}

/** Private to the MUI build: a real button for a Chip's remove action, so it has a name and a tab stop. */
export function RemoveButton({ label, onClick, className }: { label: string; onClick?: React.MouseEventHandler; className?: string }) {
  return (
    <Typography
      component="button"
      type="button"
      aria-label={label}
      onClick={onClick}
      className={className}
      sx={{ display: "grid", placeItems: "center", inlineSize: 22, blockSize: 22, p: 0, border: 0, borderRadius: "50%", background: "transparent", color: "inherit", cursor: "pointer", "&:hover": { background: "color-mix(in oklch, currentColor 14%, transparent)" } }}
    >
      <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" style={{ stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" }}>
        <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
      </svg>
    </Typography>
  );
}
