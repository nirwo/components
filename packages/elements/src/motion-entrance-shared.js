// Helpers shared by the motion elements (entrance and scroll families). Registers nothing.

/** Every motion element takes these two, for what React passes as `className` and `style`. */
export const ROOT_PROPS = { innerClass: "string", innerStyle: "string" };

/**
 * Class and style for the element a host renders. Hosts are `display: contents`, so a class or a
 * box style on the host itself would do nothing: `inner-class` and `inner-style` reach the root.
 * @param {import("./base.js").PrismElement} host
 * @param {string} className the component's own class
 * @param {Array<string | null | false>} [vars] custom property declarations, e.g. "--pz-i:2"
 */
export function rootAttributes(host, className, vars = []) {
  const style = [...vars, host.getProp("innerStyle")].filter(Boolean).join("; ");
  return { class: [className, host.getProp("innerClass")].filter(Boolean).join(" "), style: style || null };
}

/** A number prop, or null when it is unset or not a finite number. */
export function numberOf(host, name) {
  const raw = host.getProp(name);
  if (raw === undefined || raw === null || raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** A flag that defaults to true, which a boolean attribute cannot say: `name="false"` turns it off. */
export function isOn(host, name) {
  return String(host.getProp(name) ?? true) !== "false";
}

/** A string prop, or null when it is unset or blank. */
export function textOf(host, name) {
  const text = host.getProp(name);
  return typeof text === "string" && text.trim() !== "" ? text : null;
}

/** `value` when it is one of `allowed`, otherwise `fallback`. */
export function oneOf(allowed, value, fallback) {
  return allowed.includes(value) ? value : fallback;
}

export function isElement(node) {
  return node.nodeType === Node.ELEMENT_NODE;
}

/** Reports a missing required attribute. The authored content is left as written, never hidden. */
export function reportMissing(host, attributeName) {
  console.error(`Prism: <${host.localName}> needs "${attributeName}"; its content was left as written.`, host);
}
