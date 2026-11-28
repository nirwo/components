import { initCodeAndTags } from "./forms-2.js";
import { initFilesSearchAndPassword } from "./forms-3.js";
import { each, emit } from "./ready.js";

export { setPasswordStrength } from "./forms-3.js";

/** Screen readers hear the remaining count only once it drops to this many characters. */
const ANNOUNCE_REMAINING_FROM = 20;
const DEFAULT_MIN = 0;
const DEFAULT_STEP = 1;

/** @param {HTMLElement} field */
function setupSelect(field) {
  const select = field.querySelector(".pz-select__input");
  if (!select) return;
  select.addEventListener("change", () => emit(field, "valuechange", { value: select.value }));
}

/** @param {HTMLElement} field */
function setupTextarea(field) {
  const area = field.querySelector(".pz-textarea__input");
  if (!area) return;
  const count = field.querySelector(".pz-textarea__count");
  const visible = count?.querySelector("[aria-hidden]");
  const spoken = count?.querySelector("[aria-live]");
  const hasCount = Boolean(count && visible && spoken) && area.maxLength >= 0;

  const showCount = () => {
    const remaining = area.maxLength - area.value.length;
    visible.textContent = `${area.value.length} / ${area.maxLength}`;
    spoken.textContent = remaining <= ANNOUNCE_REMAINING_FROM ? `${remaining} characters left` : "";
    count.toggleAttribute("data-full", remaining <= 0);
  };

  if (hasCount) showCount();
  area.addEventListener("input", () => {
    if (hasCount) showCount();
    emit(field, "valuechange", { value: area.value });
  });
}

/** @param {HTMLElement} group */
function setupRadioCards(group) {
  group.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.matches(".pz-radio-cards__input")) return;
    emit(group, "valuechange", { value: input.value });
  });
}

/** @param {HTMLElement} group */
function setupRating(group) {
  const inputs = Array.from(group.querySelectorAll(".pz-rating__input"));
  const output = group.querySelector(".pz-rating__value");

  const show = () => {
    const current = Number(inputs.find((input) => input.checked)?.value ?? 0);
    for (const input of inputs) {
      input.closest(".pz-rating__star")?.toggleAttribute("data-filled", Number(input.value) <= current);
    }
    if (output) output.textContent = current > 0 ? `${current} of ${inputs.length}` : "Not rated yet";
    return current;
  };

  show();
  group.addEventListener("change", () => emit(group, "valuechange", { value: show() }));
}

/** @param {string} step */
function countDecimals(step) {
  return step.split(".")[1]?.length ?? 0;
}

/**
 * Reads the range from the native attributes, with the defaults the React component uses.
 * @param {HTMLInputElement} input
 */
function readRange(input) {
  const step = Number(input.step) || DEFAULT_STEP;
  return {
    min: input.min === "" ? DEFAULT_MIN : Number(input.min),
    max: input.max === "" ? Number.MAX_SAFE_INTEGER : Number(input.max),
    step,
    decimals: countDecimals(String(step)),
  };
}

/** @param {HTMLElement} field */
function setupNumberStepper(field) {
  const input = field.querySelector(".pz-numstep__input");
  const [decrease, increase] = field.querySelectorAll(".pz-numstep__button");
  if (!input || !decrease || !increase) return;
  const range = readRange(input);
  /** Clamps to the range and trims floating-point noise to the precision of the step. */
  const tidy = (raw) => Number(Math.min(range.max, Math.max(range.min, raw)).toFixed(range.decimals));
  let current = tidy(input.value === "" ? range.min : Number(input.value));

  const show = () => {
    // Rewriting an equal number would erase a half-typed "1." or "-", so only write real changes.
    if (input.value === "" || Number(input.value) !== current) input.value = String(current);
    decrease.disabled = input.disabled || current <= range.min;
    increase.disabled = input.disabled || current >= range.max;
  };

  const commit = (raw) => {
    const next = tidy(raw);
    const hasChanged = next !== current;
    current = next;
    show();
    if (hasChanged) emit(field, "valuechange", { value: next });
  };

  const onType = () => {
    const typed = Number(input.value);
    const isUsable = input.value.trim() !== "" && Number.isFinite(typed) && typed >= range.min && typed <= range.max;
    if (isUsable) commit(typed);
  };

  show();
  decrease.addEventListener("click", () => commit(current - range.step));
  increase.addEventListener("click", () => commit(current + range.step));
  input.addEventListener("input", onType);
  input.addEventListener("blur", show);
}

/**
 * Wires every forms component under `root`: Select, Textarea, RadioCards, Rating, NumberStepper,
 * OtpInput, TagInput, FileDrop, SearchField and PasswordField.
 * @param {ParentNode} root
 */
export function init(root) {
  each(root, ".pz-select", setupSelect);
  each(root, ".pz-textarea", setupTextarea);
  each(root, ".pz-radio-cards", setupRadioCards);
  each(root, "fieldset.pz-rating", setupRating);
  each(root, ".pz-numstep", setupNumberStepper);
  initCodeAndTags(root);
  initFilesSearchAndPassword(root);
}
