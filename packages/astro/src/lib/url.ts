const SAFE_SCHEMES = new Set(["http", "https", "mailto", "tel"]);
/** Browsers skip these characters when reading a URL's scheme, so they are removed before checking. */
const IGNORED_BY_BROWSERS = /[\u0000- ]/g;
const SCHEME = /^([a-z][a-z0-9+.-]*):/i;

/**
 * Returns a link target unchanged when it is safe to render, and stops the build otherwise.
 * Targets often come from a CMS or a data file, so a `javascript:` URL must never reach an href.
 * Relative URLs, fragments, http, https, mailto and tel are allowed.
 */
export function safeHref(value: string): string {
  const scheme = SCHEME.exec(value.replace(IGNORED_BY_BROWSERS, ""))?.[1]?.toLowerCase();
  if (scheme && !SAFE_SCHEMES.has(scheme)) {
    throw new Error(`Prism: refused the link target "${value}". Use an http, https, mailto, tel or relative URL.`);
  }
  return value;
}
