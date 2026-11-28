// Helpers shared by the section elements: heading levels, optional rich text and small kit parts.
import { init } from "../../html/src/sections.js";

import { PrismElement, contentOf, el } from "./base.js";

const MIN_HEADING_LEVEL = 1;
const MAX_HEADING_LEVEL = 6;
const DEFAULT_HEADING_LEVEL = 2;

/** Base for every section element: wires the sections behaviours after each render. */
export class SectionElement extends PrismElement {
  static init = init;
}

/** The host's `heading-level`, or 2 when it is missing or not a whole number from 1 to 6. */
export function headingLevelOf(host) {
  const level = Number(host.getProp("headingLevel"));
  const isValid = Number.isInteger(level) && level >= MIN_HEADING_LEVEL && level <= MAX_HEADING_LEVEL;
  return isValid ? level : DEFAULT_HEADING_LEVEL;
}

/** Tag for the section title, e.g. "h2". */
export function headingTag(host) {
  return `h${headingLevelOf(host)}`;
}

/** Tag for headings one level below the section title, never past h6. */
export function subheadingTag(host) {
  return `h${Math.min(headingLevelOf(host) + 1, MAX_HEADING_LEVEL)}`;
}

/**
 * A required text prop. Logs and returns null when it is missing, so the caller renders nothing.
 * @param {PrismElement} host
 * @param {string} name prop name
 * @param {string} attributeName the attribute to name in the error
 */
export function requireText(host, name, attributeName = name) {
  const text = host.getProp(name);
  if (typeof text === "string" && text.trim() !== "") return text;
  console.error(`Prism: <${host.localName}> needs a "${attributeName}" attribute; nothing was rendered.`, host);
  return null;
}

/**
 * Optional content that React takes as a node: children with slot="name" win, else the
 * attribute's text. Returns null when there is neither.
 * @param {PrismElement} host
 * @param {string} name prop and slot name
 */
export function rich(host, name) {
  if (host.hasSlotted(name)) return host.slotted(name);
  const text = host.getProp(name);
  return typeof text === "string" && text !== "" ? text : null;
}

/** A JSON list prop, or an empty list when it is unset or not an array. */
export function listOf(host, name) {
  const value = host.getProp(name);
  return Array.isArray(value) ? value : [];
}

/**
 * Authored children with the given tag name. Stands in for `host.items()`, which a prop named
 * `items` (FaqSection, LogoRow) shadows.
 */
export function carriers(host, tagName) {
  return host.slotted().filter((node) => node.localName === tagName);
}

/** Splits a carrier's children into those with slot="name" and the rest. */
export function splitCarrier(carrier, slotName) {
  const isInSlot = (node) => node.nodeType === Node.ELEMENT_NODE && node.getAttribute("slot") === slotName;
  const nodes = contentOf(carrier);
  return { slot: nodes.filter(isInSlot), rest: nodes.filter((node) => !isInSlot(node)) };
}

/** The lede paragraph under a section title, or null when there is no content. */
export function ledeOf(content) {
  return content ? el("p", { class: "pz-section__lede" }, content) : null;
}

/** The yes or no mark; its meaning is carried by screen-reader text beside it. */
export function mark(isIncluded) {
  return el("span", { class: "pz-mark", "data-included": String(isIncluded), "aria-hidden": "true" });
}

/** The spark badge that flags the recommended plan. */
export function recommendedBadge(label) {
  return el("span", { class: "pz-badge", "data-tone": "spark" }, label);
}
