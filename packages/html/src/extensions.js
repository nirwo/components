// Behaviours for Sidebar, Combobox, DatePicker, TreeView, and KanbanBoard.
import { each, emit } from "./ready.js";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function wireSidebar(root) {
  const toggle = root.querySelector(".pz-sidebar__toggle");
  if (!(toggle instanceof HTMLButtonElement)) return;
  toggle.addEventListener("click", () => {
    const collapsed = root.toggleAttribute("data-collapsed");
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
    const path = toggle.querySelector("path");
    if (path) path.setAttribute("d", collapsed ? "M8 5l5 5-5 5" : "M12 5l-5 5 5 5");
    emit(root, "collapse", { collapsed });
  });
}

function wireCombobox(root) {
  const input = root.querySelector(".pz-combobox__input");
  const list = root.querySelector(".pz-combobox__list");
  const clearBtn = root.querySelector(".pz-combobox__clear");
  const chevron = root.querySelector(".pz-combobox__chevron");
  if (!(input instanceof HTMLInputElement) || !(list instanceof HTMLElement)) return;

  const allOptions = () => [...list.querySelectorAll('[role="option"]')].filter((el) => el instanceof HTMLElement);
  const visibleOptions = () => allOptions().filter((opt) => !opt.hidden);
  let activeIndex = 0;

  const setOpen = (open) => {
    list.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    if (chevron) chevron.toggleAttribute("data-open", open);
    if (!open) input.removeAttribute("aria-activedescendant");
  };

  const highlight = (index) => {
    const opts = visibleOptions();
    for (const opt of allOptions()) opt.removeAttribute("data-active");
    if (opts.length === 0) {
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");
      return;
    }
    activeIndex = Math.max(0, Math.min(index, opts.length - 1));
    const current = opts[activeIndex];
    current.setAttribute("data-active", "");
    if (current.id) input.setAttribute("aria-activedescendant", current.id);
  };

  const filter = (query) => {
    const q = query.trim().toLowerCase();
    let shown = 0;
    for (const opt of allOptions()) {
      const text = (opt.textContent ?? "").toLowerCase();
      const match = !q || text.includes(q);
      opt.hidden = !match;
      if (match) shown += 1;
    }
    const empty = list.querySelector(".pz-combobox__empty");
    if (empty instanceof HTMLElement) empty.hidden = shown > 0;
    highlight(0);
  };

  const commit = (option) => {
    if (option.getAttribute("aria-disabled") === "true") return;
    for (const opt of allOptions()) opt.setAttribute("aria-selected", opt === option ? "true" : "false");
    const label = option.querySelector(".pz-combobox__opt-label")?.textContent?.trim() ?? option.textContent?.trim() ?? "";
    const value = option.getAttribute("data-value") ?? label;
    input.value = label;
    root.setAttribute("data-value", value);
    if (clearBtn instanceof HTMLElement) clearBtn.hidden = false;
    setOpen(false);
    emit(root, "change", { value, label });
  };

  setOpen(false);
  if (clearBtn instanceof HTMLElement) clearBtn.hidden = !input.value;

  input.addEventListener("focus", () => {
    filter("");
    setOpen(true);
  });
  input.addEventListener("input", () => {
    if (clearBtn instanceof HTMLElement) clearBtn.hidden = !input.value;
    filter(input.value);
    setOpen(true);
  });
  input.addEventListener("keydown", (event) => {
    const opts = visibleOptions();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (list.hidden) setOpen(true);
      highlight((activeIndex + 1) % Math.max(1, opts.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (list.hidden) setOpen(true);
      highlight((activeIndex - 1 + opts.length) % Math.max(1, opts.length));
    } else if (event.key === "Home" && !list.hidden) {
      event.preventDefault();
      highlight(0);
    } else if (event.key === "End" && !list.hidden) {
      event.preventDefault();
      highlight(opts.length - 1);
    } else if (event.key === "Enter" && !list.hidden && activeIndex >= 0 && opts[activeIndex]) {
      event.preventDefault();
      commit(opts[activeIndex]);
    } else if (event.key === "Escape" && !list.hidden) {
      event.preventDefault();
      setOpen(false);
    }
  });

  list.addEventListener("mousedown", (event) => {
    const opt = event.target instanceof Element ? event.target.closest('[role="option"]') : null;
    if (opt instanceof HTMLElement) {
      event.preventDefault();
      commit(opt);
    }
  });

  if (clearBtn instanceof HTMLButtonElement) {
    clearBtn.addEventListener("mousedown", (event) => event.preventDefault());
    clearBtn.addEventListener("click", () => {
      input.value = "";
      root.removeAttribute("data-value");
      for (const opt of allOptions()) opt.setAttribute("aria-selected", "false");
      clearBtn.hidden = true;
      filter("");
      input.focus();
      emit(root, "change", { value: "", label: "" });
    });
  }

  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) setOpen(false);
  });
}

function parseIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function toIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatReadable(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function wireDatePicker(root) {
  const trigger = root.querySelector(".pz-datepicker__trigger");
  const panel = root.querySelector(".pz-datepicker__panel");
  const valueEl = root.querySelector(".pz-datepicker__value");
  const monthEl = root.querySelector(".pz-datepicker__month");
  const grid = root.querySelector(".pz-datepicker__grid");
  const prevBtn = root.querySelector('[data-dir="prev"]');
  const nextBtn = root.querySelector('[data-dir="next"]');
  const todayBtn = root.querySelector(".pz-datepicker__today");
  const clearBtn = root.querySelector(".pz-datepicker__clear");
  if (!(trigger instanceof HTMLButtonElement) || !(panel instanceof HTMLElement) || !(grid instanceof HTMLElement)) return;

  const placeholder = root.getAttribute("data-placeholder") ?? "Choose a date";
  const min = root.getAttribute("data-min") ?? "";
  const max = root.getAttribute("data-max") ?? "";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayIso = toIso(today);

  let selectedIso = root.getAttribute("data-value") ?? "";
  const anchor = parseIso(selectedIso) ?? today;
  let viewYear = anchor.getFullYear();
  let viewMonth = anchor.getMonth();

  const outOfBounds = (iso) => Boolean((min && iso < min) || (max && iso > max));

  const setOpen = (open) => {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  };

  const render = () => {
    const label = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    if (monthEl) monthEl.textContent = label;
    grid.setAttribute("aria-label", label);
    grid.innerHTML = "";

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevTotal = new Date(viewYear, viewMonth, 0).getDate();
    const cells = [];

    for (let i = firstDay - 1; i >= 0; i -= 1) {
      cells.push({ date: new Date(viewYear, viewMonth - 1, prevTotal - i), inMonth: false });
    }
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push({ date: new Date(viewYear, viewMonth, day), inMonth: true });
    }
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= trailing; day += 1) {
      cells.push({ date: new Date(viewYear, viewMonth + 1, day), inMonth: false });
    }

    for (const cell of cells) {
      const iso = toIso(cell.date);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pz-datepicker__day";
      btn.textContent = String(cell.date.getDate());
      btn.disabled = outOfBounds(iso);
      btn.setAttribute("aria-pressed", String(iso === selectedIso));
      btn.setAttribute("aria-label", formatReadable(cell.date));
      if (!cell.inMonth) btn.setAttribute("data-outside", "");
      if (iso === todayIso) {
        btn.setAttribute("data-today", "");
        btn.setAttribute("aria-current", "date");
      }
      btn.addEventListener("click", () => select(iso));
      grid.append(btn);
    }
    if (clearBtn instanceof HTMLElement) clearBtn.hidden = !selectedIso;
  };

  const select = (iso) => {
    if (iso && outOfBounds(iso)) return;
    selectedIso = iso;
    root.setAttribute("data-value", iso);
    const parsed = parseIso(iso);
    if (valueEl) valueEl.textContent = parsed ? formatReadable(parsed) : placeholder;
    trigger.toggleAttribute("data-empty", !parsed);
    render();
    setOpen(false);
    trigger.focus();
    emit(root, "change", { value: iso });
  };

  const stepMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    viewYear = next.getFullYear();
    viewMonth = next.getMonth();
    render();
  };

  const weekdaysEl = root.querySelector(".pz-datepicker__weekdays");
  if (weekdaysEl && weekdaysEl.children.length === 0) {
    for (const day of WEEKDAYS) {
      const span = document.createElement("span");
      span.textContent = day;
      weekdaysEl.append(span);
    }
  }

  setOpen(false);
  render();

  trigger.addEventListener("click", () => {
    if (panel.hidden) {
      const parsed = parseIso(selectedIso);
      if (parsed) {
        viewYear = parsed.getFullYear();
        viewMonth = parsed.getMonth();
        render();
      }
    }
    setOpen(panel.hidden);
  });

  prevBtn?.addEventListener("click", () => stepMonth(-1));
  nextBtn?.addEventListener("click", () => stepMonth(1));
  todayBtn?.addEventListener("click", () => select(todayIso));
  clearBtn?.addEventListener("click", () => select(""));

  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.focus();
    } else if (event.key === "PageUp") {
      event.preventDefault();
      stepMonth(-1);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      stepMonth(1);
    }
  });

  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) setOpen(false);
  });
}

function wireTreeView(root) {
  const allItems = () => [...root.querySelectorAll('[role="treeitem"]')].filter((el) => el instanceof HTMLElement);

  const syncVisibility = () => {
    const items = allItems();
    const collapsedAtDepth = [];
    for (const item of items) {
      const level = Number(item.getAttribute("aria-level") ?? "1");
      while (collapsedAtDepth.length > 0 && collapsedAtDepth[collapsedAtDepth.length - 1] >= level) {
        collapsedAtDepth.pop();
      }
      const hidden = collapsedAtDepth.length > 0;
      item.hidden = hidden;
      const expanded = item.getAttribute("aria-expanded");
      if (!hidden && expanded === "false") {
        collapsedAtDepth.push(level);
      }
      const caret = item.querySelector(".pz-tree__caret");
      if (caret) caret.toggleAttribute("data-open", expanded === "true");
    }
  };

  const visibleItems = () => allItems().filter((item) => !item.hidden);

  const select = (target) => {
    for (const item of allItems()) {
      const isMatch = item === target;
      item.setAttribute("aria-selected", String(isMatch));
      item.tabIndex = isMatch ? 0 : -1;
    }
    emit(root, "select", { id: target.getAttribute("data-id") ?? target.textContent?.trim() ?? "" });
  };

  const toggle = (item) => {
    const expanded = item.getAttribute("aria-expanded");
    if (expanded === null) return;
    item.setAttribute("aria-expanded", expanded === "true" ? "false" : "true");
    syncVisibility();
  };

  syncVisibility();

  root.addEventListener("click", (event) => {
    const item = event.target instanceof Element ? event.target.closest('[role="treeitem"]') : null;
    if (!(item instanceof HTMLElement)) return;
    select(item);
    toggle(item);
  });

  root.addEventListener("keydown", (event) => {
    const item = event.target instanceof Element ? event.target.closest('[role="treeitem"]') : null;
    if (!(item instanceof HTMLElement)) return;
    const list = visibleItems();
    const index = list.indexOf(item);
    if (event.key === "ArrowDown" && list[index + 1]) {
      event.preventDefault();
      list[index + 1].focus();
    } else if (event.key === "ArrowUp" && list[index - 1]) {
      event.preventDefault();
      list[index - 1].focus();
    } else if (event.key === "Home" && list[0]) {
      event.preventDefault();
      list[0].focus();
    } else if (event.key === "End" && list[list.length - 1]) {
      event.preventDefault();
      list[list.length - 1].focus();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (item.getAttribute("aria-expanded") === "false") {
        toggle(item);
      } else if (list[index + 1] && Number(list[index + 1].getAttribute("aria-level")) > Number(item.getAttribute("aria-level"))) {
        list[index + 1].focus();
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (item.getAttribute("aria-expanded") === "true") {
        toggle(item);
      } else {
        const level = Number(item.getAttribute("aria-level") ?? "1");
        for (let i = index - 1; i >= 0; i -= 1) {
          if (Number(list[i].getAttribute("aria-level") ?? "1") < level) {
            list[i].focus();
            break;
          }
        }
      }
    }
  });
}

function wireKanban(root) {
  const status = root.querySelector(".pz-sr[aria-live]");
  const cols = () => [...root.querySelectorAll(".pz-kanban__col")].filter((el) => el instanceof HTMLElement);

  const sync = () => {
    const allCols = cols();
    allCols.forEach((col, colIndex) => {
      const list = col.querySelector(".pz-kanban__list");
      const cards = list ? [...list.querySelectorAll(".pz-kanban__card")] : [];
      const countEl = col.querySelector(".pz-kanban__count");
      if (countEl) countEl.textContent = String(cards.length);
      const emptyEl = col.querySelector(".pz-kanban__empty");
      if (emptyEl instanceof HTMLElement) emptyEl.hidden = cards.length > 0;
      for (const card of cards) {
        const left = card.querySelector('[data-move="left"]');
        const right = card.querySelector('[data-move="right"]');
        if (left instanceof HTMLButtonElement) left.disabled = colIndex === 0;
        if (right instanceof HTMLButtonElement) right.disabled = colIndex === allCols.length - 1;
      }
    });
  };

  sync();

  root.addEventListener("click", (event) => {
    const btn = event.target instanceof Element ? event.target.closest(".pz-kanban__move") : null;
    if (!(btn instanceof HTMLButtonElement) || btn.disabled) return;
    const card = btn.closest(".pz-kanban__card");
    const col = btn.closest(".pz-kanban__col");
    if (!(card instanceof HTMLElement) || !(col instanceof HTMLElement)) return;
    const allCols = cols();
    const fromIndex = allCols.indexOf(col);
    const delta = btn.getAttribute("data-move") === "left" ? -1 : 1;
    const targetCol = allCols[fromIndex + delta];
    const targetList = targetCol?.querySelector(".pz-kanban__list");
    if (!targetCol || !targetList) return;

    targetList.prepend(card);
    sync();
    const title = card.querySelector(".pz-kanban__card-title")?.textContent?.trim() ?? "Card";
    const colTitle = targetCol.querySelector(".pz-kanban__title")?.textContent?.trim() ?? "column";
    if (status) status.textContent = `Moved ${title} to ${colTitle}`;
    emit(root, "move", {
      cardId: card.getAttribute("data-id") ?? title,
      fromColumnId: col.getAttribute("data-id") ?? String(fromIndex),
      toColumnId: targetCol.getAttribute("data-id") ?? String(fromIndex + delta),
    });
  });
}

/**
 * Wires up Sidebar, Combobox, DatePicker, TreeView, and KanbanBoard inside `root`.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, ".pz-sidebar", wireSidebar);
  each(root, ".pz-combobox", wireCombobox);
  each(root, ".pz-datepicker", wireDatePicker);
  each(root, ".pz-tree", wireTreeView);
  each(root, ".pz-kanban", wireKanban);
}
