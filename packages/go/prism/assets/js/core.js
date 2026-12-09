import { setupPalette, setupSparkline } from "./core-2.js";
import { formatValue, requirePart, setupOrbit } from "./core-3.js";
import { each, emit } from "./ready.js";

export { setSparklineValues } from "./core-2.js";
export { setFieldError, setMeter } from "./core-3.js";

const PERCENT = 100;
const DEFAULT_SLIDER_MAX = 100;
const DOCK_REACH_PX = 110;
const DOCK_MAX_GROWTH = 0.4;

/**
 * Wires every interactive core component under `root`.
 * @param {ParentNode} root
 */
export function init(root) {
  each(root, ".pz-spotlight", setupSpotlight);
  each(root, ".pz-seg", setupSegmented);
  each(root, ".pz-slider", setupSlider);
  each(root, ".pz-dock", setupDock);
  each(root, ".pz-prompt", setupPrompt);
  each(root, ".pz-palette", setupPalette);
  each(root, ".pz-orbit", setupOrbit);
  each(root, ".pz-spark-chart[data-pz-values]", setupSparkline);
  each(root, "[data-pz-dialog-open]", setupDialogOpener);
  each(root, "[data-pz-dialog-close]", setupDialogCloser);
}

/** @param {HTMLElement} surface */
function setupSpotlight(surface) {
  surface.addEventListener("pointermove", (event) => {
    const box = surface.getBoundingClientRect();
    surface.style.setProperty("--pz-mx", `${event.clientX - box.left}px`);
    surface.style.setProperty("--pz-my", `${event.clientY - box.top}px`);
  });
}

/** @param {HTMLElement} segmented */
function setupSegmented(segmented) {
  const track = requirePart(segmented, ".pz-seg__track");
  const syncThumb = () => {
    const radios = /** @type {HTMLInputElement[]} */ ([...track.querySelectorAll("input[type=radio]")]);
    const index = Math.max(0, radios.findIndex((radio) => radio.checked));
    track.style.setProperty("--pz-n", String(radios.length));
    track.style.setProperty("--pz-i", String(index));
  };
  // React falls back to the first option when nothing is chosen; a thumb with no checked radio would lie.
  const first = /** @type {HTMLInputElement | null} */ (track.querySelector("input[type=radio]"));
  if (first && !track.querySelector("input[type=radio]:checked")) first.checked = true;
  syncThumb();
  track.addEventListener("change", (event) => {
    syncThumb();
    emit(segmented, "valuechange", { value: /** @type {HTMLInputElement} */ (event.target).value });
  });
}

/** @param {HTMLElement} slider */
function setupSlider(slider) {
  const input = /** @type {HTMLInputElement} */ (requirePart(slider, "input[type=range]"));
  const output = requirePart(slider, ".pz-slider__value");
  const syncReading = () => {
    const value = Number(input.value);
    const min = Number(input.min);
    const max = input.max === "" ? DEFAULT_SLIDER_MAX : Number(input.max);
    const span = max - min || 1;
    const text = formatValue(value, slider.dataset.pzFormat);
    input.style.setProperty("--pz-fill", `${((value - min) / span) * PERCENT}%`);
    input.setAttribute("aria-valuetext", text);
    output.textContent = text;
  };
  syncReading();
  input.addEventListener("input", () => {
    syncReading();
    emit(slider, "valuechange", { value: Number(input.value) });
  });
}

/** @param {HTMLElement} dock */
function setupDock(dock) {
  const items = () => /** @type {NodeListOf<HTMLElement>} */ (dock.querySelectorAll(".pz-dock__item"));
  dock.addEventListener("pointermove", (event) => {
    for (const item of items()) {
      const box = item.getBoundingClientRect();
      const distance = Math.abs(event.clientX - (box.left + box.width / 2));
      const nearness = Math.max(0, 1 - distance / DOCK_REACH_PX);
      item.style.setProperty("--pz-scale", String(1 + DOCK_MAX_GROWTH * nearness));
    }
  });
  dock.addEventListener("pointerleave", () => {
    for (const item of items()) item.style.removeProperty("--pz-scale");
  });
  dock.addEventListener("click", (event) => {
    const chosen = /** @type {Element} */ (event.target).closest(".pz-dock__item");
    if (!(chosen instanceof HTMLElement)) return;
    for (const item of items()) item.removeAttribute("aria-current");
    chosen.setAttribute("aria-current", "true");
    emit(dock, "select", { id: chosen.dataset.pzId });
  });
}

/** @param {HTMLElement} prompt */
function setupPrompt(prompt) {
  const textarea = /** @type {HTMLTextAreaElement} */ (requirePart(prompt, "textarea"));
  const button = /** @type {HTMLButtonElement} */ (requirePart(prompt, ".pz-btn"));
  const syncButton = () => {
    button.disabled = !textarea.value.trim();
  };
  const send = () => {
    const text = textarea.value.trim();
    if (!text) return;
    emit(prompt, "send", { text });
    textarea.value = "";
    syncButton();
  };
  syncButton();
  textarea.addEventListener("input", syncButton);
  textarea.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    send();
  });
  button.addEventListener("click", send);
}

/** @param {HTMLElement} opener any element with `data-pz-dialog-open="<dialog id>"` */
function setupDialogOpener(opener) {
  opener.addEventListener("click", () => {
    const id = opener.dataset.pzDialogOpen;
    const dialog = id ? document.getElementById(id) : null;
    if (!(dialog instanceof HTMLDialogElement)) {
      throw new Error(`Prism: data-pz-dialog-open="${id}" does not match the id of a <dialog>.`);
    }
    if (!dialog.open) dialog.showModal();
  });
}

/** @param {HTMLElement} closer any element with `data-pz-dialog-close` inside a <dialog> */
function setupDialogCloser(closer) {
  closer.addEventListener("click", () => {
    const dialog = closer.closest("dialog");
    if (!dialog) throw new Error("Prism: data-pz-dialog-close must be inside the <dialog> it closes.");
    dialog.close();
  });
}
