// Small helpers shared by the display elements.

/** True for a prop that was not given: undefined, null or an empty string. */
export function isBlank(value) {
  return value === undefined || value === null || value === "";
}

/** A JSON prop that should be a list, or an empty list when it is anything else. */
export function asList(value) {
  return Array.isArray(value) ? value : [];
}

/** Says which required attribute is missing, the same way for every display element. */
export function reportMissing(element, attributeName) {
  console.error(`Prism: <${element.localName}> needs a "${attributeName}" attribute.`, element);
}

/**
 * Checks required props and reports each missing one. Render nothing when this returns false.
 * @param {import("./base.js").PrismElement} element
 * @param {string[]} names single-word prop names, so property and attribute are spelled the same
 */
export function hasRequired(element, names) {
  const missing = names.filter((name) => isBlank(element.getProp(name)));
  for (const name of missing) reportMissing(element, name);
  return missing.length === 0;
}

/** True when a list of authored nodes holds an element or any text that is not just whitespace. */
export function hasContent(nodes) {
  return nodes.some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim() !== "");
}

/**
 * The entries of a list element: its `items` JSON prop when given, otherwise its carrier children.
 * Reads the default slot directly because a prop called `items` hides PrismElement's items() method.
 * @param {import("./base.js").PrismElement} element
 * @param {string} carrierTag
 * @param {(carrier: Element) => object} readCarrier
 */
export function entriesOf(element, carrierTag, readCarrier) {
  const given = element.getProp("items");
  if (Array.isArray(given)) return given;
  return element.slotted().filter((node) => node.localName === carrierTag).map(readCarrier);
}
