// <pz-sidebar>, <pz-combobox>, <pz-datepicker>, <pz-treeview>, <pz-kanban>.
import { init } from "../../html/src/extensions.js";

import { PrismElement, define, el, svg, uid } from "./base.js";

class PrismSidebar extends PrismElement {
  static props = {
    sections: "json",
    header: "string",
    footer: "string",
    label: "string",
    collapsed: "boolean",
    collapsible: "boolean",
  };
  static init = init;

  render() {
    const sections = Array.isArray(this.sections) ? this.sections : [];
    const collapsed = Boolean(this.collapsed);
    const collapsible = this.collapsible !== false;
    const toggleBtn = collapsible
      ? el(
          "button",
          {
            type: "button",
            class: "pz-sidebar__toggle",
            "aria-expanded": String(!collapsed),
            "aria-label": collapsed ? "Expand sidebar" : "Collapse sidebar",
          },
          svg(
            "svg",
            { viewBox: "0 0 20 20", width: "16", height: "16", "aria-hidden": "true" },
            svg("path", {
              d: collapsed ? "M8 5l5 5-5 5" : "M12 5l-5 5 5 5",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "1.8",
              "stroke-linecap": "round",
              "stroke-linejoin": "round",
            }),
          ),
        )
      : null;

    return el(
      "aside",
      { class: "pz-sidebar", "data-collapsed": collapsed ? "" : undefined },
      (this.header || collapsible) &&
        el("div", { class: "pz-sidebar__head" }, this.header && el("div", { class: "pz-sidebar__brand" }, this.header), toggleBtn),
      el(
        "nav",
        { class: "pz-sidebar__nav", "aria-label": this.label ?? "Workspace navigation" },
        sections.map((section) =>
          el(
            "div",
            { class: "pz-sidebar__section" },
            section.label && el("p", { class: "pz-sidebar__label" }, section.label),
            el(
              "ul",
              { class: "pz-sidebar__list" },
              (section.items ?? []).map((item) => {
                const body = [
                  el("span", { class: "pz-sidebar__dot", "aria-hidden": "true" }),
                  el("span", { class: "pz-sidebar__text" }, item.label),
                  item.badge !== undefined && el("span", { class: "pz-sidebar__badge" }, String(item.badge)),
                ];
                return el(
                  "li",
                  null,
                  item.href
                    ? el("a", { href: item.href, class: "pz-sidebar__item", "aria-current": item.isCurrent ? "page" : undefined }, body)
                    : el("button", { type: "button", class: "pz-sidebar__item", "aria-current": item.isCurrent ? "page" : undefined }, body),
                );
              }),
            ),
          ),
        ),
      ),
      this.footer && el("div", { class: "pz-sidebar__foot" }, this.footer),
    );
  }
}

class PrismCombobox extends PrismElement {
  static props = {
    label: "string",
    options: "json",
    value: "string",
    placeholder: "string",
    hint: "string",
    error: "string",
    emptyMessage: "string",
    disabled: "boolean",
  };
  static init = init;

  render() {
    const options = Array.isArray(this.options) ? this.options : [];
    const inputId = uid("pz-combo");
    const listId = `${inputId}-list`;
    const note = this.error ?? this.hint;
    const noteId = note ? `${inputId}-note` : undefined;
    const initial = options.find((opt) => opt.value === this.value);

    return el(
      "div",
      { class: "pz-combobox", "data-value": this.value || undefined },
      el("label", { class: "pz-label", for: inputId }, this.label ?? ""),
      el(
        "div",
        { class: "pz-combobox__control" },
        el("input", {
          id: inputId,
          type: "text",
          role: "combobox",
          autocomplete: "off",
          disabled: this.disabled || undefined,
          "aria-expanded": "false",
          "aria-controls": listId,
          "aria-autocomplete": "list",
          "aria-invalid": this.error ? "true" : undefined,
          "aria-describedby": noteId,
          placeholder: this.placeholder ?? "Search or choose…",
          value: initial?.label ?? "",
          class: "pz-combobox__input",
        }),
        el("button", { type: "button", class: "pz-combobox__clear", "aria-label": "Clear selection", tabindex: "-1", hidden: !initial || undefined }, "×"),
        el("span", { class: "pz-combobox__chevron", "aria-hidden": "true" }),
      ),
      el(
        "ul",
        { id: listId, role: "listbox", "aria-label": this.label ?? "", class: "pz-combobox__list", hidden: "" },
        options.map((opt, idx) =>
          el(
            "li",
            {
              id: `${listId}-opt-${idx}`,
              role: "option",
              "data-value": opt.value,
              "aria-selected": opt.value === this.value ? "true" : "false",
              "aria-disabled": opt.isDisabled ? "true" : undefined,
              class: "pz-combobox__option",
            },
            el(
              "span",
              { class: "pz-combobox__opt-main" },
              el("span", { class: "pz-combobox__opt-label" }, opt.label),
              opt.detail && el("span", { class: "pz-combobox__opt-detail" }, opt.detail),
            ),
          ),
        ),
        el("li", { class: "pz-combobox__empty", role: "presentation", hidden: "" }, this.emptyMessage ?? "No matching options"),
      ),
      note && el("p", { id: noteId, class: "pz-hint", "data-error": this.error ? "" : undefined }, note),
    );
  }
}

class PrismDatePicker extends PrismElement {
  static props = {
    label: "string",
    value: "string",
    min: "string",
    max: "string",
    placeholder: "string",
    hint: "string",
    error: "string",
    disabled: "boolean",
  };
  static init = init;

  render() {
    const triggerId = uid("pz-date");
    const labelId = `${triggerId}-label`;
    const valueId = `${triggerId}-value`;
    const dialogId = `${triggerId}-cal`;
    const note = this.error ?? this.hint;
    const noteId = note ? `${triggerId}-note` : undefined;
    const placeholder = this.placeholder ?? "Choose a date";

    return el(
      "div",
      {
        class: "pz-datepicker",
        "data-value": this.value || undefined,
        "data-min": this.min,
        "data-max": this.max,
        "data-placeholder": placeholder,
      },
      el("label", { id: labelId, class: "pz-label", for: triggerId }, this.label ?? ""),
      el(
        "button",
        {
          id: triggerId,
          type: "button",
          disabled: this.disabled || undefined,
          "aria-expanded": "false",
          "aria-haspopup": "dialog",
          "aria-controls": dialogId,
          "aria-labelledby": `${labelId} ${valueId}`,
          "aria-describedby": noteId,
          class: "pz-datepicker__trigger",
          "data-invalid": this.error ? "" : undefined,
          "data-empty": !this.value ? "" : undefined,
        },
        el("span", { id: valueId, class: "pz-datepicker__value" }, this.value || placeholder),
        svg(
          "svg",
          { viewBox: "0 0 20 20", width: "16", height: "16", "aria-hidden": "true", class: "pz-datepicker__icon" },
          svg("rect", { x: "3", y: "4.5", width: "14", height: "12.5", rx: "2.5", fill: "none", stroke: "currentColor", "stroke-width": "1.6" }),
          svg("path", { d: "M3 8.5h14M7 2.5v3M13 2.5v3", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round" }),
        ),
      ),
      el(
        "div",
        { id: dialogId, role: "dialog", "aria-label": `Choose ${this.label ?? "date"}`, class: "pz-datepicker__panel", hidden: "" },
        el(
          "div",
          { class: "pz-datepicker__head" },
          el("button", { type: "button", class: "pz-datepicker__nav", "data-dir": "prev", "aria-label": "Previous month" }, "‹"),
          el("span", { class: "pz-datepicker__month", "aria-live": "polite" }),
          el("button", { type: "button", class: "pz-datepicker__nav", "data-dir": "next", "aria-label": "Next month" }, "›"),
        ),
        el("div", { class: "pz-datepicker__weekdays", "aria-hidden": "true" }),
        el("div", { class: "pz-datepicker__grid", role: "grid" }),
        el(
          "div",
          { class: "pz-datepicker__foot" },
          el("button", { type: "button", class: "pz-datepicker__today" }, "Today"),
          el("button", { type: "button", class: "pz-datepicker__clear", hidden: !this.value || undefined }, "Clear"),
        ),
      ),
      note && el("p", { id: noteId, class: "pz-hint", "data-error": this.error ? "" : undefined }, note),
    );
  }
}

function flattenNodes(nodes, expandedSet, depth = 1) {
  const out = [];
  for (const node of nodes) {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isExpanded = hasChildren && expandedSet.has(node.id);
    out.push({ node, depth, hasChildren, isExpanded });
    if (hasChildren) out.push(...flattenNodes(node.children, expandedSet, depth + 1));
  }
  return out;
}

class PrismTreeView extends PrismElement {
  static props = {
    nodes: "json",
    selectedId: "string",
    expandedIds: "json",
    label: "string",
  };
  static init = init;

  render() {
    const nodes = Array.isArray(this.nodes) ? this.nodes : [];
    const expandedSet = new Set(Array.isArray(this.expandedIds) ? this.expandedIds : []);
    const selectedId = this.selectedId ?? nodes[0]?.id ?? "";
    const flat = flattenNodes(nodes, expandedSet);

    return el(
      "div",
      { class: "pz-tree", role: "tree", "aria-label": this.label ?? "Tree" },
      flat.map((entry) => {
        const isSelected = entry.node.id === selectedId;
        return el(
          "button",
          {
            type: "button",
            role: "treeitem",
            "data-id": entry.node.id,
            "aria-level": String(entry.depth),
            "aria-selected": String(isSelected),
            "aria-expanded": entry.hasChildren ? String(entry.isExpanded) : undefined,
            tabindex: isSelected ? "0" : "-1",
            class: "pz-tree__item",
            style: `padding-inline-start: ${(entry.depth - 1) * 20 + 10}px`,
          },
          el(
            "span",
            { class: "pz-tree__caret", "data-open": entry.isExpanded ? "" : undefined, "aria-hidden": "true" },
            entry.hasChildren &&
              svg(
                "svg",
                { viewBox: "0 0 12 12", width: "12", height: "12" },
                svg("path", { d: "M4 2.5L8 6l-4 3.5", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" }),
              ),
          ),
          el("span", { class: "pz-tree__label" }, entry.node.label),
          entry.node.meta && el("span", { class: "pz-tree__meta" }, entry.node.meta),
        );
      }),
    );
  }
}

class PrismKanban extends PrismElement {
  static props = {
    columns: "json",
    label: "string",
  };
  static init = init;

  render() {
    const columns = Array.isArray(this.columns) ? this.columns : [];
    return el(
      "section",
      { class: "pz-kanban", "aria-label": this.label ?? "Task board" },
      el("p", { class: "pz-sr", "aria-live": "polite" }),
      el(
        "div",
        { class: "pz-kanban__cols" },
        columns.map((col, colIndex) => {
          const cards = Array.isArray(col.cards) ? col.cards : [];
          return el(
            "div",
            { class: "pz-kanban__col", "data-id": col.id },
            el(
              "header",
              { class: "pz-kanban__head" },
              el("h4", { class: "pz-kanban__title" }, col.title),
              el("span", { class: "pz-kanban__count" }, String(cards.length)),
            ),
            el(
              "ul",
              { class: "pz-kanban__list" },
              cards.map((card) =>
                el(
                  "li",
                  { class: "pz-kanban__card", "data-id": card.id },
                  el(
                    "div",
                    { class: "pz-kanban__card-top" },
                    card.tag && el("span", { class: "pz-kanban__tag", "data-tone": card.tone ?? "neutral" }, card.tag),
                    card.assignee && el("span", { class: "pz-kanban__assignee" }, card.assignee),
                  ),
                  el("p", { class: "pz-kanban__card-title" }, card.title),
                  el(
                    "div",
                    { class: "pz-kanban__actions" },
                    el("button", { type: "button", class: "pz-kanban__move", "data-move": "left", disabled: colIndex === 0 || undefined, "aria-label": `Move ${card.title} left` }, "←"),
                    el("button", { type: "button", class: "pz-kanban__move", "data-move": "right", disabled: colIndex === columns.length - 1 || undefined, "aria-label": `Move ${card.title} right` }, "→"),
                  ),
                ),
              ),
              el("li", { class: "pz-kanban__empty", hidden: cards.length > 0 || undefined }, "No cards"),
            ),
          );
        }),
      ),
    );
  }
}

define("pz-sidebar", PrismSidebar);
define("pz-combobox", PrismCombobox);
define("pz-datepicker", PrismDatePicker);
define("pz-treeview", PrismTreeView);
define("pz-kanban", PrismKanban);
