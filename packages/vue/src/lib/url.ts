const SAFE_SCHEMES = new Set(["http", "https", "mailto", "tel"]);
/** Browsers skip these characters when reading a URL's scheme, so they are removed before checking. */
const IGNORED_BY_BROWSERS = /[\u0000- ]/g;
const SCHEME = /^([a-z][a-z0-9+.-]*):/i;

/**
 * Returns a link target when it is safe to bind to `href`, otherwise undefined (and logs why).
 * Targets often come from an API or CMS, and Vue does not block `javascript:` URLs itself.
 * Relative URLs, fragments, http, https, mailto and tel are allowed.
 */
export function safeHref(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const scheme = SCHEME.exec(value.replace(IGNORED_BY_BROWSERS, ""))?.[1]?.toLowerCase();
  if (!scheme || SAFE_SCHEMES.has(scheme)) return value;
  console.error(`Prism: refused the link target "${value}". Use an http, https, mailto, tel or relative URL.`);
  return undefined;
}
