#!/usr/bin/env node
// Builds plugins/nir-kit from skills/nir-kit: the copy submitted to the Claude plugin directory.
// The directory accepts only Markdown, JSON and images from this repository, so the plugin holds
// the skill's instructions and references; the skill fetches the kit itself (see "Find the kit").
// Usage: node tools/build-plugin.mjs            write the files
//        node tools/build-plugin.mjs --check    exit 1 if the committed copy is out of date
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillSource = join(repoRoot, "skills", "nir-kit");
const pluginRoot = join(repoRoot, "plugins", "nir-kit");
const skillTarget = join(pluginRoot, "skills", "nir-kit");
const ALLOWED_EXTENSION = ".md";

/** Every generated file, as a path under plugins/nir-kit mapped to the content it must have. */
function expectedFiles() {
  const files = new Map();
  files.set("LICENSE", readFileSync(join(repoRoot, "LICENSE"), "utf8"));
  files.set("skills/nir-kit/SKILL.md", readFileSync(join(skillSource, "SKILL.md"), "utf8"));
  const references = readdirSync(join(skillSource, "references")).filter((file) => file.endsWith(ALLOWED_EXTENSION));
  for (const file of references) {
    files.set(`skills/nir-kit/references/${file}`, readFileSync(join(skillSource, "references", file), "utf8"));
  }
  return files;
}

/** Paths under the generated skill folder that exist now, to catch a reference that was deleted at the source. */
function existingSkillFiles() {
  if (!existsSync(skillTarget)) return [];
  const top = readdirSync(skillTarget, { withFileTypes: true }).filter((entry) => entry.isFile());
  const referencesDir = join(skillTarget, "references");
  const references = existsSync(referencesDir) ? readdirSync(referencesDir) : [];
  return [
    ...top.map((entry) => `skills/nir-kit/${entry.name}`),
    ...references.map((file) => `skills/nir-kit/references/${file}`),
  ];
}

function findStale(files) {
  const stale = [];
  for (const [path, content] of files) {
    const target = join(pluginRoot, path);
    if (!existsSync(target) || readFileSync(target, "utf8") !== content) stale.push(path);
  }
  const extra = existingSkillFiles().filter((path) => !files.has(path));
  return [...stale, ...extra];
}

function write(files) {
  // Only the generated skill copy is replaced; plugin.json, the icon and the README are kept by hand.
  if (existsSync(skillTarget)) rmSync(skillTarget, { recursive: true });
  for (const [path, content] of files) {
    const target = join(pluginRoot, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

const files = expectedFiles();

if (process.argv.includes("--check")) {
  const stale = findStale(files);
  if (stale.length > 0) {
    console.error(`plugins/nir-kit is out of date (${stale.join(", ")}). Run: node tools/build-plugin.mjs`);
    process.exit(1);
  }
  console.log("plugins/nir-kit is up to date.");
} else {
  write(files);
  console.log(`plugins/nir-kit: ${files.size} files written.`);
}
