// Charts and lists start hidden and play in when they are first seen, so the thing to prove is that
// they always do: a missed entrance would leave a component blank.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { after, before, test } from "node:test";

import { chromium } from "playwright";

import { repoRoot } from "./servers.mjs";

const BAR = `<figure class="pz-bars"><div class="pz-bars__plot" style="height: 200px">
  <div class="pz-bars__col"><span class="pz-bars__bar" style="--pz-v: 1"></span></div></div></figure>
  <ol class="pz-timeline"><li class="pz-timeline__item">First</li></ol>`;
const ENTRANCE_MS = 1300;

const PLACES = {
  "a page too short to scroll": { html: BAR },
  "a box that hides its overflow": { html: `<div style="overflow: hidden">${BAR}</div>` },
  "a scrolling panel": { html: `<div style="overflow: auto; height: 300px">${BAR}</div>` },
  "something opened later": {
    html: `<div id="late" style="display: none">${BAR}</div>`,
    act: () => (document.getElementById("late").style.display = "block"),
  },
  "a place reached by one long jump": {
    html: `<div style="height: 3000px"></div>${BAR}<div style="height: 3000px"></div>`,
    act: () => document.querySelector(".pz-bars").scrollIntoView({ block: "center" }),
  },
};

let browser;
let css;
before(async () => {
  [browser, css] = await Promise.all([chromium.launch(), readFile(join(repoRoot, "prebuilt/prism.css"), "utf8")]);
});
after(() => browser.close());

async function open(html, options) {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, ...options });
  await page.setContent(`<!doctype html><style>${css}</style><div class="pz">${html}</div>`);
  return page;
}
const look = (page) =>
  page.evaluate(() => ({
    bar: getComputedStyle(document.querySelector(".pz-bars__bar")).scale,
    row: getComputedStyle(document.querySelector(".pz-timeline__item")).opacity,
  }));
const SHOWN = { bar: "none", row: "1" };

test("entrances finish wherever the component is", async () => {
  await Promise.all(
    Object.entries(PLACES).map(async ([place, { html, act }]) => {
      const page = await open(html);
      if (act) await page.evaluate(act);
      await page.waitForTimeout(ENTRANCE_MS);
      assert.deepEqual(await look(page), SHOWN, place);
      await page.close();
    }),
  );
});

test("nothing waits when motion is reduced or the page is printed", async () => {
  const below = PLACES["a place reached by one long jump"].html;
  const calm = await open(below, { reducedMotion: "reduce" });
  assert.deepEqual(await look(calm), SHOWN);
  const paper = await open(below);
  await paper.emulateMedia({ media: "print" });
  assert.deepEqual(await look(paper), SHOWN);
});
