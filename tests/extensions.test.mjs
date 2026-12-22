// Combobox, DatePicker, TreeView and KanbanBoard must behave the same in every build, so one set
// of checks runs against each. The demo pages have to be built first: npm run build:demos.
import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";

import { chromium } from "playwright";

import { repoRoot, serveGallery, serveStatic } from "./servers.mjs";

const packages = join(repoRoot, "packages");
const BUILDS = [
  { name: "React", serve: serveGallery, path: "/prism" },
  { name: "Material UI", serve: () => serveStatic(join(packages, "mui/demo/dist")), path: "/" },
  { name: "Vue", serve: () => serveStatic(join(packages, "vue/demo/dist")), path: "/#/extensions" },
  { name: "Astro", serve: () => serveStatic(join(packages, "astro/demo/dist")), path: "/extensions/" },
  { name: "HTML", serve: () => serveStatic(repoRoot), path: "/packages/html/demo/extensions.html" },
  { name: "Custom elements", serve: () => serveStatic(repoRoot), path: "/packages/elements/demo/extensions.html" },
];

let browser;
before(async () => (browser = await chromium.launch()));
after(() => browser.close());

for (const build of BUILDS) {
  describe(build.name, () => {
    let server;
    let page;
    const problems = [];

    before(async () => {
      server = await build.serve();
      page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
      page.setDefaultTimeout(10_000);
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    });
    after(async () => {
      await page.close();
      server.close();
    });

    /** A fresh page, with the component found by class and accessible name. */
    async function open(selector) {
      await page.goto("about:blank");
      await page.goto(server.url + build.path, { waitUntil: "networkidle" });
      const component = page.locator(selector).first();
      await component.scrollIntoViewIfNeeded();
      return component;
    }
    const focusedLabel = () =>
      page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.className ?? "");
    const waitForFocus = async (label) => {
      await page
        .waitForFunction((wanted) => document.activeElement?.getAttribute("aria-label") === wanted, label, { timeout: 2000 })
        .catch(async () => assert.equal(await focusedLabel(), label));
    };

    test("Combobox filters, skips options that cannot be chosen, and reopens on click", async () => {
      const combobox = await open(".pz-combobox");
      const input = combobox.getByRole("combobox");
      const options = combobox.locator('[role="option"]:visible');
      const active = combobox.locator("[data-active] .pz-combobox__opt-label");

      await input.click();
      assert.equal(await options.count(), 5);
      assert.equal(await active.innerText(), "Amara Okafor");

      await page.keyboard.press("End");
      assert.equal(await active.innerText(), "Ren Takahashi", "End skips the disabled last option");
      const isInView = await active.evaluate((label) => {
        const list = label.closest('[role="listbox"]').getBoundingClientRect();
        const box = label.getBoundingClientRect();
        return box.top >= list.top && box.bottom <= list.bottom;
      });
      assert.ok(isInView, "the active option is scrolled into view");
      await page.keyboard.press("ArrowDown");
      assert.equal(await active.innerText(), "Amara Okafor", "arrows wrap past the disabled option");

      await input.fill("stock");
      assert.equal(await options.count(), 1);
      await page.keyboard.press("Enter");
      assert.equal(await input.inputValue(), "Jonas Lindqvist");
      assert.equal(await options.count(), 0);

      await input.click();
      assert.equal(await options.count(), 5, "a click reopens the list while the field still has focus");
      assert.equal(await active.innerText(), "Jonas Lindqvist");

      await input.fill("zzz");
      assert.ok(await combobox.locator(".pz-combobox__empty").isVisible());
      await page.keyboard.press("Escape");
      assert.equal(await input.inputValue(), "Jonas Lindqvist", "text that was not chosen is dropped");
    });

    test("DatePicker moves by day, week and month with the keyboard and stays in bounds", async () => {
      const picker = await open(".pz-datepicker");
      const trigger = picker.locator(".pz-datepicker__trigger");
      const panel = picker.locator(".pz-datepicker__panel");
      assert.equal(await picker.getByRole("button", { name: "Publish date Dec 10, 2026" }).count(), 1);

      await trigger.focus();
      await page.keyboard.press("Enter");
      await waitForFocus("Dec 10, 2026");
      const steps = [
        ["ArrowRight", "Dec 11, 2026"],
        ["ArrowDown", "Dec 18, 2026"],
        ["Home", "Dec 13, 2026"],
        ["End", "Dec 19, 2026"],
        ["PageDown", "Jan 19, 2027"],
        ["ArrowDown", "Jan 20, 2027"],
        ["Shift+PageUp", "Dec 3, 2026"],
      ];
      for (const [key, day] of steps) {
        await page.keyboard.press(key);
        await waitForFocus(day);
      }
      assert.equal(await panel.locator('.pz-datepicker__day[tabindex="0"]').count(), 1);
      assert.equal(await panel.getByRole("button", { name: "Previous month" }).getAttribute("aria-disabled"), "true");
      assert.equal(await panel.getByRole("row").first().getByRole("gridcell").count(), 7);

      await page.keyboard.press("Enter");
      assert.equal(await panel.count() === 0 || !(await panel.isVisible()), true);
      assert.match(await trigger.innerText(), /Dec 3, 2026/);
      assert.ok(await trigger.evaluate((element) => element === document.activeElement), "focus returns to the field");

      await page.keyboard.press("Enter");
      await waitForFocus("Dec 3, 2026");
      await panel.getByRole("button", { name: "Next month" }).click();
      assert.equal(await panel.locator(".pz-datepicker__month").innerText(), "January 2027");
      await page.keyboard.press("Escape");
      assert.ok(await trigger.evaluate((element) => element === document.activeElement));
    });

    test("TreeView hides a closed branch and keeps one item in the tab order", async () => {
      const tree = await open(".pz-tree");
      const items = tree.locator('[role="treeitem"]:visible');
      const root = items.first();
      const shown = await items.count();
      await root.focus();
      await page.keyboard.press("ArrowLeft");
      await page.waitForFunction(() => document.activeElement?.getAttribute("aria-expanded") === "false");
      assert.ok((await items.count()) < shown, "closing the branch hides its items");
      assert.equal(await tree.locator('[role="treeitem"][tabindex="0"]:visible').count(), 1);
      await page.keyboard.press("ArrowRight");
      await page.waitForFunction(() => document.activeElement?.getAttribute("aria-expanded") === "true");
      assert.equal(await items.count(), shown);
    });

    test("KanbanBoard keeps focus on the card that moved", async () => {
      const board = await open(".pz-kanban");
      const columns = board.locator(".pz-kanban__col");
      const move = (direction) => `Move Level guest track for Ep 49 ${direction}`;
      const inColumn = (index) => columns.nth(index).getByText("Level guest track for Ep 49").count();

      await board.getByRole("button", { name: move("right") }).focus();
      await page.keyboard.press("Enter");
      await waitForFocus(move("right"));
      assert.equal(await inColumn(1), 1);
      await page.keyboard.press("Enter");
      await waitForFocus(move("left"));
      assert.equal(await inColumn(2), 1);
      assert.match(await columns.nth(2).getAttribute("aria-label"), /^Scheduled, 2 cards$/);
      assert.equal(await board.locator(".pz-sr[aria-live]").textContent(), "Moved Level guest track for Ep 49 to Scheduled");
    });

    test("nothing was logged as an error", () => assert.deepEqual(problems, []));
  });
}
