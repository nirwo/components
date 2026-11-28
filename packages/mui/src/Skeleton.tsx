import Box from "@mui/material/Box";
import MuiSkeleton from "@mui/material/Skeleton";
import type { SxProps, Theme } from "@mui/material/styles";

export type SkeletonProps = {
  /** Text draws lines of copy, block a card or image, circle an avatar. */
  variant?: "text" | "block" | "circle";
  /** Number of lines for the text variant. The last one is shorter. */
  lines?: number;
  /** Any CSS length. Numbers are pixels. */
  width?: number | string;
  /** Any CSS length. Numbers are pixels. */
  height?: number | string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Placeholder in the shape of content that is loading (MUI Skeleton). Put aria-busy="true" on the parent while it shows. */
export function Skeleton({ variant = "text", lines = 1, width, height, className, sx }: SkeletonProps) {
  if (variant === "circle") {
    return <MuiSkeleton variant="circular" width={width ?? 48} height={height ?? width ?? 48} className={className} sx={sx} aria-hidden />;
  }
  if (variant === "block") {
    return <MuiSkeleton variant="rounded" width={width ?? "100%"} height={height ?? 120} className={className} sx={[{ borderRadius: "var(--pz-radius-control)" }, ...(Array.isArray(sx) ? sx : [sx])]} aria-hidden />;
  }
  const lineCount = Math.max(1, Math.floor(lines));
  return (
    <Box component="span" aria-hidden className={className} sx={[{ display: "grid", gap: 0.75, inlineSize: width ?? "100%" }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {Array.from({ length: lineCount }, (_, index) => (
        <MuiSkeleton key={index} variant="text" height={height ?? 18} width={lineCount > 1 && index === lineCount - 1 ? "62%" : "100%"} sx={{ transform: "none", borderRadius: "6px" }} />
      ))}
    </Box>
  );
}
