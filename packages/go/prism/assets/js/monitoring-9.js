/*
 * IncidentTimeline (static, with a setter) and AlertFeed (Acknowledge buttons, a setter, and a
 * polite count of open alerts).
 */
import { requirePart } from "./core-3.js";
import { alertsModel, SEVERITY_LABEL, SEVERITY_STATUS, timelineModel } from "./monitoring-4.js";
import { createGlyph, setStatusGlyph, setTitle, syncChildren, syncOptional, withAttribute } from "./monitoring-5.js";
import { emit } from "./ready.js";
import { createPart, setText } from "./widgets-3.js";

const ITEM_SELECTOR = ".pz-alerts__item";
const ACKNOWLEDGE_SELECTOR = `${ITEM_SELECTOR} > .pz-btn`;
const ACKNOWLEDGED_ATTRIBUTE = "data-acknowledged";
const ACKNOWLEDGED_NOTE = " · Acknowledged";
const DEFAULT_EMPTY_TEXT = "No alerts. Everything is quiet.";

function createSpan() {
  const span = createPart("span", "pz-incidents__span");
  span.append(createPart("span", "pz-incidents__pin"));
  return span;
}

function updateSpan(span, incident) {
  span.setAttribute("data-status", incident.status);
  span.toggleAttribute("data-ongoing", incident.isOngoing);
  span.style.insetInlineStart = incident.start;
  span.style.inlineSize = incident.size;
  span.style.setProperty("--pz-index", String(incident.index));
  setText(requirePart(span, ".pz-incidents__pin"), String(incident.number));
}

function createIncidentRow() {
  const row = document.createElement("li");
  const number = createPart("span", "pz-incidents__number");
  number.setAttribute("aria-hidden", "true");
  row.append(number, createPart("span", "pz-incidents__title"), createPart("span", "pz-widget__note"));
  return row;
}

function updateIncidentRow(row, incident) {
  row.setAttribute("data-status", incident.status);
  setText(requirePart(row, ".pz-incidents__number"), String(incident.number));
  setText(requirePart(row, ".pz-incidents__title"), incident.title);
  setText(requirePart(row, ".pz-widget__note"), incident.detail);
}

/**
 * Redraws an IncidentTimeline from a new window and incidents, like new React props: the healthy
 * share, the summary, the numbered spans (an ongoing one pulses at the "now" end), the clock ticks
 * and the list. Incidents are matched by `data-pz-id`. `title` renames the panel.
 * @param {HTMLElement} timeline the `.pz-incidents` element
 * @param {{ title?: string, startMinutes: number, endMinutes: number, incidents: ReadonlyArray<{ id: string, title: string, status: "warn" | "critical", startMinutes: number, endMinutes?: number }> }} props
 */
export function setIncidentTimeline(timeline, props) {
  const model = timelineModel(props);
  setTitle(timeline, props.title);
  setStatusGlyph(requirePart(timeline, ".pz-widget__head > .pz-glyph"), { ...model.glyph, isLabelShown: true });
  setText(requirePart(timeline, ".pz-widget__figure"), model.figure);
  setText(requirePart(timeline, ".pz-widget__figure + .pz-widget__note"), model.note);
  const track = requirePart(timeline, ".pz-incidents__track");
  syncChildren(track, model.incidents, {
    selector: ".pz-incidents__span",
    keyOf: (incident) => incident.id,
    before: requirePart(track, ".pz-incidents__now"),
    create: createSpan,
    update: updateSpan,
  });
  const ticks = requirePart(timeline, ".pz-incidents__ticks");
  syncChildren(ticks, model.ticks, { selector: "span", create: () => document.createElement("span"), update: setText });
  const list = syncOptional({ host: timeline, selector: ".pz-incidents__list", place: (part) => ticks.after(part) }, model.incidents.length > 0, {
    create: () => createPart("ol", "pz-incidents__list"),
  });
  if (list) syncChildren(list, model.incidents, { selector: "li", keyOf: (incident) => incident.id, create: createIncidentRow, update: updateIncidentRow });
}

function createAlertItem() {
  const item = createPart("li", ITEM_SELECTOR.slice(1));
  const body = createPart("div", "pz-alerts__body");
  body.append(createPart("p", "pz-alerts__title"), createPart("p", "pz-widget__note"));
  item.append(createGlyph(), body);
  return item;
}

function createAcknowledgeButton() {
  const button = withAttribute(createPart("button", "pz-btn", "Acknowledge"), "type", "button");
  button.setAttribute("data-variant", "quiet");
  button.setAttribute("data-size", "sm");
  return button;
}

function updateAlertItem(item, alert, canAcknowledge) {
  const isAcknowledged = Boolean(alert.isAcknowledged);
  item.setAttribute("data-severity", alert.severity);
  item.toggleAttribute(ACKNOWLEDGED_ATTRIBUTE, isAcknowledged);
  const glyph = requirePart(item, ":scope > .pz-glyph");
  setStatusGlyph(glyph, { status: SEVERITY_STATUS[alert.severity], label: SEVERITY_LABEL[alert.severity], isPulsing: alert.severity === "critical" && !isAcknowledged });
  setText(requirePart(item, ".pz-alerts__title"), alert.title);
  setText(requirePart(item, ".pz-alerts__body > .pz-widget__note"), `${alert.source} · ${alert.timeText}${isAcknowledged ? ACKNOWLEDGED_NOTE : ""}`);
  syncOptional({ host: item, selector: ":scope > .pz-btn", place: (button) => item.append(button) }, canAcknowledge && !isAcknowledged, {
    create: createAcknowledgeButton,
    update: (button) => button.setAttribute("aria-label", `Acknowledge: ${alert.title}`),
  });
}

/** Puts the feed's items in order and rewrites the counts, the spoken summary and the empty text. */
function summarise(feed) {
  const list = requirePart(feed, ".pz-alerts__list");
  const items = [...list.querySelectorAll(`:scope > ${ITEM_SELECTOR}`)].map((element) => ({
    element,
    severity: element.getAttribute("data-severity"),
    isAcknowledged: element.hasAttribute(ACKNOWLEDGED_ATTRIBUTE),
  }));
  const { sorted, counts, openText } = alertsModel(items);
  syncChildren(list, sorted, {
    selector: ITEM_SELECTOR,
    keyOf: (item) => item.element,
    keyOfElement: (element) => element,
    create: (item) => item.element,
    update: (element, item) => element.style.setProperty("--pz-index", String(sorted.indexOf(item))),
  });
  const countList = requirePart(feed, ".pz-alerts__counts");
  syncChildren(countList, counts, {
    selector: "li",
    create: () => document.createElement("li"),
    update: (entry, { severity, count }) => {
      entry.setAttribute("data-severity", severity);
      entry.toggleAttribute("data-zero", count === 0);
      const glyph = entry.querySelector(".pz-glyph") ?? createGlyph();
      setStatusGlyph(glyph, { status: SEVERITY_STATUS[severity], isPulsing: false });
      entry.replaceChildren(glyph, String(count));
    },
  });
  setText(requirePart(feed, ":scope > .pz-sr[aria-live]"), openText);
  syncOptional({ host: feed, selector: ":scope > .pz-widget__empty", place: (empty) => list.before(empty) }, items.length === 0, {
    create: () => createPart("p", "pz-widget__empty"),
    update: (empty) => setText(empty, feed.getAttribute("data-pz-empty-text") ?? DEFAULT_EMPTY_TEXT),
  });
}

/**
 * Redraws an AlertFeed from a new list, like new React props: open alerts first, most severe on
 * top; new ones slide in. Items are matched by `data-pz-id` (the alert's `id`). Open alerts get an
 * Acknowledge button when the root has `data-pz-acknowledge` (React: an `onAcknowledge` prop).
 * @param {HTMLElement} feed the `.pz-alerts` element
 * @param {ReadonlyArray<{ id: string, severity: "critical" | "warn" | "info", title: string, source: string, timeText: string, isAcknowledged?: boolean }>} alerts
 */
export function setAlertFeed(feed, alerts) {
  const canAcknowledge = feed.hasAttribute("data-pz-acknowledge");
  syncChildren(requirePart(feed, ".pz-alerts__list"), alertsModel(alerts).sorted, {
    selector: ITEM_SELECTOR,
    keyOf: (alert) => alert.id,
    create: createAlertItem,
    update: (item, alert) => updateAlertItem(item, alert, canAcknowledge),
  });
  summarise(feed);
}

/**
 * Marks one alert acknowledged, as its button does: it stops pulsing, loses the button, says
 * "Acknowledged" and moves below the open ones. Fires no event.
 * @param {HTMLElement} feed the `.pz-alerts` element
 * @param {string} id the alert's `data-pz-id`
 */
export function acknowledgeAlert(feed, id) {
  const item = [...feed.querySelectorAll(ITEM_SELECTOR)].find((candidate) => candidate.getAttribute("data-pz-id") === id);
  if (!item || item.hasAttribute(ACKNOWLEDGED_ATTRIBUTE)) return;
  const severity = item.getAttribute("data-severity");
  item.setAttribute(ACKNOWLEDGED_ATTRIBUTE, "");
  setStatusGlyph(requirePart(item, ":scope > .pz-glyph"), { status: SEVERITY_STATUS[severity], label: SEVERITY_LABEL[severity], isPulsing: false });
  const note = requirePart(item, ".pz-alerts__body > .pz-widget__note");
  setText(note, `${note.textContent}${ACKNOWLEDGED_NOTE}`);
  item.querySelector(":scope > .pz-btn")?.remove();
  summarise(feed);
}

/**
 * Wires the Acknowledge buttons of a `.pz-alerts` feed. A click acknowledges the alert, fires
 * `pz:acknowledge` with `{ id }`, and moves focus to the next open alert's button (or the one before).
 * @param {HTMLElement} feed
 */
export function setupAlertFeed(feed) {
  feed.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest(ACKNOWLEDGE_SELECTOR) : null;
    if (!button || !feed.contains(button)) return;
    const id = button.parentElement.getAttribute("data-pz-id") ?? "";
    const buttons = [...feed.querySelectorAll(ACKNOWLEDGE_SELECTOR)];
    const index = buttons.indexOf(button);
    const nextFocus = buttons[index + 1] ?? buttons[index - 1];
    const hadFocus = document.activeElement === button;
    acknowledgeAlert(feed, id);
    if (hadFocus) (nextFocus ?? feed.querySelector(".pz-alerts__list"))?.focus();
    emit(feed, "acknowledge", { id });
  });
}
