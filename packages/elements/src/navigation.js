// <pz-site-nav>, <pz-tabs>, <pz-accordion>, <pz-breadcrumbs>. The rest of the group is in navigation-2.js.
import { init, setTab } from "../../html/src/navigation.js";

import { PrismElement, contentOf, define, el, uid } from "./base.js";
import "./navigation-2.js";
import { ValueElement, hasRequired } from "./navigation-shared.js";

const DEFAULT_NAV_LABEL = "Main";
const DEFAULT_MENU_LABEL = "Menu";
const DEFAULT_CRUMBS_LABEL = "Breadcrumb";
const TAB_TAG = "pz-tab";
const ACCORDION_ITEM_TAG = "pz-accordion-item";

function siteNavLink(link) {
  const attributes = { class: "pz-sitenav__link", href: link.href, "aria-current": link.isCurrent ? "page" : null };
  return el("li", null, el("a", attributes, link.label));
}

/** Website header: brand, links and actions in a row, folding into a menu button when narrow. */
class PrismSiteNav extends PrismElement {
  static props = { brand: "string", links: "json", label: "string", menuLabel: "string" };
  static init = init;

  render() {
    const toggleId = uid("pz-sitenav-toggle");
    const panelId = uid("pz-sitenav-panel");
    const brand = this.hasSlotted("brand") ? this.slotted("brand") : this.brand;
    return el(
      "header",
      { class: "pz-sitenav" },
      el(
        "div",
        { class: "pz-sitenav__bar" },
        el("div", { class: "pz-sitenav__brand" }, brand),
        this.#toggle(toggleId, panelId),
        this.#panel(panelId),
      ),
    );
  }

  #toggle(toggleId, panelId) {
    const attributes = {
      type: "button",
      class: "pz-btn pz-sitenav__toggle",
      "data-variant": "quiet",
      "data-size": "md",
      id: toggleId,
      "aria-expanded": "false",
      "aria-controls": panelId,
    };
    const bars = el("span", { class: "pz-sitenav__bars", "aria-hidden": "true" });
    return el("button", attributes, bars, this.menuLabel ?? DEFAULT_MENU_LABEL);
  }

  #panel(panelId) {
    const links = (this.links ?? []).map(siteNavLink);
    return el(
      "div",
      { id: panelId, class: "pz-sitenav__panel" },
      el("nav", { "aria-label": this.label ?? DEFAULT_NAV_LABEL }, el("ul", { class: "pz-sitenav__links" }, links)),
      this.hasSlotted("actions") && el("div", { class: "pz-sitenav__actions" }, this.slotted("actions")),
    );
  }
}

function readTab(carrier, index, baseId) {
  const label = carrier.getAttribute("label") ?? "";
  return {
    value: carrier.getAttribute("value") ?? label,
    label,
    isDisabled: carrier.hasAttribute("is-disabled"),
    content: contentOf(carrier),
    tabId: `${baseId}-tab-${index}`,
    panelId: `${baseId}-panel-${index}`,
  };
}

function tabButton(tab, selectedValue) {
  const isSelected = tab.value === selectedValue;
  const attributes = {
    type: "button",
    role: "tab",
    id: tab.tabId,
    class: "pz-tabs__tab",
    "aria-selected": String(isSelected),
    "aria-controls": tab.panelId,
    tabindex: isSelected ? "0" : "-1",
    "data-pz-value": tab.value,
    disabled: tab.isDisabled,
  };
  return el("button", attributes, tab.label);
}

function tabPanel(tab, selectedValue) {
  const attributes = {
    role: "tabpanel",
    id: tab.panelId,
    class: "pz-tabs__panel",
    "aria-labelledby": tab.tabId,
    tabindex: "0",
    hidden: tab.value !== selectedValue,
  };
  return el("div", attributes, tab.content);
}

/** Switches between sibling panels of content, one <pz-tab> child per tab. */
class PrismTabs extends ValueElement {
  static props = { label: "string", value: "string", defaultValue: "string" };
  static init = init;

  render() {
    if (!hasRequired(this, "label")) return [];
    const baseId = uid("pz-tabs");
    const tabs = this.items(TAB_TAG).map((carrier, index) => readTab(carrier, index, baseId));
    const selectedValue = this.value ?? this.defaultValue ?? tabs.find((tab) => !tab.isDisabled)?.value;
    return el(
      "div",
      { class: "pz-tabs" },
      el(
        "div",
        { role: "tablist", "aria-label": this.label, class: "pz-tabs__list" },
        tabs.map((tab) => tabButton(tab, selectedValue)),
      ),
      tabs.map((tab) => tabPanel(tab, selectedValue)),
    );
  }

  applyValue(root) {
    setTab(root, this.value);
  }
}

function accordionItem(carrier, groupName) {
  const attributes = { class: "pz-accordion__item", name: groupName, open: carrier.hasAttribute("is-default-open") };
  return el(
    "details",
    attributes,
    el(
      "summary",
      { class: "pz-accordion__summary" },
      el("span", { dir: "auto" }, carrier.getAttribute("title") ?? ""),
      el("span", { class: "pz-accordion__chevron", "aria-hidden": "true" }),
    ),
    el("div", { class: "pz-accordion__body" }, contentOf(carrier)),
  );
}

/** Stacked sections that expand in place, one <pz-accordion-item> child per section. */
class PrismAccordion extends PrismElement {
  static props = { isSingleOpen: "boolean" };

  render() {
    const groupName = this.isSingleOpen ? uid("pz-accordion") : null;
    const items = this.items(ACCORDION_ITEM_TAG).map((carrier) => accordionItem(carrier, groupName));
    return el("div", { class: "pz-accordion" }, items);
  }
}

function crumb(item, isLast) {
  const isLink = !isLast && Boolean(item.href);
  const content = isLink
    ? el("a", { class: "pz-crumbs__link", href: item.href, dir: "auto" }, item.label)
    : el("span", { class: "pz-crumbs__text", "aria-current": isLast ? "page" : null, dir: "auto" }, item.label);
  return el("li", { class: "pz-crumbs__item" }, content);
}

/** Shows where the current page sits in the hierarchy, with links back up. */
class PrismBreadcrumbs extends PrismElement {
  static props = { items: "json", label: "string" };

  render() {
    const items = this.getProp("items") ?? [];
    const lastIndex = items.length - 1;
    return el(
      "nav",
      { "aria-label": this.label ?? DEFAULT_CRUMBS_LABEL, class: "pz-crumbs" },
      el("ol", { class: "pz-crumbs__list" }, items.map((item, index) => crumb(item, index === lastIndex))),
    );
  }
}

define("pz-site-nav", PrismSiteNav);
define("pz-tabs", PrismTabs);
define("pz-accordion", PrismAccordion);
define("pz-breadcrumbs", PrismBreadcrumbs);
