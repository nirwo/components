#!/usr/bin/env node
// The light behind Refraction and the circular change of look are written once, free of any
// framework, in packages/react/src/motion. This copies them to the builds that ship on their own:
//   packages/vue/src/lib    the TypeScript as it is
//   packages/html/src       the same as JavaScript (custom elements, Astro and Go use this one)
// Usage: node tools/build-light.mjs            write the copies
//        node tools/build-light.mjs --check    exit 1 if a copy is missing or stale
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILES = [
  { source: "prismLightShader", kebab: "prism-light-shader" },
  { source: "prismLight", kebab: "prism-light" },
  { source: "iris", kebab: "iris" },
];

const header = (name) => `// Built from packages/react/src/motion/${name}.ts by tools/build-light.mjs. Edit that file, then run the tool.\n`;

function rename(code, extension) {
  return FILES.reduce((text, { source, kebab }) => text.replaceAll(`"./${source}"`, `"./${kebab}${extension}"`), code);
}

const copies = FILES.flatMap(({ source, kebab }) => {
  const code = readFileSync(join(repoRoot, "packages/react/src/motion", `${source}.ts`), "utf8");
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, newLine: ts.NewLineKind.LineFeed },
  });
  return [
    { path: `packages/vue/src/lib/${kebab}.ts`, text: header(source) + rename(code, "") },
    { path: `packages/html/src/${kebab}.js`, text: header(source) + rename(outputText, ".js") },
  ];
});

if (process.argv.includes("--check")) {
  const stale = copies.filter(({ path, text }) => {
    const file = join(repoRoot, path);
    return !existsSync(file) || readFileSync(file, "utf8") !== text;
  });
  if (stale.length > 0) {
    console.error(`Out of date: ${stale.map(({ path }) => path).join(", ")}. Run: node tools/build-light.mjs`);
    process.exit(1);
  }
  console.log("The copies of the prism light are up to date.");
} else {
  for (const { path, text } of copies) writeFileSync(join(repoRoot, path), text);
  console.log(`Prism light: ${copies.length} copies written.`);
}
