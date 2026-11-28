import { GLYPH_PATHS } from "./overlays-3.js";
import { each, emit } from "./ready.js";

export { configureToasts, toast } from "./overlays-2.js";

const DRAWER_OPEN_ATTRIBUTE = "data-pz-drawer-open";
const DRAWER_CLOSE_SELECTOR = ".pz-drawer__head > .pz-close, [data-pz-drawer-close]";
const DRAWER_START_OPEN_ATTRIBUTE = "data-pz-open";

const POPOVER_GAP_PX = 8;
/** Must match max-inline-size of .pz-popover__panel. */
const POPOVER_PANEL_MAX_PX = 320;

const COPY_RESET_MS = 2000;
const COPY_GLYPHS = { idle: "copy", copied: "check", failed: "warning" };
const DEFAULT_COPIED_LABEL = "Copied";
const DEFAULT_FAILED_LABEL = "Could not copy";

/** The arc is normalised to this length so the dash maths is a plain percentage. */
const RING_PATH_LENGTH = 100;

/** Documents that already route clicks on drawer triggers. */
const documentsWithDrawerTriggers = new WeakSet();

/** @param {HTMLElement} banner */
function setupBanner(banner) {
  const close = banner.querySelector(":scope > .pz-banner__close");
  if (!close) return;
  close.addEventListener("click", () => {
    // Fired before removal so that listeners on ancestors still receive it.
    emit(banner, "dismiss", null);
    banner.remove();
  });
}

/**
 * Opens a drawer as a modal. Focus moves into it and returns to the opener when it closes.
 * @param {HTMLDialogElement} drawer the `dialog.pz-drawer` element
 */
export function openDrawer(drawer) {
  if (!drawer.open) drawer.showModal();
}

/**
 * Closes a drawer. It then fires `pz:close`, as it does for Escape and backdrop clicks.
 * @param {HTMLDialogElement} drawer the `dialog.pz-drawer` element
 */
export function closeDrawer(drawer) {
  if (drawer.open) drawer.close();
}

/** @param {HTMLDialogElement} drawer */
function setupDrawer(drawer) {
  drawer.addEventListener("click", (event) => {
    const target = /** @type {Element} */ (event.target);
    // The dialog has no padding, so a click that lands on the element itself is a click on the backdrop.
    const isBackdrop = target === drawer;
    const closer = target.closest(DRAWER_CLOSE_SELECTOR);
    const isOwnCloser = closer !== null && closer.closest("dialog") === drawer;
    if (isBackdrop || isOwnCloser) drawer.close();
  });
  drawer.addEventListener("close", () => emit(drawer, "close", null));
  // Markup cannot open a dialog as a modal, so a drawer that should start open says so with this attribute.
  if (drawer.hasAttribute(DRAWER_START_OPEN_ATTRIBUTE)) openDrawer(drawer);
}

/** @param {MouseEvent} event */
function openDrawerFromTrigger(event) {
  if (!(event.target instanceof Element)) return;
  const trigger = event.target.closest(`[${DRAWER_OPEN_ATTRIBUTE}]`);
  if (!trigger) return;
  const id = trigger.getAttribute(DRAWER_OPEN_ATTRIBUTE);
  const drawer = id ? trigger.ownerDocument.getElementById(id) : null;
  if (!(drawer instanceof HTMLDialogElement)) {
    throw new Error(`Prism drawer: ${DRAWER_OPEN_ATTRIBUTE}="${id}" does not point at a <dialog class="pz-drawer">.`);
  }
  openDrawer(drawer);
}

/**
 * Triggers are routed from the document rather than bound one by one: a trigger is usually a
 * .pz-btn, which another group may already have claimed through each().
 * @param {ParentNode} root
 */
function bindDrawerTriggers(root) {
  const owner = root.ownerDocument ?? root;
  if (documentsWithDrawerTriggers.has(owner)) return;
  documentsWithDrawerTriggers.add(owner);
  owner.addEventListener("click", openDrawerFromTrigger);
}

/**
 * Top-layer elements ignore positioned ancestors, so the panel is placed in page coordinates.
 * @param {HTMLElement} wrapper
 * @param {"start" | "end"} align
 * @returns {{ top: number, left?: number, right?: number }}
 */
function measurePlacement(wrapper, align) {
  const rect = wrapper.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const isRtl = getComputedStyle(wrapper).direction === "rtl";
  const wantsLeftEdge = (align === "start") !== isRtl;
  const fitsFromLeft = rect.left + POPOVER_PANEL_MAX_PX <= viewportWidth;
  const fitsFromRight = rect.right - POPOVER_PANEL_MAX_PX >= 0;
  const usesLeftEdge = wantsLeftEdge ? fitsFromLeft || !fitsFromRight : fitsFromLeft && !fitsFromRight;
  const top = rect.bottom + window.scrollY + POPOVER_GAP_PX;
  if (usesLeftEdge) return { top, left: Math.max(POPOVER_GAP_PX, rect.left) + window.scrollX };
  return { top, right: Math.max(POPOVER_GAP_PX, viewportWidth - rect.right) - window.scrollX };
}

/** @param {number | undefined} value */
const toLength = (value) => (value === undefined ? "auto" : `${value}px`);

/** @param {HTMLElement} wrapper */
function setupPopover(wrapper) {
  const trigger = wrapper.querySelector(":scope > [popovertarget]");
  const panel = /** @type {HTMLElement | null} */ (wrapper.querySelector(":scope > .pz-popover__panel"));
  if (!trigger || !panel) return;
  // Click listeners run before the browser toggles the popover, so the panel never paints in the wrong place.
  trigger.addEventListener("click", () => {
    const align = wrapper.dataset.pzAlign === "end" ? "end" : "start";
    const placement = measurePlacement(wrapper, align);
    panel.style.setProperty("--pz-popover-top", toLength(placement.top));
    panel.style.setProperty("--pz-popover-left", toLength(placement.left));
    panel.style.setProperty("--pz-popover-right", toLength(placement.right));
  });
}

/**
 * The visible label is the button's text node; the icon next to it must survive label changes.
 * @param {HTMLElement} button
 * @returns {Text}
 */
function findLabelNode(button) {
  const existing = [...button.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.data.trim() !== "");
  if (existing) return /** @type {Text} */ (existing);
  const created = document.createTextNode("");
  button.append(created);
  return created;
}

/** @param {HTMLElement} wrapper */
function setupCopy(wrapper) {
  const button = /** @type {HTMLElement | null} */ (wrapper.querySelector(":scope > button"));
  const status = wrapper.querySelector(':scope > [role="status"]');
  if (!button || !status) return;
  const labelNode = findLabelNode(button);
  const labels = {
    idle: labelNode.data.trim(),
    copied: wrapper.dataset.pzCopiedLabel ?? DEFAULT_COPIED_LABEL,
    failed: wrapper.dataset.pzFailedLabel ?? DEFAULT_FAILED_LABEL,
  };
  let resetTimer;

  /** @param {"idle" | "copied" | "failed"} state */
  const setState = (state) => {
    window.clearTimeout(resetTimer);
    wrapper.dataset.state = state;
    button.querySelector(".pz-copy__icon path")?.setAttribute("d", GLYPH_PATHS[COPY_GLYPHS[state]]);
    labelNode.data = labels[state];
    status.textContent = state === "idle" ? "" : labels[state];
    if (state !== "idle") resetTimer = window.setTimeout(() => setState("idle"), COPY_RESET_MS);
  };

  button.addEventListener("click", () => {
    const value = wrapper.dataset.pzValue;
    if (value === undefined) console.error("Prism copy button: .pz-copy has no data-pz-value to copy.", wrapper);
    // Clipboard access is missing on insecure origins and can be denied; both end in the visible failed label.
    if (value === undefined || !navigator.clipboard) {
      setState("failed");
      return;
    }
    navigator.clipboard.writeText(value).then(
      () => setState("copied"),
      () => setState("failed"),
    );
  });
}

/**
 * @param {number} value
 * @param {number} max
 */
const formatPercent = (value, max) => `${Math.round((value / max) * RING_PATH_LENGTH)}%`;

/**
 * Moves a progress ring to a new value: the arc, the centre text and what assistive tech reads.
 * @param {HTMLElement} ring the `.pz-ring` element
 * @param {number} value
 * @param {{ max?: number, format?: (value: number, max: number) => string }} [options]
 *   `max` defaults to the ring's aria-valuemax; `format` defaults to a whole percentage.
 */
export function setProgress(ring, value, options = {}) {
  if (!Number.isFinite(value)) throw new TypeError(`Prism progress ring: value must be a finite number, got ${value}.`);
  const fill = ring.querySelector(".pz-ring__fill");
  const text = ring.querySelector(".pz-ring__value");
  if (!fill || !text) throw new Error("Prism progress ring: element is missing .pz-ring__fill or .pz-ring__value.");
  const max = options.max ?? Number(ring.getAttribute("aria-valuemax"));
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const label = (options.format ?? formatPercent)(clamped, safeMax);
  ring.setAttribute("aria-valuemax", String(safeMax));
  ring.setAttribute("aria-valuenow", String(clamped));
  ring.setAttribute("aria-valuetext", label);
  fill.setAttribute("stroke-dasharray", `${(clamped / safeMax) * RING_PATH_LENGTH} ${RING_PATH_LENGTH}`);
  text.textContent = label;
}

/**
 * Wires the overlays group under `root`: banners, drawers and their triggers, popovers and copy buttons.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, ".pz-banner", setupBanner);
  each(root, "dialog.pz-drawer", setupDrawer);
  bindDrawerTriggers(root);
  each(root, ".pz-popover", setupPopover);
  each(root, ".pz-copy", setupCopy);
}
