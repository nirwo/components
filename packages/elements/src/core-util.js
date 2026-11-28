// Helpers shared by the core element files.

function toAttributeName(propName) {
  return propName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function isMissing(value) {
  return value === undefined || value === null || value === "";
}

/**
 * Checks required props. Each missing one is reported with the tag and attribute named, and the
 * caller renders nothing.
 * @param {import("./base.js").PrismElement} host
 * @param {...string} names prop names
 */
export function hasRequired(host, ...names) {
  const missing = names.filter((name) => isMissing(host.getProp(name)));
  for (const name of missing) {
    console.error(`Prism: <${host.localName}> needs the "${toAttributeName(name)}" attribute.`, host);
  }
  return missing.length === 0;
}

/**
 * Writes a state the user just changed (a checked box, a chosen step) back to the host, so the
 * prop reads the live value and a later re-render keeps it. Uses the attribute, and the property
 * only when a value set from script is shadowing the attribute.
 * @param {import("./base.js").PrismElement} host
 * @param {string} name prop name
 * @param {string | number | boolean} value
 */
export function reflect(host, name, value) {
  if (host.getProp(name) === value) return;
  const attributeName = toAttributeName(name);
  if (value === false) host.removeAttribute(attributeName);
  else host.setAttribute(attributeName, value === true ? "" : String(value));
  if (host.getProp(name) !== value) host[name] = value;
}

/**
 * Opens or closes a native dialog to match the host's `open` prop.
 * @param {HTMLDialogElement | null} dialog
 * @param {boolean} isOpen
 */
export function applyOpen(dialog, isOpen) {
  if (!dialog) return;
  if (isOpen && !dialog.open) dialog.showModal();
  if (!isOpen && dialog.open) dialog.close();
}

/**
 * Points the host's slot="trigger" children at a dialog, so the html behaviour opens it on click.
 * @param {import("./base.js").PrismElement} host
 * @param {string} dialogId
 * @returns {Node[]} the trigger nodes, to render before the dialog
 */
export function triggersFor(host, dialogId) {
  const triggers = host.slotted("trigger");
  for (const trigger of triggers) trigger.setAttribute("data-pz-dialog-open", dialogId);
  return triggers;
}
