type Attrs = Record<string, unknown>;

const ROOT_KEYS = new Set(["class", "style"]);

/** The part of `$attrs` that belongs on a component's root element: `class` and `style`. */
export function rootAttrs(attrs: Attrs): Attrs {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => ROOT_KEYS.has(key)));
}

/** The rest of `$attrs` (native attributes and listeners), for the form control inside the root. */
export function controlAttrs(attrs: Attrs): Attrs {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => !ROOT_KEYS.has(key)));
}

type AriaInvalid = boolean | "true" | "false" | "grammar" | "spelling";

const ARIA_INVALID_VALUES = new Set<unknown>([true, false, "true", "false", "grammar", "spelling"]);

const isAriaInvalid = (value: unknown): value is AriaInvalid => ARIA_INVALID_VALUES.has(value);

/** Whether a boolean attribute such as `disabled` or `required` was passed switched on (bare, or with a truthy value). */
export function hasFlag(attrs: Attrs, name: string): boolean {
  const value = attrs[name];
  return value === "" || (Boolean(value) && value !== "false");
}

/** The caller's `aria-describedby` ids followed by the component's own; undefined when there are none. */
export function describedBy(attrs: Attrs, ...ownIds: ReadonlyArray<string | undefined>): string | undefined {
  const callerIds = attrs["aria-describedby"];
  const ids = [typeof callerIds === "string" ? callerIds : undefined, ...ownIds];
  return ids.filter(Boolean).join(" ") || undefined;
}

/** `true` while the component shows an error; otherwise whatever the caller passed as `aria-invalid`. */
export function invalidState(attrs: Attrs, hasError: boolean): AriaInvalid | undefined {
  if (hasError) return true;
  const callerValue = attrs["aria-invalid"];
  return isAriaInvalid(callerValue) ? callerValue : undefined;
}
