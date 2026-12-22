// Every gallery page, in light and dark: no accessibility violations, no errors, and nothing wider
// than a phone screen. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { after, before, test } from "node:test";

import { chromium } from "playwright";

import { repoRoot, serveGallery } from "./servers.mjs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const catalog = await readFile(join(repoRoot, "lib/catalog.ts"), "utf8");
const paths = ["/", "/prism", ...[...catalog.matchAll(/slug: "([^"]+)"/g)].map((match) => `/components/${match[1]}`)];
const PHONE = { width: 360, height: 800 };
const DESKTOP = { width: 1280, height: 900 };

let browser;
let server;
before(async () => ([browser, server] = await Promise.all([chromium.launch(), serveGallery()])));
after(async () => {
  await browser.close();
  server.close();
});

async function openPage(path, theme, viewport) {
  const page = await browser.newPage({ colorScheme: theme, reducedMotion: "reduce", viewport });
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
  await page.goto(server.url + path, { waitUntil: "load" });
  return { page, problems };
}

/** Entrance animations fade text in, which reads as low contrast, so jump each one to its end. */
async function settle(page) {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      const isFinite = Number.isFinite(animation.effect?.getComputedTiming().endTime);
      if (animation.timeline === document.timeline && isFinite) animation.finish();
    }
  });
}

async function audit(page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      resultTypes: ["violations"],
      // RotatingWords draws its phrases aria-hidden on a pause button, and reads them out beside it.
      rules: { "label-content-name-mismatch": { enabled: false } },
    });
    return violations.flatMap(({ id, nodes }) => nodes.map((node) => `${id}: ${node.target.join(" ")}`));
  });
}

for (const theme of ["light", "dark"]) {
  test(`accessibility, ${theme}`, { concurrency: 4 }, async (t) => {
    await Promise.all(
      paths.map((path) =>
        t.test(path, async () => {
          const { page, problems } = await openPage(path, theme, DESKTOP);
          try {
            await settle(page);
            assert.deepEqual(await audit(page), []);
            assert.deepEqual(problems, []);
          } finally {
            await page.close();
          }
        }),
      ),
    );
  });
}

test("phone width", { concurrency: 4 }, async (t) => {
  await Promise.all(
    paths.map((path) =>
      t.test(path, async () => {
        const { page } = await openPage(path, "light", PHONE);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${overflow}px wider than the screen`);
        await page.close();
      }),
    ),
  );
});

test("a saved dark theme is set before the first paint", async () => {
  const context = await browser.newContext({ colorScheme: "light" });
  await context.addInitScript(() => localStorage.setItem("cairn.theme.v1", "dark"));
  const page = await context.newPage();
  // Without the framework's scripts, only the inline one can have set the class.
  await page.route("**/*.js", (route) => route.abort());
  await page.goto(server.url, { waitUntil: "domcontentloaded" });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains("dark")));
  await context.close();
});
