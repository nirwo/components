// Refraction, HuePicker and SchemeToggle must behave the same in every build. The demo pages have
// to be built first: npm run build:demos.
import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";

import { chromium } from "playwright";

import { repoRoot, serveGallery, serveStatic } from "./servers.mjs";

const packages = join(repoRoot, "packages");
const BUILDS = [
  { name: "React", serve: serveGallery, path: "/prism" },
  { name: "Material UI", serve: () => serveStatic(join(packages, "mui/demo/dist")), path: "/" },
  { name: "Vue", serve: () => serveStatic(join(packages, "vue/demo/dist")), path: "/#/motion-light" },
  { name: "Astro", serve: () => serveStatic(join(packages, "astro/demo/dist")), path: "/motion-light/" },
  { name: "HTML", serve: () => serveStatic(repoRoot), path: "/packages/html/demo/motion-light.html" },
  { name: "Custom elements", serve: () => serveStatic(repoRoot), path: "/packages/elements/demo/motion-light.html" },
];
// The runners have no graphics card, so WebGL is drawn in software. The kit leaves the light off
// there, so the tests that need it say there is a card.
const WEBGL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

const claimGraphicsCard = () => {
  const { getParameter } = WebGL2RenderingContext.prototype;
  const UNMASKED_RENDERER = 0x9246;
  WebGL2RenderingContext.prototype.getParameter = function (name) {
    return name === UNMASKED_RENDERER ? "Test graphics card" : getParameter.call(this, name);
  };
};
const noteRendererCheck = () => {
  const { getParameter } = WebGL2RenderingContext.prototype;
  WebGL2RenderingContext.prototype.getParameter = function (name) {
    window.rendererChecked = true;
    return getParameter.call(this, name);
  };
};

let browser;
before(async () => (browser = await chromium.launch({ args: WEBGL })));
after(() => browser.close());

for (const build of BUILDS) {
  describe(build.name, () => {
    let server;
    before(async () => (server = await build.serve()));
    after(() => server.close());

    async function open(options = {}, prepare = claimGraphicsCard) {
      const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, ...options });
      page.setDefaultTimeout(15_000);
      const problems = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      await page.addInitScript(prepare);
      await page.goto(server.url + build.path, { waitUntil: "load" });
      return { page, problems };
    }

    test("HuePicker and SchemeToggle change their own scope, by pointer and keyboard", async () => {
      const { page, problems } = await open();
      const scope = page.locator(".pz:has(.pz-hues):has(.pz-scheme)").last();
      const hue = () => scope.evaluate((element) => getComputedStyle(element).getPropertyValue("--pz-hue").trim());
      const waitForHue = (wanted) =>
        page.waitForFunction(
          ([element, value]) => getComputedStyle(element).getPropertyValue("--pz-hue").trim() === value,
          [handle, wanted],
        );
      const handle = await scope.elementHandle();
      await scope.scrollIntoViewIfNeeded();
      assert.equal(await hue(), "265");
      assert.ok(await scope.getByRole("radio", { name: "Cobalt" }).isChecked());

      await scope.getByRole("radio", { name: "Fern" }).click();
      await waitForHue("150");
      assert.ok(await scope.getByRole("radio", { name: "Fern" }).isChecked());
      await page.waitForFunction(() => !document.documentElement.hasAttribute("data-pz-iris"));

      await page.keyboard.press("ArrowRight");
      await waitForHue("215");
      assert.ok(await scope.getByRole("radio", { name: "Lagoon" }).isChecked());
      await page.waitForFunction(() => !document.documentElement.hasAttribute("data-pz-iris"));

      const toggle = scope.getByRole("button", { name: "Dark mode" });
      const isPressed = (wanted) =>
        page.waitForFunction(([button, value]) => button.getAttribute("aria-pressed") === value, [toggleHandle, wanted]);
      const toggleHandle = await toggle.elementHandle();
      assert.equal(await toggle.getAttribute("aria-pressed"), "false");
      await toggle.click();
      await isPressed("true");
      assert.equal(await scope.evaluate((element) => getComputedStyle(element).colorScheme), "dark");
      await page.waitForFunction(() => !document.documentElement.hasAttribute("data-pz-iris"));
      await toggle.press("Enter");
      await isPressed("false");
      assert.equal(await hue(), "215", "the hue survives a change of scheme");
      assert.deepEqual(problems, []);
      await page.close();
    });

    test("Refraction lights up and can be paused", async () => {
      const { page, problems } = await open();
      const refraction = page.getByRole("figure", { name: "What one recording turns into" });
      await refraction.scrollIntoViewIfNeeded();
      await refraction.and(page.locator("[data-live]")).waitFor();
      assert.equal(await refraction.getByRole("listitem").count(), 5);
      await refraction.getByRole("button", { name: "Pause light" }).click();
      await refraction.getByRole("button", { name: "Play light" }).click();
      await refraction.getByRole("button", { name: "Pause light" }).waitFor();
      assert.deepEqual(problems, []);
      await page.close();
    });

    test("Refraction keeps the still drawing when WebGL has no graphics card", async () => {
      const { page, problems } = await open({}, noteRendererCheck);
      const refraction = page.getByRole("figure", { name: "What one recording turns into" });
      await refraction.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => window.rendererChecked);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      assert.equal(await page.locator(".pz-refraction[data-live]").count(), 0);
      assert.ok(await refraction.locator(".pz-refraction__prism").isVisible());
      assert.equal(await refraction.getByRole("button").count(), 0, "nothing moves, so there is nothing to pause");
      assert.deepEqual(problems, []);
      await page.close();
    });

    test("Refraction stands still under reduced motion, and is drawn without WebGL", async () => {
      const calm = await open({ reducedMotion: "reduce" });
      const still = calm.page.getByRole("figure", { name: "What one recording turns into" });
      await still.scrollIntoViewIfNeeded();
      await still.and(calm.page.locator("[data-live]")).waitFor();
      assert.equal(await still.getByRole("button").count(), 0, "nothing moves, so there is nothing to pause");
      const ribbon = (figure) =>
        figure.locator(".pz-refraction__band").first().evaluate((band) => getComputedStyle(band, "::before").visibility);
      // The kit shortens transitions under reduced motion rather than removing them, so the drawing
      // goes a frame after the light arrives.
      await calm.page.waitForFunction(
        (band) => getComputedStyle(band, "::before").visibility === "hidden",
        await still.locator(".pz-refraction__band").first().elementHandle(),
      );
      await calm.page.close();

      const bare = await open({ reducedMotion: "reduce" }, () => {
        HTMLCanvasElement.prototype.getContext = () => null;
      });
      const drawn = bare.page.getByRole("figure", { name: "What one recording turns into" });
      await drawn.scrollIntoViewIfNeeded();
      assert.ok(await drawn.locator(".pz-refraction__prism").isVisible());
      assert.equal(await ribbon(drawn), "visible");
      assert.deepEqual(bare.problems, []);
      await bare.page.close();
    });
  });
}
