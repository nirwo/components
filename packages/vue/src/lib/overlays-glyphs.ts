export type OverlayGlyph = "info" | "check" | "warning" | "close" | "copy";

/** Path data for the line glyphs of the overlays group, drawn on a 24 by 24 grid. */
export const GLYPH_PATHS: Record<OverlayGlyph, string> = {
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.6v.2",
  check: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.4l2.8 2.8L16 9.6",
  warning: "M12 4 21.5 20h-19L12 4ZM12 10v4.5M12 17.1v.2",
  close: "M6 6l12 12M18 6 6 18",
  copy: "M9 9h10v11H9zM5 15V4h10",
};
