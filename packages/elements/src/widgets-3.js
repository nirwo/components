// <pz-leaderboard>, <pz-activity-feed> and <pz-goal-rings>: static widgets drawn from JSON props.
import { goalRingGeometry } from "../../html/src/widgets.js";
import { define, el, svg } from "./base.js";
import { NUMBER_PROPS, WIDGET_PROPS, WidgetElement, emptyNote, widgetHead } from "./widgets-parts.js";

const INITIALS_LENGTH = 2;

const BOARD_EMPTY_TEXT = "No rankings yet.";

const FEED_EMPTY_TEXT = "Nothing has happened here yet.";
const FEED_DEFAULT_LOCALE = "en-US";
const FEED_DEFAULT_TIME_ZONE = "UTC";
const DEEPEST_HEADING = 6;
const NAME_HUE_SPREAD = 7;

const RINGS_EMPTY_TEXT = "No goals set yet.";
const RINGS_VIEW_SIZE = 120;
const RINGS_CENTRE = RINGS_VIEW_SIZE / 2;
const RINGS_PATH_LENGTH = 100;

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function initials(name, turn) {
  return el("span", { class: "pz-initials", "aria-hidden": "true", style: `--pz-turn:${turn}` }, initialsOf(name));
}

function describeMovement(movement) {
  const places = Math.abs(movement) === 1 ? "place" : "places";
  if (movement > 0) return { direction: "up", shown: String(movement), spoken: `up ${movement} ${places}` };
  if (movement < 0) return { direction: "down", shown: String(-movement), spoken: `down ${-movement} ${places}` };
  return { direction: "flat", shown: "", spoken: "no change" };
}

function boardRow(entry, rank, score) {
  const movement = describeMovement(entry.movement);
  return el(
    "li",
    { class: "pz-board__row", "aria-current": entry.isViewer ? "true" : null },
    el("span", { class: "pz-board__rank" }, String(rank)),
    initials(entry.name, rank),
    el("span", { class: "pz-board__name", dir: "auto" }, entry.isViewer ? `${entry.name} (you)` : entry.name),
    el(
      "span",
      { class: "pz-trend", "data-direction": movement.direction },
      el("span", { "aria-hidden": "true" }, movement.shown),
      el("span", { class: "pz-sr" }, movement.spoken),
    ),
    el("span", { class: "pz-board__score" }, score),
  );
}

/** Ranked list with scores and how far each entry moved. The viewer's own row is highlighted. */
class Leaderboard extends WidgetElement {
  static props = { ...WIDGET_PROPS, ...NUMBER_PROPS, entries: "json", scoreUnit: "string" };

  render() {
    if (!this.hasRequired(["title", "scoreUnit"])) return [];
    const entries = this.getProp("entries") ?? [];
    const format = this.formatter();
    const heading = this.titleHeading();
    return this.surface(
      heading,
      null,
      widgetHead(heading, el("span", { class: "pz-widget__note" }, `Ranked by ${this.getProp("scoreUnit")}`)),
      entries.length === 0 && emptyNote(this.emptyLabel(BOARD_EMPTY_TEXT)),
      el("ol", { class: "pz-board__list" }, entries.map((entry, index) => boardRow(entry, index + 1, format(entry.score)))),
    );
  }
}

/** Newest first, split wherever the calendar day changes in the given zone. */
function groupByDay(events, dayLabel) {
  const sorted = [...events].sort((first, second) => Date.parse(second.at) - Date.parse(first.at));
  const days = [];
  for (const event of sorted) {
    const label = dayLabel.format(new Date(event.at));
    const current = days[days.length - 1];
    if (current?.label === label) current.events.push(event);
    else days.push({ label, events: [event] });
  }
  return days;
}

function feedEvent(event, clock) {
  return el(
    "li",
    { class: "pz-feed__event" },
    initials(event.actor, event.actor.length % NAME_HUE_SPREAD),
    el(
      "p",
      { class: "pz-feed__text", dir: "auto" },
      el("strong", null, event.actor),
      ` ${event.action}`,
      event.target && el("em", { class: "pz-feed__target" }, ` ${event.target}`),
    ),
    el("time", { class: "pz-feed__time", datetime: event.at }, clock.format(new Date(event.at))),
  );
}

/** Who did what and when, newest first and grouped under a heading per day. */
class ActivityFeed extends WidgetElement {
  static props = { ...WIDGET_PROPS, events: "json", locale: "string", timeZone: "string" };

  render() {
    if (!this.hasRequired(["title"])) return [];
    const events = this.getProp("events") ?? [];
    const locale = this.getProp("locale") || FEED_DEFAULT_LOCALE;
    const timeZone = this.getProp("timeZone") || FEED_DEFAULT_TIME_ZONE;
    const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone });
    const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
    const heading = this.titleHeading();
    // Day headings sit one level below the title.
    const dayTag = `h${Math.min(DEEPEST_HEADING, Number(heading.localName.slice(1)) + 1)}`;
    const sections = groupByDay(events, dayLabel).map((day) =>
      el(
        "section",
        { class: "pz-feed__day" },
        el(dayTag, { class: "pz-feed__date" }, day.label),
        el("ol", { class: "pz-feed__list" }, day.events.map((event) => feedEvent(event, clock))),
      ),
    );
    return this.surface(heading, null, heading, events.length === 0 && emptyNote(this.emptyLabel(FEED_EMPTY_TEXT)), sections);
  }
}

function ring(geometry, index) {
  const circle = { cx: RINGS_CENTRE, cy: RINGS_CENTRE, r: geometry.radius };
  const arc = {
    pathLength: RINGS_PATH_LENGTH,
    "stroke-dasharray": geometry.dasharray,
    transform: `rotate(-90 ${RINGS_CENTRE} ${RINGS_CENTRE})`,
  };
  return svg(
    "g",
    { style: `--pz-turn:${index}` },
    svg("circle", { class: "pz-rings__track", ...circle }),
    geometry.dasharray && svg("circle", { class: "pz-rings__arc", ...circle, ...arc }),
  );
}

function ringLegendItem(goal, geometry, format) {
  const unit = goal.unit ? ` ${goal.unit}` : "";
  const reached = geometry.isReached ? ", reached" : "";
  return el(
    "li",
    { style: `--pz-turn:${geometry.index}` },
    el("span", { class: "pz-rings__key", "aria-hidden": "true" }),
    el("span", { class: "pz-rings__label" }, goal.label),
    el("span", { class: "pz-rings__percent" }, `${geometry.percent}%`),
    el("span", { class: "pz-widget__note" }, `${format(goal.value)} of ${format(goal.target)}${unit}${reached}`),
  );
}

/** Up to three goals as concentric rings, each spelled out in a legend beside them. */
class GoalRings extends WidgetElement {
  static props = { ...WIDGET_PROPS, ...NUMBER_PROPS, goals: "json" };

  render() {
    if (!this.hasRequired(["title"])) return [];
    const goals = this.getProp("goals") ?? [];
    const rings = goalRingGeometry(goals).map((geometry, index) => ({ ...geometry, index }));
    const format = this.formatter();
    const heading = this.titleHeading();
    if (rings.length === 0) return this.surface(heading, null, heading, emptyNote(this.emptyLabel(RINGS_EMPTY_TEXT)));
    const viewBox = `0 0 ${RINGS_VIEW_SIZE} ${RINGS_VIEW_SIZE}`;
    return this.surface(
      heading,
      null,
      heading,
      el(
        "div",
        { class: "pz-rings__body" },
        svg("svg", { class: "pz-rings__plot", viewBox, "aria-hidden": "true" }, rings.map(ring)),
        el("ul", { class: "pz-rings__legend" }, rings.map((geometry) => ringLegendItem(goals[geometry.index], geometry, format))),
      ),
    );
  }
}

define("pz-leaderboard", Leaderboard);
define("pz-activity-feed", ActivityFeed);
define("pz-goal-rings", GoalRings);
