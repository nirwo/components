// The palette holds its contrast at every hue, in light and dark, because the hue is the one thing
// every project changes. Reads the real tokens.css in Chromium.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { after, before, test } from "node:test";

import { chromium } from "playwright";

import { repoRoot } from "./servers.mjs";

const HUE_STEP = 10;
const TEXT = 4.5;
const OUTLINE = 3;

const token = (name) => `var(--pz-${name})`;
const tint = (name, percent) => `color-mix(in oklab, ${token(name)} ${percent}%, ${token("surface")})`;
/** A filled button where its shading is strongest. */
const shaded = (name) => `light-dark(color-mix(in srgb, black 10%, ${token(name)}), color-mix(in srgb, white 13%, ${token(name)}))`;

/** [what is drawn, what it is drawn on, the least contrast it may have] */
const PAIRS = [
  ...["sunken", "ground", "surface", "raised"].flatMap((level) => [
    [token("ink"), token(level), TEXT],
    [token("ink-soft"), token(level), TEXT],
  ]),
  [token("primary"), token("surface"), TEXT],
  [token("danger"), token("surface"), TEXT],
  [token("on-primary"), token("primary"), TEXT],
  [token("on-primary"), shaded("primary"), TEXT],
  [token("on-danger"), token("danger"), TEXT],
  [token("on-danger"), shaded("danger"), TEXT],
  [token("on-spark"), token("spark"), TEXT],
  // The call-to-action band runs from the primary to these two neighbours of the hue.
  [token("on-primary"), token("cta-a"), TEXT],
  [token("on-primary"), token("cta-b"), TEXT],
  [token("on-selected"), token("selected"), TEXT],
  [token("ink"), token("selected"), TEXT],
  [token("ink-soft"), token("selected"), TEXT],
  ...["primary", "danger", "ok", "warn"].map((name) => [token("ink"), tint(name, 16), TEXT]),
  [token("line-strong"), token("surface"), OUTLINE],
  [token("line-strong"), token("ground"), OUTLINE],
  [token("focus"), token("surface"), OUTLINE],
  [token("focus"), token("ground"), OUTLINE],
];

let browser;
before(async () => (browser = await chromium.launch()));
after(() => browser.close());

for (const scheme of ["light", "dark"]) {
  test(`contrast at every hue, ${scheme}`, async () => {
    const files = ["packages/tokens/tokens.css", "packages/react/src/styles/sections-3.css"];
    const css = (await Promise.all(files.map((file) => readFile(join(repoRoot, file), "utf8")))).join("\n");
    const page = await browser.newPage();
    await page.setContent(`<!doctype html><style>${css}</style><div class="pz" data-scheme="${scheme}"><div class="pz-cta"><i></i></div></div>`);
    const failures = await page.evaluate(
      ({ pairs, step }) => {
        const scope = document.querySelector(".pz");
        const probe = document.querySelector("i");
        const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
        const luminance = (colour) => {
          probe.style.color = "";
          probe.style.color = colour;
          context.fillStyle = getComputedStyle(probe).color;
          context.fillRect(0, 0, 1, 1);
          const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map((channel) => {
            const value = channel / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
        };
        const found = [];
        for (let hue = 0; hue < 360; hue += step) {
          scope.style.setProperty("--pz-hue", hue);
          for (const [front, back, least] of pairs) {
            const [dim, bright] = [luminance(front), luminance(back)].sort((a, b) => a - b);
            const ratio = (bright + 0.05) / (dim + 0.05);
            if (ratio < least) found.push(`hue ${hue}: ${front} on ${back} is ${ratio.toFixed(2)}, needs ${least}`);
          }
        }
        return found;
      },
      { pairs: PAIRS, step: HUE_STEP },
    );
    await page.close();
    assert.deepEqual(failures, []);
  });
}
