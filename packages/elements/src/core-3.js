// Core overlays and data-driven elements: dialog, command palette, dock, orbit timeline, sparkline.
import { formatValue } from "../../html/src/core-3.js";
import { init, setSparklineValues } from "../../html/src/core.js";

import { PrismElement, contentOf, define, el, svg, uid } from "./base.js";
import { applyOpen, hasRequired, reflect, triggersFor } from "./core-util.js";

const DEFAULT_ORBIT_SIZE = 300;
const FULL_TURN_DEGREES = 360;
const SPARK_VIEW_BOX = "0 0 100 32";
const SPARK_FILL_TOP_OPACITY = 0.35;
const VALUE_SEPARATOR = ",";

/**
 * Base for the two modal elements: keeps the `open` prop and the native dialog in step.
 * The browser closes a dialog by itself (Escape, a close button), so "close" is reflected back.
 */
class ModalElement extends PrismElement {
  static init = init;

  #openWatcher = null;

  rendered() {
    const dialog = this.querySelector(":scope > dialog");
    if (!dialog) return;
    applyOpen(dialog, Boolean(this.getProp("open")));
    // A trigger, a shortcut or Escape changes the dialog directly; keep the `open` prop true to it,
    // so a later re-render restores the state the user is looking at.
    this.#openWatcher?.disconnect();
    this.#openWatcher = new MutationObserver(() => reflect(this, "open", dialog.open));
    this.#openWatcher.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  }

  /** Moving an open dialog in the page drops it out of the top layer; put it back. */
  reconnected() {
    const dialog = this.querySelector(":scope > dialog");
    if (!dialog?.open || dialog.matches(":modal")) return;
    dialog.removeAttribute("open");
    dialog.showModal();
  }

  update(name) {
    if (name !== "open") return false;
    applyOpen(this.querySelector(":scope > dialog"), Boolean(this.getProp("open")));
    return true;
  }
}

/** <pz-dialog>: a modal on the native dialog; children are the body, slot="actions" the buttons. */
class DialogElement extends ModalElement {
  static props = { open: "boolean", title: "string" };

  render() {
    if (!hasRequired(this, "title")) return [];
    const id = uid("pz-dialog");
    const titleId = `${id}-title`;
    const dialog = el(
      "dialog",
      { id, class: "pz-dialog", "aria-labelledby": titleId },
      el("h2", { id: titleId, class: "pz-dialog__title" }, this.getProp("title")),
      this.hasSlotted() ? el("div", { class: "pz-dialog__body" }, this.slotted()) : null,
      this.hasSlotted("actions") ? el("div", { class: "pz-dialog__actions" }, this.slotted("actions")) : null,
    );
    return [triggersFor(this, id), dialog];
  }
}

function paletteOption(command, index, listId) {
  const attributes = {
    id: `${listId}-${index}`,
    role: "option",
    "aria-selected": String(index === 0),
    class: "pz-palette__option",
    "data-pz-id": command.id,
  };
  const hint = command.hint ? el("span", { class: "pz-palette__hint" }, command.hint) : null;
  return el("li", attributes, command.label, hint);
}

/** <pz-command-palette>: type to filter a list of commands; fires "pz:run" with `{ id }`. */
class CommandPaletteElement extends ModalElement {
  static props = { open: "boolean", label: "string", commands: "json", placeholder: "string" };

  render() {
    if (!hasRequired(this, "label")) return [];
    const label = this.getProp("label");
    const id = uid("pz-palette");
    const listId = `${id}-list`;
    const commands = this.getProp("commands") ?? [];
    const input = el("input", {
      class: "pz-palette__input",
      role: "combobox",
      "aria-label": label,
      "aria-expanded": "true",
      "aria-controls": listId,
      "aria-activedescendant": `${listId}-0`,
      "aria-autocomplete": "list",
      autocomplete: "off",
      placeholder: this.getProp("placeholder") ?? "Type a command",
      value: "",
    });
    const list = el(
      "ul",
      { id: listId, role: "listbox", "aria-label": label, class: "pz-palette__list" },
      commands.map((command, index) => paletteOption(command, index, listId)),
    );
    const dialog = el("dialog", { id, class: "pz-dialog pz-palette", "aria-label": label }, input, list);
    return [triggersFor(this, id), dialog];
  }
}

/** <pz-dock>: an icon bar built from <pz-dock-item> children; fires "pz:select" with `{ id }`. */
class DockElement extends PrismElement {
  static props = { label: "string", activeId: "string" };
  static init = init;

  render() {
    if (!hasRequired(this, "label")) return [];
    const items = this.items("pz-dock-item").filter((item) => this.#isNamed(item));
    return el("nav", { "aria-label": this.getProp("label"), class: "pz-dock" }, items.map((item) => this.#button(item)));
  }

  rendered() {
    const root = this.querySelector(".pz-dock");
    root?.addEventListener("pz:select", (event) => {
      if (event.detail.id !== undefined) reflect(this, "activeId", event.detail.id);
    });
  }

  /** An id that is already current came from a click; anything else re-renders. */
  update(name) {
    const current = this.querySelector('.pz-dock__item[aria-current="true"]');
    return name === "activeId" && current?.dataset.pzId === this.getProp("activeId");
  }

  #isNamed(item) {
    if (item.getAttribute("label")) return true;
    console.error('Prism: <pz-dock-item> needs the "label" attribute.', item);
    return false;
  }

  #button(item) {
    const label = item.getAttribute("label");
    const id = item.getAttribute("id");
    const attributes = {
      type: "button",
      class: "pz-dock__item",
      "aria-label": label,
      "aria-current": id !== null && id === this.getProp("activeId") ? "true" : null,
      "data-pz-id": id,
    };
    return el("button", attributes, el("span", { class: "pz-dock__tip", "aria-hidden": "true" }, label), contentOf(item));
  }
}

function orbitNode(step, index, state) {
  const attributes = {
    type: "button",
    class: "pz-orbit__node",
    "aria-pressed": String(index === state.selectedIndex),
    "aria-label": `Step ${index + 1}: ${step.label}`,
    "data-done": index < state.selectedIndex ? "" : null,
    style: `--pz-a: ${(index / state.count) * FULL_TURN_DEGREES}deg`,
    "data-pz-id": step.id,
    "data-pz-label": step.label,
    "data-pz-detail": step.detail,
  };
  return el("button", attributes, String(index + 1));
}

/** <pz-orbit-timeline>: ordered steps on a ring; fires "pz:valuechange" with `{ value }` (the step id). */
class OrbitTimelineElement extends PrismElement {
  static props = { label: "string", steps: "json", value: "string", defaultValue: "string", size: "number" };
  static init = init;

  render() {
    if (!hasRequired(this, "label", "steps")) return [];
    const steps = this.getProp("steps");
    const selectedId = this.getProp("value") ?? this.getProp("defaultValue") ?? steps[0]?.id;
    const state = { count: steps.length, selectedIndex: Math.max(0, steps.findIndex((step) => step.id === selectedId)) };
    const selected = steps[state.selectedIndex];
    const size = this.getProp("size") ?? DEFAULT_ORBIT_SIZE;
    const centre = el(
      "div",
      { class: "pz-orbit__centre", "aria-live": "polite" },
      el("p", { class: "pz-orbit__title" }, selected?.label),
      selected?.detail ? el("p", { class: "pz-orbit__detail" }, selected.detail) : null,
    );
    return el(
      "div",
      {
        role: "group",
        "aria-label": this.getProp("label"),
        class: "pz-orbit",
        style: `--pz-size: ${size}px; --pz-n: ${state.count}; --pz-i: ${state.selectedIndex}`,
      },
      el("div", { class: "pz-orbit__ring", "aria-hidden": "true" }),
      steps.map((step, index) => orbitNode(step, index, state)),
      selected ? centre : null,
    );
  }

  rendered() {
    const root = this.querySelector(".pz-orbit");
    root?.addEventListener("pz:valuechange", (event) => reflect(this, "value", event.detail.value));
  }

  /** A step that is already pressed came from a click; anything else re-renders. */
  update(name) {
    const pressed = this.querySelector('.pz-orbit__node[aria-pressed="true"]');
    return name === "value" && pressed?.dataset.pzId === this.getProp("value");
  }
}

function sparkGradient(id) {
  const stop = (offset, opacity) => svg("stop", { offset, style: `stop-color: var(--pz-primary); stop-opacity: ${opacity}` });
  return svg("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, stop(0, SPARK_FILL_TOP_OPACITY), stop(1, 0));
}

function isDrawable(values) {
  return Array.isArray(values) && values.length > 0 && values.every(Number.isFinite);
}

/** <pz-sparkline>: a small trend line for a list of numbers, with the latest reading called out. */
class SparklineElement extends PrismElement {
  static props = { label: "string", values: "json", format: "string" };
  static init = init;

  render() {
    if (!hasRequired(this, "label", "values")) return [];
    const values = this.getProp("values");
    if (!isDrawable(values)) {
      console.error('Prism: "values" on <pz-sparkline> must be a list of one or more finite numbers.', this);
      return [];
    }
    const gradientId = uid("pz-spark");
    const drawing = svg(
      "svg",
      { viewBox: SPARK_VIEW_BOX, preserveAspectRatio: "none", "aria-hidden": "true" },
      svg("defs", null, sparkGradient(gradientId)),
      svg("path", { d: "", fill: `url(#${gradientId})` }),
      svg("path", { d: "", class: "pz-spark-chart__line" }),
    );
    return el(
      "figure",
      {
        class: "pz-spark-chart",
        style: "margin: 0",
        "data-pz-values": values.join(VALUE_SEPARATOR),
        "data-pz-format": this.getProp("format"),
      },
      this.#head(),
      el("div", { class: "pz-spark-chart__plot", role: "img", "aria-label": this.getProp("label") }, drawing, el("span", { class: "pz-spark-chart__dot" })),
    );
  }

  /** New numbers on a chart that is already drawn go through the html setter. */
  update(name) {
    const chart = this.querySelector(".pz-spark-chart");
    const values = this.getProp("values");
    if (name !== "values" || !chart || !isDrawable(values)) return false;
    chart.dataset.pzValues = values.join(VALUE_SEPARATOR);
    setSparklineValues(chart, values, (value) => formatValue(value, this.getProp("format")));
    return true;
  }

  #head() {
    return el(
      "figcaption",
      { class: "pz-spark-chart__head" },
      el("span", { class: "pz-label" }, this.getProp("label")),
      el("span", { class: "pz-spark-chart__latest" }),
    );
  }
}

define("pz-dialog", DialogElement);
define("pz-command-palette", CommandPaletteElement);
define("pz-dock", DockElement);
define("pz-orbit-timeline", OrbitTimelineElement);
define("pz-sparkline", SparklineElement);
