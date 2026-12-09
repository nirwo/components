import { each, emit } from "./ready.js";

const NOT_DIGIT = /\D/g;
const NOT_ALPHANUMERIC = /[^a-z0-9]/gi;
const SEPARATOR = ",";
const FORM_VALUE_SELECTOR = "input[data-pz-form-value]";

/**
 * Code boxes and tags have no single native input, so an optional hidden one carries the value
 * into an enclosing form: `<input type="hidden" name="..." data-pz-form-value>` inside the component.
 * @param {HTMLElement} root
 * @param {string} text
 */
function writeFormValue(root, text) {
  const input = root.querySelector(FORM_VALUE_SELECTOR);
  if (input) input.value = text;
}

/**
 * Holds the code for one group of boxes. The code never has gaps, so it is a plain string.
 * @param {HTMLElement} group
 * @param {HTMLInputElement[]} boxes
 */
function createCode(group, boxes) {
  const length = boxes.length;
  const isAlphanumeric = boxes[0].getAttribute("inputmode") === "text";
  const clean = (text) => text.replace(isAlphanumeric ? NOT_ALPHANUMERIC : NOT_DIGIT, "").toUpperCase();
  let current = clean(boxes.map((box) => box.value).join("")).slice(0, length);

  const show = () => boxes.forEach((box, index) => (box.value = current[index] ?? ""));
  const focusBox = (index) => boxes[Math.max(0, Math.min(index, length - 1))].focus();

  const commit = (next, focusIndex) => {
    const hasChanged = next !== current;
    current = next;
    show();
    focusBox(focusIndex);
    if (!hasChanged) return;
    writeFormValue(group, next);
    emit(group, "valuechange", { value: next });
    if (next.length === length) emit(group, "complete", { value: next });
  };

  /** Writes typed or autofilled text starting at a box; writing past the end appends. */
  const writeAt = (index, text) => {
    const start = Math.min(index, current.length);
    const next = (current.slice(0, start) + text + current.slice(start + text.length)).slice(0, length);
    commit(next, start + text.length);
  };

  const removeAt = (index) => commit(current.slice(0, index) + current.slice(index + 1), index);
  const replaceAll = (text) => commit(text.slice(0, length), Math.min(text.length, length));

  return { clean, show, focusBox, writeAt, removeAt, replaceAll, filled: () => current.length };
}

/** @param {HTMLElement} group */
function setupOtp(group) {
  const boxes = Array.from(group.querySelectorAll(".pz-otp__box"));
  if (boxes.length === 0) return;
  const code = createCode(group, boxes);

  const onInput = (index, event) => {
    const boxText = boxes[index].value;
    const text = code.clean(event.data ?? boxText);
    if (text) return code.writeAt(index, text);
    if (boxText === "" && index < code.filled()) return code.removeAt(index);
    // Anything else was a character the code does not accept: put the box back.
    code.show();
  };

  const onKeyDown = (index, event) => {
    if (event.key === "ArrowLeft") code.focusBox(index - 1);
    if (event.key === "ArrowRight") code.focusBox(index + 1);
    if (event.key !== "Backspace") return;
    event.preventDefault();
    code.removeAt(index < code.filled() ? index : code.filled() - 1);
  };

  const onPaste = (event) => {
    event.preventDefault();
    const pasted = code.clean(event.clipboardData?.getData("text") ?? "");
    if (pasted) code.replaceAll(pasted);
  };

  code.show();
  boxes.forEach((box, index) => {
    box.addEventListener("input", (event) => onInput(index, event));
    box.addEventListener("keydown", (event) => onKeyDown(index, event));
    box.addEventListener("paste", onPaste);
    box.addEventListener("focus", () => box.select());
  });
}

const normalise = (tag) => tag.trim().toLocaleLowerCase();

/**
 * @param {string} tag
 * @returns {HTMLLIElement}
 */
function buildTag(tag) {
  const item = document.createElement("li");
  item.className = "pz-tags__tag";
  const text = document.createElement("span");
  text.className = "pz-tags__text";
  text.dir = "auto";
  text.textContent = tag;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "pz-tags__remove";
  remove.setAttribute("aria-label", `Remove ${tag}`);
  const cross = document.createElement("span");
  cross.className = "pz-tags__cross";
  cross.setAttribute("aria-hidden", "true");
  remove.append(cross);
  item.append(text, remove);
  return item;
}

/**
 * Splits text into the pieces that can join `tags` and the ones that cannot.
 * @param {string} text
 * @param {ReadonlyArray<string>} tags
 * @param {number} maxTags
 */
function sortPieces(text, tags, maxTags) {
  const next = [...tags];
  const skipped = [];
  for (const piece of text.split(SEPARATOR).map((part) => part.trim()).filter(Boolean)) {
    const isDuplicate = next.some((tag) => normalise(tag) === normalise(piece));
    if (isDuplicate || next.length >= maxTags) skipped.push(piece);
    else next.push(piece);
  }
  return { next, skipped };
}

/**
 * Draws the tag list the way React renders it: no list at all while there are no tags.
 * @param {HTMLElement} field
 * @param {HTMLInputElement} input
 * @param {{ tags: ReadonlyArray<string>, label: string, placeholder: string }} view
 */
function drawTags(field, input, { tags, label, placeholder }) {
  let list = field.querySelector(".pz-tags__list");
  if (tags.length === 0) {
    list?.remove();
    if (placeholder) input.placeholder = placeholder;
    return;
  }
  if (!list) {
    list = document.createElement("ul");
    list.className = "pz-tags__list";
    input.before(list);
  }
  list.setAttribute("aria-label", `${label}, ${tags.length} added`);
  list.replaceChildren(...tags.map(buildTag));
  input.removeAttribute("placeholder");
}

/**
 * Holds the tags of one field and the two ways to change them.
 * @param {HTMLElement} field
 * @param {HTMLInputElement} input
 */
function createTagEditor(field, input) {
  const status = field.querySelector('[role="status"]');
  const maxTags = Number(field.dataset.pzMaxTags) || Number.POSITIVE_INFINITY;
  const view = {
    tags: Array.from(field.querySelectorAll(".pz-tags__text"), (text) => text.textContent ?? ""),
    label: field.querySelector(".pz-label")?.textContent?.trim() ?? "",
    placeholder: input.dataset.pzPlaceholder ?? input.placeholder,
  };

  const commit = (next, message) => {
    view.tags = next;
    drawTags(field, input, view);
    if (status) status.textContent = message;
    writeFormValue(field, next.join(SEPARATOR));
    emit(field, "valuechange", { value: [...next] });
  };

  /** Adds every new, non-empty piece of the text and reports what was skipped. */
  const add = (text) => {
    const { next, skipped } = sortPieces(text, view.tags, maxTags);
    input.value = "";
    if (next.length === view.tags.length && skipped.length === 0) return;
    const added = next.slice(view.tags.length);
    const addedText = added.length > 0 ? `Added ${added.join(", ")}. ` : "";
    const skippedText = skipped.length > 0 ? `Not added: ${skipped.join(", ")} (already there or the list is full).` : "";
    commit(next, addedText + skippedText);
  };

  const remove = (index) => {
    commit(view.tags.filter((_, position) => position !== index), `Removed ${view.tags[index]}.`);
    input.focus();
  };

  drawTags(field, input, view);
  return { add, remove, count: () => view.tags.length };
}

/** @param {HTMLElement} field */
function setupTagInput(field) {
  const input = field.querySelector(".pz-tags__input");
  if (!input) return;
  const editor = createTagEditor(field, input);

  const onKeyDown = (event) => {
    if (event.isComposing) return;
    if (event.key === "Backspace" && input.value === "" && editor.count() > 0) return editor.remove(editor.count() - 1);
    const isAddKey = event.key === "Enter" || event.key === SEPARATOR;
    if (!isAddKey || input.value.trim() === "") return;
    event.preventDefault();
    editor.add(input.value);
  };

  const onRemoveClick = (event) => {
    const item = event.target instanceof Element && event.target.closest(".pz-tags__remove")?.closest(".pz-tags__tag");
    if (item) editor.remove(Array.from(item.parentElement.children).indexOf(item));
  };

  field.addEventListener("click", onRemoveClick);
  input.addEventListener("keydown", onKeyDown);
  input.addEventListener("input", () => input.value.includes(SEPARATOR) && editor.add(input.value));
  input.addEventListener("blur", () => input.value.trim() !== "" && editor.add(input.value));
}

/**
 * Wires OtpInput and TagInput under `root`.
 * @param {ParentNode} root
 */
export function initCodeAndTags(root) {
  each(root, ".pz-otp", setupOtp);
  each(root, ".pz-tags", setupTagInput);
}
