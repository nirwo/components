import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** Inlines every relative @import so the result is one file that needs no bundler. */
export function flattenCss(file) {
  const css = readFileSync(file, "utf8");
  return css.replace(/^@import "(\.[^"]+)";\s*$/gm, (_, path) => flattenCss(join(dirname(file), path)));
}
