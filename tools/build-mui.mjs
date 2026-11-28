#!/usr/bin/env node
// Builds the shared part of packages/mui/src from packages/react/src.
// The MUI build has two kinds of file:
//   - its own, written on Material UI (listed in OWN below), and
//   - components with no Material UI counterpart (sections, motion, monitoring, charts), copied
//     from the React build. They render the kit's own markup, and the copies import the MUI
//     versions of Button, Surface, Badge and the rest, because those files have the same names.
// Usage: node tools/build-mui.mjs            write the copies
//        node tools/build-mui.mjs --check    exit 1 if a copy is stale, missing or left over
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(repoRoot, "packages", "react", "src");
const target = join(repoRoot, "packages", "mui", "src");

/** Files written for Material UI by hand. Everything else in packages/react/src is copied. */
const OWN = new Set([
  "index.ts",
  "theme.ts",
  "parts.tsx",
  "cx.ts",
  "PrismScope.tsx",
  // Core
  "Button.tsx",
  "Surface.tsx",
  "SpotlightSurface.tsx",
  "Badge.tsx",
  "Field.tsx",
  "Toggle.tsx",
  "Segmented.tsx",
  "Slider.tsx",
  "Meter.tsx",
  "Dialog.tsx",
  "Spinner.tsx",
  "AvatarStack.tsx",
  "PromptBox.tsx",
  "CommandPalette.tsx",
  // Navigation
  "Tabs.tsx",
  "Accordion.tsx",
  "Breadcrumbs.tsx",
  "Pagination.tsx",
  "Stepper.tsx",
  "Menu.tsx",
  "Tooltip.tsx",
  // Forms
  "Select.tsx",
  "Textarea.tsx",
  "RadioCards.tsx",
  "NumberStepper.tsx",
  "Rating.tsx",
  "SearchField.tsx",
  "PasswordField.tsx",
  "TagInput.tsx",
  // Overlays and feedback
  "Alert.tsx",
  "Banner.tsx",
  "Drawer.tsx",
  "Popover.tsx",
  "Skeleton.tsx",
  "ProgressRing.tsx",
  "Toast.tsx",
  // Data display
  "DataTable.tsx",
  "Tag.tsx",
]);

/** React-only folders that the MUI build does not take. */
const SKIPPED_DIRS = new Set(["styles"]);

const header = (path) =>
  `// Copied from packages/react/src/${path} by tools/build-mui.mjs. Edit the React file, then run the tool.\n`;

function walk(dir, base = dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = relative(base, full);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(rel)) files.push(...walk(full, base));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(rel.split("\\").join("/"));
    }
  }
  return files;
}

function expected() {
  const files = new Map();
  for (const path of walk(source)) {
    if (OWN.has(path)) continue;
    files.set(path, header(path) + readFileSync(join(source, path), "utf8"));
  }
  return files;
}

/** Every export line of the React index must also be in the MUI index, so no component goes missing. */
function missingExports() {
  const reactIndex = readFileSync(join(source, "index.ts"), "utf8").split("\n").filter((line) => line.startsWith("export"));
  const muiIndex = new Set(readFileSync(join(target, "index.ts"), "utf8").split("\n"));
  return reactIndex.filter((line) => !muiIndex.has(line));
}

const files = expected();
const present = walk(target);
const leftovers = present.filter((path) => !OWN.has(path) && !files.has(path));
const missingOwn = [...OWN].filter((path) => !existsSync(join(target, path)));

if (process.argv.includes("--check")) {
  const stale = [...files].filter(([path, content]) => !existsSync(join(target, path)) || readFileSync(join(target, path), "utf8") !== content).map(([path]) => path);
  const problems = [
    ...stale.map((path) => `stale copy: ${path}`),
    ...leftovers.map((path) => `left over: ${path}`),
    ...missingOwn.map((path) => `missing MUI file: ${path}`),
    ...missingExports().map((line) => `MUI index lacks: ${line}`),
  ];
  if (problems.length) {
    console.error(`packages/mui/src is out of date. Run: node tools/build-mui.mjs\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log("packages/mui/src is up to date.");
} else {
  for (const [path, content] of files) {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(join(target, path), content);
  }
  for (const path of leftovers) rmSync(join(target, path));
  for (const path of missingExports()) console.warn(`MUI index lacks: ${path}`);
  console.log(`packages/mui/src: ${files.size} files copied from the React build, ${OWN.size} of its own.`);
}
