// Writes tests/palette.fixture.json: the colours a browser paints for Prism's tokens at several hues,
// read from the real packages/tokens/tokens.css in Chromium. The Pester tests check that
// Get-PzPalette (Prism.psm1) matches them, so the PowerShell build can't drift from the web build.
//
//   node packages/powershell/tools/palette-fixture.mjs           write the fixture
//   node packages/powershell/tools/palette-fixture.mjs --check   exit 1 if it is stale
//
// Needs Playwright with Chromium.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const tokensCss = readFileSync(join(here, "../../tokens/tokens.css"), "utf8");
const out = join(here, "../tests/palette.fixture.json");
const { chromium } = createRequire(import.meta.url)("playwright");

const hues = [0, 25, 90, 145, 200, 265, 300];
// Palette key -> CSS colour expression, evaluated inside a .pz scope.
const exprs = {
  Ground: "var(--pz-ground)",
  Surface: "var(--pz-surface)",
  Sunken: "var(--pz-sunken)",
  Raised: "var(--pz-raised)",
  Line: "var(--pz-line)",
  LineStrong: "var(--pz-line-strong)",
  Ink: "var(--pz-ink)",
  InkSoft: "var(--pz-ink-soft)",
  Primary: "var(--pz-primary)",
  OnPrimary: "var(--pz-on-primary)",
  Selected: "var(--pz-selected)",
  OnSelected: "var(--pz-on-selected)",
  Spark: "var(--pz-spark)",
  OnSpark: "var(--pz-on-spark)",
  Knob: "var(--pz-knob)",
  Danger: "var(--pz-danger)",
  OnDanger: "var(--pz-on-danger)",
  Ok: "var(--pz-ok)",
  Warn: "var(--pz-warn)",
  PrimarySoft: "color-mix(in oklab, var(--pz-primary) 16%, var(--pz-surface))",
  DangerSoft: "color-mix(in oklab, var(--pz-danger) 16%, var(--pz-surface))",
  OkSoft: "color-mix(in oklab, var(--pz-ok) 16%, var(--pz-surface))",
  WarnSoft: "color-mix(in oklab, var(--pz-warn) 16%, var(--pz-surface))",
  Highlight: "var(--pz-highlight)",
};

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<!doctype html><style>${tokensCss}</style><div class="pz" id="scope"><i id="probe"></i></div>`);
const fixture = {};
for (const scheme of ["Light", "Dark"]) {
  for (const hue of hues) {
    fixture[`${scheme}-${hue}`] = await page.evaluate(
      ({ exprs, hue, scheme }) => {
        const scope = document.getElementById("scope");
        const probe = document.getElementById("probe");
        scope.dataset.scheme = scheme.toLowerCase();
        scope.style.setProperty("--pz-hue", String(hue));
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const hex = (n) => n.toString(16).padStart(2, "0").toUpperCase();
        const result = {};
        for (const [key, expr] of Object.entries(exprs)) {
          probe.style.color = expr;
          const computed = getComputedStyle(probe).color;
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = computed;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
          result[key] = a === 255 ? `#${hex(r)}${hex(g)}${hex(b)}` : `#${hex(a)}${hex(r)}${hex(g)}${hex(b)}`;
        }
        return result;
      },
      { exprs, hue, scheme },
    );
  }
}
await browser.close();

const text = JSON.stringify(fixture, null, 2) + "\n";
if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(out, "utf8");
  } catch {}
  if (current !== text) {
    console.error("packages/powershell/tests/palette.fixture.json is stale. Run: node packages/powershell/tools/palette-fixture.mjs");
    process.exit(1);
  }
  console.log("palette fixture is current");
} else {
  writeFileSync(out, text);
  console.log(`wrote ${out}`);
}
