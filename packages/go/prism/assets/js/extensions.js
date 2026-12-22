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

  /** What the field says when nobody is typing in it. */
  let chosenLabel = input.value;

  const allOptions = () => [...list.querySelectorAll('[role="option"]')].filter((el) => el instanceof HTMLElement);
  const choices = () => allOptions().filter((opt) => !opt.hidden && opt.getAttribute("aria-disabled") !== "true");
  let activeIndex = -1;

  const setOpen = (open) => {
    list.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    if (chevron) chevron.toggleAttribute("data-open", open);
    if (!open) input.removeAttribute("aria-activedescendant");
  };

  const highlight = (index) => {
    const opts = choices();
    for (const opt of allOptions()) opt.removeAttribute("data-active");
    if (opts.length === 0) {
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");
      return;
    }
    activeIndex = (index + opts.length) % opts.length;
    const current = opts[activeIndex];
    current.setAttribute("data-active", "");
    if (current.id) input.setAttribute("aria-activedescendant", current.id);
  };

  const reveal = () => list.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });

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
    highlight(Math.max(0, choices().findIndex((opt) => opt.getAttribute("aria-selected") === "true")));
  };

  /** Shows every option, starting on the chosen one. */
  const open = () => {
    if (!list.hidden) return;
    filter("");
    setOpen(true);
    reveal();
  };

  /** Closes and drops text that was typed but not chosen. */
  const cancel = () => {
    setOpen(false);
    input.value = chosenLabel;
    if (clearBtn instanceof HTMLElement) clearBtn.hidden = !chosenLabel;
  };

  const commit = (option) => {
    if (option.getAttribute("aria-disabled") === "true") return;
    for (const opt of allOptions()) opt.setAttribute("aria-selected", opt === option ? "true" : "false");
    const label = option.querySelector(".pz-combobox__opt-label")?.textContent?.trim() ?? option.textContent?.trim() ?? "";
    const value = option.getAttribute("data-value") ?? label;
    input.value = label;
    chosenLabel = label;
    root.setAttribute("data-value", value);
    if (clearBtn instanceof HTMLElement) clearBtn.hidden = false;
    setOpen(false);
    emit(root, "change", { value, label });
  };

  setOpen(false);
  if (clearBtn instanceof HTMLElement) clearBtn.hidden = !input.value;

  input.addEventListener("focus", open);
  input.addEventListener("click", open);
  input.addEventListener("input", () => {
    if (clearBtn instanceof HTMLElement) clearBtn.hidden = !input.value;
    filter(input.value);
    setOpen(true);
  });
  input.addEventListener("keydown", (event) => {
    const opts = choices();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (list.hidden) open();
      else highlight(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
      reveal();
    } else if ((event.key === "Home" || event.key === "End") && !list.hidden) {
      event.preventDefault();
      highlight(event.key === "Home" ? 0 : -1);
      reveal();
    } else if (event.key === "Enter" && !list.hidden && activeIndex >= 0 && opts[activeIndex]) {
      event.preventDefault();
      commit(opts[activeIndex]);
    } else if (event.key === "Escape" && !list.hidden) {
      event.preventDefault();
      cancel();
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
      chosenLabel = "";
      root.removeAttribute("data-value");
      for (const opt of allOptions()) opt.setAttribute("aria-selected", "false");
      clearBtn.hidden = true;
      filter("");
      input.focus();
      emit(root, "change", { value: "", label: "" });
    });
  }

  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) cancel();
  });
}

function parseIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  // new Date() rolls 2026-02-31 over to March, so a date that does not read back the same is not a date.
  return toIso(d) === iso ? d : null;
}

function toIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatReadable(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Moves by whole months and keeps the day where it can: January 31 goes to February 28. */
function addMonths(date, months) {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}

/** The day a key moves to, or null when the key is not a calendar key. */
function dayForKey(event, from, isRtl) {
  const forward = isRtl ? -1 : 1;
  switch (event.key) {
    case "ArrowRight":
      return addDays(from, forward);
    case "ArrowLeft":
      return addDays(from, -forward);
    case "ArrowDown":
      return addDays(from, 7);
    case "ArrowUp":
      return addDays(from, -7);
    case "Home":
      return addDays(from, -from.getDay());
    case "End":
      return addDays(from, 6 - from.getDay());
    case "PageUp":
      return addMonths(from, event.shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(from, event.shiftKey ? 12 : 1);
    default:
      return null;
  }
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

  const outOfBounds = (iso) => Boolean((min && iso < min) || (max && iso > max));
  const clamped = (date) => {
    const iso = toIso(date);
    if (min && iso < min) return parseIso(min) ?? date;
    if (max && iso > max) return parseIso(max) ?? date;
    return date;
  };

  /** The one day in the tab order. The calendar shows the month it is in. */
  let activeDate = clamped(parseIso(selectedIso) ?? today);

  // Safari does not focus a clicked button. Focus lands here instead of leaving, so the panel stays open.
  if (!root.hasAttribute("tabindex")) root.tabIndex = -1;

  const setOpen = (open) => {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  };

  const canStep = (delta) => {
    const [year, month] = [activeDate.getFullYear(), activeDate.getMonth()];
    if (delta < 0) return !min || toIso(new Date(year, month, 0)) >= min;
    return !max || toIso(new Date(year, month + 1, 1)) <= max;
  };

  const render = () => {
    const viewYear = activeDate.getFullYear();
    const viewMonth = activeDate.getMonth();
    prevBtn?.setAttribute("aria-disabled", String(!canStep(-1)));
    nextBtn?.setAttribute("aria-disabled", String(!canStep(1)));
    const label = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    if (monthEl && monthEl.textContent !== label) monthEl.textContent = label;
    grid.setAttribute("aria-label", label);
    grid.replaceChildren();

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

    let week;
    for (const [index, cell] of cells.entries()) {
      if (index % 7 === 0) {
        week = document.createElement("div");
        week.className = "pz-datepicker__week";
        week.setAttribute("role", "row");
        grid.append(week);
      }
      const iso = toIso(cell.date);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pz-datepicker__day";
      btn.textContent = String(cell.date.getDate());
      btn.disabled = outOfBounds(iso);
      btn.tabIndex = iso === toIso(activeDate) ? 0 : -1;
      btn.setAttribute("role", "gridcell");
      btn.setAttribute("aria-selected", String(iso === selectedIso));
      btn.setAttribute("aria-label", formatReadable(cell.date));
      if (!cell.inMonth) btn.setAttribute("data-outside", "");
      if (iso === todayIso) {
        btn.setAttribute("data-today", "");
        btn.setAttribute("aria-current", "date");
      }
      btn.addEventListener("click", () => select(iso));
      week.append(btn);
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
    if (!canStep(delta)) return;
    activeDate = clamped(addMonths(activeDate, delta));
    render();
  };

  const focusActiveDay = () => {
    const day = grid.querySelector('[tabindex="0"]');
    if (day instanceof HTMLElement) day.focus();
  };

  const weekdaysEl = root.querySelector(".pz-datepicker__weekdays");
  if (weekdaysEl && weekdaysEl.children.length === 0) {
    for (const day of WEEKDAYS) {
      const span = document.createElement("span");
      span.textContent = day;
      weekdaysEl.append(span);
    }
  }

  const initial = parseIso(selectedIso);
  if (valueEl && initial) valueEl.textContent = formatReadable(initial);
  if (todayBtn instanceof HTMLButtonElement) todayBtn.disabled = outOfBounds(todayIso);
  setOpen(false);
  render();

  trigger.addEventListener("click", () => {
    if (!panel.hidden) {
      setOpen(false);
      return;
    }
    activeDate = clamped(parseIso(selectedIso) ?? today);
    render();
    setOpen(true);
    focusActiveDay();
  });

  prevBtn?.addEventListener("click", () => stepMonth(-1));
  nextBtn?.addEventListener("click", () => stepMonth(1));
  todayBtn?.addEventListener("click", () => select(todayIso));
  clearBtn?.addEventListener("click", () => select(""));

  root.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.hidden) return;
    event.preventDefault();
    setOpen(false);
    trigger.focus();
  });

  let isRendering = false;
  grid.addEventListener("keydown", (event) => {
    const next = dayForKey(event, activeDate, getComputedStyle(grid).direction === "rtl");
    if (!next) return;
    event.preventDefault();
    activeDate = clamped(next);
    // Redrawing removes the focused day, which looks like focus leaving the picker.
    isRendering = true;
    render();
    focusActiveDay();
    isRendering = false;
  });

  root.addEventListener("focusout", (event) => {
    if (!isRendering && !root.contains(event.relatedTarget)) setOpen(false);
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
    // The selected item holds the tab stop. When a closed branch hides it, the first item takes over.
    const shown = items.filter((item) => !item.hidden);
    const stop = shown.find((item) => item.getAttribute("aria-selected") === "true") ?? shown[0];
    for (const item of items) item.tabIndex = item === stop ? 0 : -1;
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
    const isRtl = getComputedStyle(root).direction === "rtl";
    const openKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const closeKey = isRtl ? "ArrowRight" : "ArrowLeft";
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
    } else if (event.key === openKey) {
      event.preventDefault();
      if (item.getAttribute("aria-expanded") === "false") {
        toggle(item);
      } else if (list[index + 1] && Number(list[index + 1].getAttribute("aria-level")) > Number(item.getAttribute("aria-level"))) {
        list[index + 1].focus();
      }
    } else if (event.key === closeKey) {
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
      const title = col.querySelector(".pz-kanban__title")?.textContent?.trim() ?? "";
      col.setAttribute("role", "group");
      col.setAttribute("aria-label", `${title}, ${cards.length} ${cards.length === 1 ? "card" : "cards"}`);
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
    // Moving the card drops keyboard focus. Put it back on the same arrow, or on the other one when
    // the card has reached the last column that way.
    const other = card.querySelector(`[data-move="${delta < 0 ? "right" : "left"}"]`);
    const next = btn.disabled ? other : btn;
    if (next instanceof HTMLElement) next.focus();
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
