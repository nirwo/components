// Private to the overlays group (the counterpart of OverlayParts.tsx). Not re-exported from overlays.js.

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

/** @typedef {"info" | "check" | "warning" | "close" | "copy"} OverlayGlyph */

/** @type {Record<OverlayGlyph, string>} */
export const GLYPH_PATHS = {
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.6v.2",
  check: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.4l2.8 2.8L16 9.6",
  warning: "M12 4 21.5 20h-19L12 4ZM12 10v4.5M12 17.1v.2",
  close: "M6 6l12 12M18 6 6 18",
  copy: "M9 9h10v11H9zM5 15V4h10",
};

/**
 * A decorative line glyph that takes the current text colour.
 * @param {OverlayGlyph} glyph
 * @param {string} [className] extra class after `pz-oicon`
 * @returns {SVGSVGElement}
 */
export function createIcon(glyph, className) {
  const icon = document.createElementNS(SVG_NAMESPACE, "svg");
  icon.setAttribute("class", className ? `pz-oicon ${className}` : "pz-oicon");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  const path = document.createElementNS(SVG_NAMESPACE, "path");
  path.setAttribute("d", GLYPH_PATHS[glyph]);
  icon.append(path);
  return icon;
}

/**
 * A 44px icon button that closes or dismisses its parent.
 * @param {string} label accessible name, e.g. "Dismiss: Episode 48 is live"
 * @returns {HTMLButtonElement}
 */
export function createCloseButton(label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pz-close";
  button.setAttribute("aria-label", label);
  button.append(createIcon("close"));
  return button;
}
