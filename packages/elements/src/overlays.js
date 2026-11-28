// Overlays group as custom elements. Entry for the group; the remaining elements are in overlays-2.js.
// Toasts stay a function call: import { toast } from this file and call it from an event handler.
import { closeDrawer, configureToasts, init, openDrawer } from "../../html/src/overlays.js";
import { createCloseButton, createIcon } from "../../html/src/overlays-3.js";
import { PrismElement, define, el, uid } from "./base.js";
import { DEFAULT_BUTTON_SIZE, DEFAULT_BUTTON_VARIANT, missing } from "./overlays-2.js";

export { closeDrawer, configureToasts, openDrawer, setProgress, toast } from "../../html/src/overlays.js";

const TOAST_SETTINGS = ["label", "dismissLabel", "duration"];
const DEFAULT_REGION_LABEL = "Notifications";

const ALERT_GLYPHS = { neutral: "info", primary: "check", danger: "warning" };
const DEFAULT_ALERT_TONE = "neutral";

const DEFAULT_BANNER_LABEL = "Announcement";
const DEFAULT_DISMISS_LABEL = "Dismiss announcement";

const DEFAULT_CLOSE_LABEL = "Close";

const isSet = (value) => value !== undefined && value !== null && !Number.isNaN(value);

/**
 * Chooses where the toast stack lives and sets its defaults (what ToastProvider does in React).
 * Optional and once per page: without it, toast() creates the region inside the first .pz element.
 */
class PzToastRegion extends PrismElement {
  static props = { label: "string", dismissLabel: "string", duration: "number" };

  render() {
    this.#configure();
    return el(
      "section",
      { popover: "manual", class: "pz-toasts", "aria-label": this.label ?? DEFAULT_REGION_LABEL },
      el("ol", { class: "pz-toasts__list", "aria-live": "polite", "aria-relevant": "additions text" }),
    );
  }

  /** Never re-renders: that would throw away the toasts on screen. */
  update(name) {
    this.#configure();
    if (name === "label") this.firstElementChild?.setAttribute("aria-label", this.label ?? DEFAULT_REGION_LABEL);
    return true;
  }

  /** Only props that are set are passed on, so the module keeps its own defaults for the rest. */
  #configure() {
    const entries = TOAST_SETTINGS.map((name) => [name, this[name]]).filter(([, value]) => isSet(value));
    configureToasts(Object.fromEntries(entries));
  }
}

/** Inline message that stays in the page flow next to the thing it is about. */
class PzAlert extends PrismElement {
  static props = { tone: "string", title: "string" };

  render() {
    if (!this.title) return missing(this, "title");
    const tone = Object.hasOwn(ALERT_GLYPHS, this.tone ?? "") ? this.tone : DEFAULT_ALERT_TONE;
    const icon = this.hasSlotted("icon") ? this.slotted("icon") : createIcon(ALERT_GLYPHS[tone]);
    return el(
      "div",
      { class: "pz-alert", "data-tone": tone, role: tone === "danger" ? "alert" : "status" },
      el("span", { class: "pz-alert__icon", "aria-hidden": "true" }, icon),
      el(
        "div",
        { class: "pz-alert__text" },
        el("p", { class: "pz-alert__title", dir: "auto" }, this.title),
        this.hasSlotted() && el("div", { class: "pz-alert__body" }, this.slotted()),
        this.hasSlotted("actions") && el("div", { class: "pz-alert__actions" }, this.slotted("actions")),
      ),
    );
  }
}

/** Full-width strip for one announcement that concerns the whole page. */
class PzBanner extends PrismElement {
  // isDismissible defaults to true, which a boolean attribute cannot say: is-dismissible="false" turns it off.
  static props = { label: "string", isDismissible: "string", dismissLabel: "string" };
  static init = init;

  #isDismissed = false;

  constructor() {
    super();
    // Fired before the behaviour removes the banner; remembered so a later prop change does not bring it back.
    this.addEventListener("pz:dismiss", (event) => {
      if (event.target.parentNode === this) this.#isDismissed = true;
    });
  }

  render() {
    if (this.#isDismissed) return [];
    if (!this.hasSlotted()) {
      console.error("Prism: <pz-banner> needs the announcement as its content.", this);
      return [];
    }
    const isDismissible = this.isDismissible !== false && this.isDismissible !== "false";
    const close = isDismissible ? createCloseButton(this.dismissLabel ?? DEFAULT_DISMISS_LABEL) : null;
    close?.classList.add("pz-banner__close");
    return el(
      "section",
      { class: "pz-banner", "aria-label": this.label ?? DEFAULT_BANNER_LABEL },
      el("div", { class: "pz-banner__message", dir: "auto" }, this.slotted()),
      this.hasSlotted("action") && el("div", { class: "pz-banner__action" }, this.slotted("action")),
      close,
    );
  }
}

/** Side sheet on the native <dialog> for a task that should keep the page in view behind it. */
class PzDrawer extends PrismElement {
  static props = { open: "boolean", title: "string", closeLabel: "string" };
  static init = init;

  #dialog = null;
  #dialogId = null;

  constructor() {
    super();
    this.addEventListener("pz:close", (event) => {
      if (event.target === this.#dialog) this.#clearOpen();
    });
  }

  render() {
    this.#dialog = null;
    if (!this.title) return missing(this, "title");
    this.#adoptId();
    const titleId = uid("pz-drawer-title");
    this.#dialog = el(
      "dialog",
      { id: this.#dialogId, class: "pz-drawer", "aria-labelledby": titleId },
      el(
        "div",
        { class: "pz-drawer__panel" },
        el(
          "header",
          { class: "pz-drawer__head" },
          el("h2", { id: titleId, class: "pz-drawer__title", dir: "auto" }, this.title),
          createCloseButton(this.closeLabel ?? DEFAULT_CLOSE_LABEL),
        ),
        el("div", { class: "pz-drawer__body" }, this.slotted()),
        this.hasSlotted("footer") && el("footer", { class: "pz-drawer__foot" }, this.slotted("footer")),
      ),
    );
    return this.#dialog;
  }

  rendered() {
    if (this.#dialog && this.open) openDrawer(this.#dialog);
  }

  /** Moving an open drawer in the page drops it out of the top layer; put it back. */
  reconnected() {
    const dialog = this.#dialog;
    if (!dialog?.open || dialog.matches(":modal")) return;
    dialog.removeAttribute("open");
    openDrawer(dialog);
  }

  /** Applied in place: a re-render would close a drawer that is open. */
  update(name) {
    const dialog = this.#dialog;
    if (!dialog || !this.title) return false;
    if (name === "open" && this.open) openDrawer(dialog);
    if (name === "open" && !this.open) closeDrawer(dialog);
    if (name === "title") dialog.querySelector(".pz-drawer__title").textContent = this.title;
    if (name === "closeLabel") {
      const label = this.closeLabel ?? DEFAULT_CLOSE_LABEL;
      dialog.querySelector(".pz-drawer__head > .pz-close").setAttribute("aria-label", label);
    }
    return true;
  }

  /**
   * Triggers find the dialog with getElementById and two elements cannot share an id,
   * so an id written on the host moves to the dialog.
   */
  #adoptId() {
    const authoredId = this.getAttribute("id");
    if (authoredId) {
      this.#dialogId = authoredId;
      this.removeAttribute("id");
    }
    this.#dialogId ??= uid("pz-drawer");
  }

  /** Keeps `open` true to the dialog after Escape, the close button or a backdrop click. */
  #clearOpen() {
    this.removeAttribute("open");
    if (this.open) this.open = false;
  }
}

/** Button that opens a small non-modal panel. Escape or a click elsewhere closes it and focus returns. */
class PzPopover extends PrismElement {
  static props = { label: "string", align: "string", variant: "string", size: "string" };
  static init = init;

  render() {
    const label = this.hasSlotted("label") ? this.slotted("label") : this.label;
    if (!label) return missing(this, "label");
    const panelId = uid("pz-popover");
    const button = { type: "button", class: "pz-btn", "data-variant": this.variant ?? DEFAULT_BUTTON_VARIANT };
    return el(
      "span",
      { class: "pz-popover", "data-pz-align": this.align === "end" && "end" },
      el("button", { ...button, "data-size": this.size ?? DEFAULT_BUTTON_SIZE, popovertarget: panelId }, label),
      el("div", { id: panelId, popover: "auto", class: "pz-popover__panel" }, this.slotted()),
    );
  }

  /** The behaviour reads the alignment on each click, so it changes without closing an open panel. */
  update(name) {
    const wrapper = this.querySelector(":scope > .pz-popover");
    if (name !== "align" || !wrapper) return false;
    if (this.align === "end") wrapper.setAttribute("data-pz-align", "end");
    else wrapper.removeAttribute("data-pz-align");
    return true;
  }
}

define("pz-toast-region", PzToastRegion);
define("pz-alert", PzAlert);
define("pz-banner", PzBanner);
define("pz-drawer", PzDrawer);
define("pz-popover", PzPopover);
