/*
 * ServiceMap: pointing at or focusing a node traces its connections, the traffic loop stops while
 * the map is off screen or paused, and setServiceMap redraws it from new nodes and links.
 */
import { requirePart } from "./core-3.js";
import { mapModel } from "./monitoring-3.js";
import { createGlyph, setStatusGlyph, setTitle, svgPart, syncChildren, syncOptional } from "./monitoring-5.js";
import { watchOnScreen } from "./motion-shared.js";
import { createPart, setText } from "./widgets-3.js";

const NODE_SELECTOR = ".pz-map__node";
const LINK_SELECTOR = ".pz-map__link";
const ASKED_TO_PAUSE_ATTRIBUTE = "data-pz-paused";
const PAUSED_ATTRIBUTE = "data-paused";

/** @type {WeakMap<Element, { activeId: string | null, isOnScreen: boolean }>} */
const states = new WeakMap();

function stateOf(map) {
  const state = states.get(map) ?? { activeId: null, isOnScreen: true };
  states.set(map, state);
  return state;
}

function linkEnds(link) {
  return { from: link.getAttribute("data-pz-from"), to: link.getAttribute("data-pz-to") };
}

/** Lights the active node, its lines and the nodes at their other ends, and dims the rest. */
function showActive(map) {
  const { activeId } = stateOf(map);
  const links = [...map.querySelectorAll(LINK_SELECTOR)].map((element) => ({ element, ...linkEnds(element) }));
  const isLinked = (link) => activeId !== null && (link.from === activeId || link.to === activeId);
  map.toggleAttribute("data-focus", activeId !== null);
  links.forEach((link) => link.element.toggleAttribute("data-active", isLinked(link)));
  for (const node of map.querySelectorAll(NODE_SELECTOR)) {
    const id = node.getAttribute("data-pz-id");
    const isNear = activeId === id || links.some((link) => isLinked(link) && (link.from === id || link.to === id));
    node.toggleAttribute("data-near", isNear);
  }
}

function setActive(map, activeId) {
  const state = stateOf(map);
  if (state.activeId === activeId) return;
  state.activeId = activeId;
  showActive(map);
}

function syncPaused(map) {
  const isPaused = map.hasAttribute(ASKED_TO_PAUSE_ATTRIBUTE) || !stateOf(map).isOnScreen;
  map.toggleAttribute(PAUSED_ATTRIBUTE, isPaused);
}

/**
 * Stops or restarts the traffic flowing along a ServiceMap's lines, like React's `isPaused`. Sets
 * `data-pz-paused` on the root; the traffic also stops while the map is off screen or the tab is
 * hidden. Fires no event.
 * @param {HTMLElement} map the `.pz-map` element
 * @param {boolean} isPaused
 */
export function setServiceMapPaused(map, isPaused) {
  map.toggleAttribute(ASKED_TO_PAUSE_ATTRIBUTE, isPaused);
  syncPaused(map);
}

function createLink() {
  const link = svgPart("g", { class: LINK_SELECTOR.slice(1) });
  link.append(svgPart("path", { class: "pz-map__wire" }), svgPart("path", { class: "pz-map__flow" }));
  return link;
}

function updateLink(link, model) {
  link.setAttribute("data-pz-from", model.from);
  link.setAttribute("data-pz-to", model.to);
  link.setAttribute("data-status", model.status);
  link.style.setProperty("--pz-index", String(model.index));
  for (const path of link.children) path.setAttribute("d", model.d);
}

function createNode() {
  const node = createPart("li", NODE_SELECTOR.slice(1));
  node.tabIndex = 0;
  node.append(createGlyph(), createPart("span", "pz-map__label"));
  return node;
}

function updateNode(node, model) {
  node.setAttribute("data-status", model.status);
  node.style.insetInlineStart = model.start;
  node.style.insetBlockStart = model.top;
  node.style.setProperty("--pz-index", String(model.index));
  setStatusGlyph(requirePart(node, ":scope > .pz-glyph"), { status: model.status });
  const label = requirePart(node, ".pz-map__label");
  setText(label, model.label);
  syncOptional({ host: node, selector: ".pz-map__metric", place: (metric) => label.after(metric) }, Boolean(model.metric), {
    create: () => createPart("span", "pz-map__metric"),
    update: (metric) => setText(metric, model.metric),
  });
  syncOptional({ host: node, selector: ":scope > .pz-sr", place: (calls) => node.append(calls) }, Boolean(model.calls), {
    create: () => createPart("span", "pz-sr"),
    update: (calls) => setText(calls, model.calls),
  });
}

/**
 * Redraws a ServiceMap from new nodes and links, like new React props: positions, line colours,
 * the overall glyph and the summary that names the root cause and who it affects. Nodes are matched
 * by `data-pz-id` and lines by `data-pz-from` / `data-pz-to`, so a node being traced stays traced.
 * `title` renames the map; left out, it stays.
 * @param {HTMLElement} map the `.pz-map` element
 * @param {{ title?: string, nodes: ReadonlyArray<{ id: string, label: string, status: "ok" | "warn" | "critical" | "unknown", column: number, metric?: string }>, links: ReadonlyArray<{ from: string, to: string }> }} props
 */
export function setServiceMap(map, props) {
  const model = mapModel(props);
  setTitle(map, props.title);
  setStatusGlyph(requirePart(map, ".pz-widget__head > .pz-glyph"), { status: model.overall, isLabelShown: true });
  setText(requirePart(map, ".pz-map__story"), model.story);
  const canvas = requirePart(map, ".pz-map__canvas");
  canvas.style.setProperty("--pz-map-height", model.height);
  canvas.style.setProperty("--pz-map-columns", String(model.columns));
  syncChildren(requirePart(canvas, ".pz-map__links"), model.links, {
    selector: LINK_SELECTOR,
    keyOf: (link) => `${link.from}\n${link.to}`,
    keyOfElement: (link) => `${linkEnds(link).from}\n${linkEnds(link).to}`,
    create: createLink,
    update: updateLink,
  });
  syncChildren(requirePart(canvas, ".pz-map__nodes"), model.nodes, {
    selector: NODE_SELECTOR,
    keyOf: (node) => node.id,
    create: createNode,
    update: updateNode,
  });
  showActive(map);
}

function nodeOf(event) {
  return event.target instanceof Element ? event.target.closest(NODE_SELECTOR) : null;
}

/**
 * Wires a `.pz-map`: tracing on pointer and focus, and the pause while off screen.
 * @param {HTMLElement} map
 */
export function setupServiceMap(map) {
  const nodes = requirePart(map, ".pz-map__nodes");
  nodes.addEventListener("pointerover", (event) => {
    const node = nodeOf(event);
    if (node) setActive(map, node.getAttribute("data-pz-id"));
  });
  nodes.addEventListener("pointerout", (event) => {
    const node = nodeOf(event);
    const isStillInside = node && event.relatedTarget instanceof Node && node.contains(event.relatedTarget);
    if (node && !isStillInside) setActive(map, null);
  });
  nodes.addEventListener("focusin", (event) => {
    const node = nodeOf(event);
    if (node) setActive(map, node.getAttribute("data-pz-id"));
  });
  nodes.addEventListener("focusout", () => setActive(map, null));
  watchOnScreen(map, (isOnScreen) => {
    stateOf(map).isOnScreen = isOnScreen;
    syncPaused(map);
  });
}
