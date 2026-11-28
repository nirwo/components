#!/usr/bin/env node
// Pins the kit that the installed plugin downloads to one commit and the SHA-256 of that commit's
// GitHub archive. The plugin directory refuses a set-up step that fetches code without both.
// Usage: node tools/pin-kit.mjs <full commit sha>   (the commit must already be on GitHub)
// It downloads the archive, hashes it, and replaces the old pin everywhere it is written.
// Then run node tools/build-plugin.mjs and commit.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILES = ["skills/nir-kit/SKILL.md", "plugins/nir-kit/README.md", "plugins/nir-kit/PRIVACY.md", "docs/install.md"];
const ARCHIVE = (sha) => `https://github.com/nirwo/components/archive/${sha}.tar.gz`;

const next = process.argv[2];
if (!/^[0-9a-f]{40}$/.test(next ?? "")) {
  console.error("Give the full 40-character commit sha.");
  process.exit(1);
}

const skill = readFileSync(join(repoRoot, FILES[0]), "utf8");
const oldSha = skill.match(/archive\/([0-9a-f]{40})\.tar\.gz/)?.[1];
const oldSum = skill.match(/echo "([0-9a-f]{64}) {2}/)?.[1];
if (!oldSha || !oldSum) {
  console.error("Could not find the current pin in SKILL.md.");
  process.exit(1);
}

const response = await fetch(ARCHIVE(next));
if (!response.ok) {
  console.error(`Download failed: ${response.status} ${ARCHIVE(next)}`);
  process.exit(1);
}
const sum = createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex");

for (const file of FILES) {
  const path = join(repoRoot, file);
  const before = readFileSync(path, "utf8");
  const after = before
    .replaceAll(oldSha, next)
    .replaceAll(oldSum, sum)
    .replaceAll(oldSha.slice(0, 7), next.slice(0, 7));
  if (after !== before) writeFileSync(path, after);
}
console.log(`Pinned ${next.slice(0, 7)} with SHA-256 ${sum}. Now run: node tools/build-plugin.mjs`);
