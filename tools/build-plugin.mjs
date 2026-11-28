#!/usr/bin/env node
// Builds plugins/nir-kit from skills/nir-kit: the copy submitted to the Claude plugin directory.
// The directory accepts only Markdown, JSON and images from this repository, so the plugin holds
// the skill's instructions and references; the skill fetches the kit itself (see "Find the kit").
// Usage: node tools/build-plugin.mjs
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillSource = join(repoRoot, "skills", "nir-kit");
const pluginRoot = join(repoRoot, "plugins", "nir-kit");
const skillTarget = join(pluginRoot, "skills", "nir-kit");
const ALLOWED_EXTENSION = ".md";

// Only the generated skill copy is replaced; plugin.json, the icon and the README are kept by hand.
if (existsSync(skillTarget)) rmSync(skillTarget, { recursive: true });
mkdirSync(join(skillTarget, "references"), { recursive: true });

cpSync(join(skillSource, "SKILL.md"), join(skillTarget, "SKILL.md"));
const references = readdirSync(join(skillSource, "references")).filter((file) => file.endsWith(ALLOWED_EXTENSION));
for (const file of references) {
  cpSync(join(skillSource, "references", file), join(skillTarget, "references", file));
}
cpSync(join(repoRoot, "LICENSE"), join(pluginRoot, "LICENSE"));

console.log(`plugins/nir-kit: SKILL.md and ${references.length} references copied.`);
