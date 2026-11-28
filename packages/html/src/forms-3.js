import { each, emit } from "./ready.js";

const BYTES_PER_UNIT = 1024;
const SIZE_UNITS = ["bytes", "KB", "MB", "GB"];
const DRAGGING_TEXT = "Let go to add";
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const CROSSED_EYE_PATH = "M4 4l16 16";
const MAX_STRENGTH = 4;
const DEFAULT_STRENGTH_LABELS = ["Too easy to guess", "Weak", "Fair", "Good", "Strong"];

/** @param {number} bytes */
function formatSize(bytes) {
  const unitIndex = Math.min(SIZE_UNITS.length - 1, bytes > 0 ? Math.floor(Math.log(bytes) / Math.log(BYTES_PER_UNIT)) : 0);
  const amount = bytes / BYTES_PER_UNIT ** unitIndex;
  return `${unitIndex === 0 ? amount : amount.toFixed(1)} ${SIZE_UNITS[unitIndex]}`;
}

/**
 * Mirrors the browser's `accept` matching, which the picker enforces but a drop does not.
 * @param {File} file
 * @param {string} accept
 */
function isAccepted(file, accept) {
  if (!accept) return true;
  const fileName = file.name.toLowerCase();
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith(".")) return fileName.endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

/**
 * Puts dropped files into the real input so a surrounding form submits them.
 * @param {HTMLInputElement} input
 * @param {File[]} files
 */
function syncInput(input, files) {
  if (typeof DataTransfer === "undefined") return;
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}

/**
 * @param {number} skippedCount
 * @param {boolean} isMultiple
 */
function buildSkippedNote(skippedCount, isMultiple) {
  const note = document.createElement("p");
  note.className = "pz-hint";
  note.setAttribute("data-error", "");
  const subject = skippedCount === 1 ? "1 file was skipped" : `${skippedCount} files were skipped`;
  const reason = isMultiple ? "the type is not accepted." : "the type is not accepted or only one file is allowed.";
  note.textContent = `${subject} because ${reason}`;
  return note;
}

/** @param {File[]} files */
function buildFileList(files) {
  const list = document.createElement("ul");
  list.className = "pz-filedrop__files";
  list.setAttribute("aria-label", "Chosen files");
  for (const file of files) {
    const item = document.createElement("li");
    item.className = "pz-filedrop__file";
    const name = document.createElement("span");
    name.className = "pz-filedrop__name";
    name.dir = "auto";
    name.textContent = file.name;
    const size = document.createElement("span");
    size.className = "pz-filedrop__size";
    size.textContent = formatSize(file.size);
    item.append(name, size);
    list.append(item);
  }
  return list;
}

/**
 * Keeps the chosen files of one drop zone and redraws its status region.
 * @param {HTMLElement} field
 * @param {HTMLInputElement} input
 */
function createFilePicker(field, input) {
  const status = field.querySelector('[role="status"]');
  let files = [];

  const draw = (skippedCount) => {
    const parts = [];
    if (skippedCount > 0) parts.push(buildSkippedNote(skippedCount, input.multiple));
    if (files.length > 0) parts.push(buildFileList(files));
    status?.replaceChildren(...parts);
  };

  const keep = (next) => {
    files = next;
    emit(field, "fileschange", { files: [...next] });
  };

  /** @param {File[]} incoming @param {boolean} isDropped */
  return (incoming, isDropped) => {
    const accepted = incoming.filter((file) => isAccepted(file, input.accept));
    const kept = input.multiple ? accepted : accepted.slice(0, 1);
    // An empty selection means the picker was reopened and cancelled, which empties the native input: mirror that.
    const shouldReplace = incoming.length === 0 || kept.length > 0;
    if (isDropped && kept.length > 0) syncInput(input, kept);
    if (shouldReplace) keep(kept);
    draw(incoming.length - kept.length);
  };
}

/** @param {HTMLElement} field */
function setupFileDrop(field) {
  const zone = field.querySelector(".pz-filedrop__zone");
  const input = field.querySelector(".pz-filedrop__input");
  const hint = field.querySelector(".pz-filedrop__hint");
  if (!zone || !input) return;
  const take = createFilePicker(field, input);
  const restingText = hint?.textContent ?? "";
  const restingLead = `Drop ${input.multiple ? "files" : "a file"} here, or press to browse.`;
  const draggingText = DRAGGING_TEXT + (restingText.startsWith(restingLead) ? restingText.slice(restingLead.length) : "");

  const setDragging = (isDragging) => {
    zone.toggleAttribute("data-dragging", isDragging);
    if (hint) hint.textContent = isDragging ? draggingText : restingText;
  };

  const onDrag = (event) => {
    event.preventDefault();
    if (!input.disabled) setDragging(true);
  };

  zone.addEventListener("dragenter", onDrag);
  zone.addEventListener("dragover", onDrag);
  zone.addEventListener("dragleave", (event) => {
    const isStillInside = event.relatedTarget instanceof Node && zone.contains(event.relatedTarget);
    if (!isStillInside) setDragging(false);
  });
  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    setDragging(false);
    if (!input.disabled) take(Array.from(event.dataTransfer?.files ?? []), true);
  });
  input.addEventListener("change", () => take(Array.from(input.files ?? []), false));
}

function buildClearButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pz-search__clear";
  button.setAttribute("aria-label", "Clear search");
  const cross = document.createElement("span");
  cross.className = "pz-search__cross";
  cross.setAttribute("aria-hidden", "true");
  button.append(cross);
  return button;
}

/** @param {HTMLElement} field */
function setupSearchField(field) {
  const wrap = field.querySelector(".pz-search__wrap");
  const input = field.querySelector(".pz-search__input");
  if (!wrap || !input) return;
  const clearButton = wrap.querySelector(".pz-search__clear") ?? buildClearButton();
  const shortcut = wrap.querySelector(".pz-search__shortcut");

  // React renders the clear button only with text and the shortcut only without, so they swap places.
  const show = () => {
    const isEmpty = input.value === "";
    if (isEmpty) clearButton.remove();
    else wrap.append(clearButton);
    if (!shortcut) return;
    if (isEmpty) wrap.append(shortcut);
    else shortcut.remove();
  };

  const update = () => {
    show();
    emit(field, "valuechange", { value: input.value });
  };

  show();
  input.addEventListener("input", update);
  clearButton.addEventListener("click", () => {
    input.value = "";
    update();
    input.focus();
  });
}

/** @param {HTMLElement} field */
function setupPasswordField(field) {
  const input = field.querySelector(".pz-password__input");
  const toggle = field.querySelector(".pz-password__toggle");
  const icon = toggle?.querySelector(".pz-password__icon");
  if (!input || !toggle) return;
  const slash = document.createElementNS(SVG_NAMESPACE, "path");
  slash.setAttribute("d", CROSSED_EYE_PATH);

  toggle.addEventListener("click", () => {
    const shouldReveal = input.type === "password";
    input.type = shouldReveal ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(shouldReveal));
    if (shouldReveal) icon?.append(slash);
    else slash.remove();
  });
}

/**
 * Sets the strength meter of a PasswordField, the way the React `strength` prop does.
 * The field must already contain the `pz-password__strength` paragraph from the recipe.
 * @param {Element} field the `.pz-password` element
 * @param {number} strength 0 (weakest) to 4 (strongest)
 * @param {ReadonlyArray<string>} [labels] five names for the scores 0 to 4
 */
export function setPasswordStrength(field, strength, labels = DEFAULT_STRENGTH_LABELS) {
  const meter = field.querySelector(".pz-password__strength");
  if (!meter) throw new Error("setPasswordStrength: the field has no .pz-password__strength element");
  if (!Number.isInteger(strength) || strength < 0 || strength > MAX_STRENGTH) {
    throw new RangeError(`setPasswordStrength: strength must be a whole number from 0 to ${MAX_STRENGTH}, got ${strength}`);
  }
  meter.setAttribute("data-strength", String(strength));
  meter.querySelectorAll(".pz-password__bar").forEach((bar, index) => bar.toggleAttribute("data-on", index < strength));
  const level = meter.querySelector(".pz-password__level");
  if (level) level.textContent = `Strength: ${labels[strength]}`;
}

/**
 * Wires FileDrop, SearchField and PasswordField under `root`.
 * @param {ParentNode} root
 */
export function initFilesSearchAndPassword(root) {
  each(root, ".pz-filedrop", setupFileDrop);
  each(root, ".pz-search", setupSearchField);
  each(root, ".pz-password", setupPasswordField);
}
