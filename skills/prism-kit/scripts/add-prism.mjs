#!/usr/bin/env node
// Copies the Prism source into a project so it deploys anywhere, with no link back to this repo.
// Usage: node add-prism.mjs <target-dir> [--update]
//   <target-dir>  e.g. /path/to/site/src/prism (created if missing)
//   --update      overwrite an existing copy with the current kit
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [targetArg, flag] = process.argv.slice(2);
if (!targetArg) {
  console.error("Usage: node add-prism.mjs <target-dir> [--update]");
  process.exit(1);
}

// This file lives at <repo>/skills/prism-kit/scripts, also when the skill is reached through a symlink.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const componentSource = join(repoRoot, "packages", "react", "src");
const tokensFile = join(repoRoot, "packages", "tokens", "tokens.css");
const target = resolve(targetArg);

if (!existsSync(componentSource) || !existsSync(tokensFile)) {
  console.error(`Prism source not found under ${repoRoot}. Has the repository moved?`);
  process.exit(1);
}

const hasExistingCopy = existsSync(target) && readdirSync(target).length > 0;
if (hasExistingCopy && flag !== "--update") {
  console.error(`${target} is not empty. Pass --update to overwrite it with the current kit.`);
  process.exit(1);
}

mkdirSync(target, { recursive: true });
cpSync(componentSource, target, { recursive: true });
cpSync(tokensFile, join(target, "tokens.css"));

console.log(`Prism copied to ${target}`);
console.log("Import once, in the root layout or entry file:");
console.log(`  import "<path>/tokens.css";`);
console.log(`  import "<path>/styles/index.css";`);
console.log(`Then: import { PrismScope, Button } from "<path>";`);
