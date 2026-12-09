#!/usr/bin/env node
// Copies the files the Go build of Prism embeds into packages/go/prism/assets:
//   prism.css   from prebuilt/prism.css (tokens and every component style in one file)
//   js/*.js     from packages/html/src (the dependency-free behaviours, served as ES modules)
//   recipes/    from packages/html/recipes (the markup of every component, for prism.Recipe)
// Usage: node tools/build-go.mjs            write the copies
//        node tools/build-go.mjs --check    exit 1 if a copy is missing, stale or extra
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const assets = join(repoRoot, "packages", "go", "prism", "assets");

/** @returns {Map<string, string>} target path (relative to assets) -> contents */
function expected() {
  const files = new Map();
  files.set("prism.css", readFileSync(join(repoRoot, "prebuilt", "prism.css"), "utf8"));
  for (const [from, to, ext] of [
    [join(repoRoot, "packages", "html", "src"), "js", ".js"],
    [join(repoRoot, "packages", "html", "recipes"), "recipes", ".html"],
  ]) {
    for (const name of readdirSync(from).sort()) {
      if (name.endsWith(ext)) files.set(`${to}/${name}`, readFileSync(join(from, name), "utf8"));
    }
  }
  return files;
}

/** @returns {string[]} every file under assets, relative */
function existing() {
  if (!existsSync(assets)) return [];
  const out = [];
  for (const entry of readdirSync(assets, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) out.push(join(entry.parentPath ?? entry.path, entry.name).slice(assets.length + 1).split("\\").join("/"));
  }
  return out;
}

const want = expected();

if (process.argv.includes("--check")) {
  const problems = [];
  for (const [rel, contents] of want) {
    const path = join(assets, rel);
    if (!existsSync(path)) problems.push(`missing ${rel}`);
    else if (readFileSync(path, "utf8") !== contents) problems.push(`stale ${rel}`);
  }
  for (const rel of existing()) if (!want.has(rel)) problems.push(`extra ${rel}`);
  if (problems.length) {
    console.error(`packages/go/prism/assets is out of date (${problems.slice(0, 5).join(", ")}${problems.length > 5 ? ", ..." : ""}). Run: node tools/build-go.mjs`);
    process.exit(1);
  }
  console.log("packages/go/prism/assets is up to date.");
} else {
  rmSync(assets, { recursive: true, force: true });
  for (const [rel, contents] of want) {
    const path = join(assets, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
  }
  console.log(`packages/go/prism/assets written (${want.size} files).`);
}
