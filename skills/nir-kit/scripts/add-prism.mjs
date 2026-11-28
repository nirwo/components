#!/usr/bin/env node
// Copies Prism into a project so it deploys anywhere, with no link back to this repo.
// Usage: node add-prism.mjs <target-dir> [--html | --elements | --astro | --vue] [--update]
//   <target-dir>  e.g. /path/to/site/src/prism (created if missing)
//   --html        framework-free build: one flattened prism.css plus the behaviour modules
//   --elements    custom elements build: prism.css plus the <pz-*> element modules
//   --astro       Astro build: prism.css plus the .astro components and their behaviours
//   --vue         Vue 3 build: prism.css plus the single-file components
//   --update      overwrite an existing copy with the current kit
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const targetArg = args.find((arg) => !arg.startsWith("--"));
const isHtml = args.includes("--html");
const isElements = args.includes("--elements");
const isAstro = args.includes("--astro");
const isVue = args.includes("--vue");
const isUpdate = args.includes("--update");
const buildCount = [isHtml, isElements, isAstro, isVue].filter(Boolean).length;
if (!targetArg || buildCount > 1) {
  console.error("Usage: node add-prism.mjs <target-dir> [--html | --elements | --astro | --vue] [--update]");
  process.exit(1);
}

// This file lives at <repo>/skills/nir-kit/scripts, also when the skill is reached through a symlink.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const componentSource = join(repoRoot, "packages", "react", "src");
const tokensFile = join(repoRoot, "packages", "tokens", "tokens.css");
const htmlPackage = join(repoRoot, "packages", "html");
const elementsPackage = join(repoRoot, "packages", "elements");
const astroPackage = join(repoRoot, "packages", "astro");
const vuePackage = join(repoRoot, "packages", "vue");
const target = resolve(targetArg);

if (!existsSync(componentSource) || !existsSync(tokensFile) || !existsSync(htmlPackage)) {
  console.error(`Prism source not found under ${repoRoot}. Has the repository moved?`);
  process.exit(1);
}

const hasExistingCopy = existsSync(target) && readdirSync(target).length > 0;
if (hasExistingCopy && !isUpdate) {
  console.error(`${target} is not empty. Pass --update to overwrite it with the current kit.`);
  process.exit(1);
}

/** Inlines every relative @import so the result is one file that needs no bundler. */
function flattenCss(file) {
  const css = readFileSync(file, "utf8");
  return css.replace(/^@import "(\.[^"]+)";\s*$/gm, (_, path) => flattenCss(join(dirname(file), path)));
}

mkdirSync(target, { recursive: true });

if (isVue) {
  writeFileSync(join(target, "prism.css"), flattenCss(join(htmlPackage, "prism.css")));
  cpSync(join(vuePackage, "src"), join(target, "vue"), { recursive: true });
  console.log(`Prism for Vue copied to ${target}`);
  console.log("Once, in the app's entry file:");
  console.log(`  import "<path>/prism.css";`);
  console.log("Then in any component:");
  console.log(`  import { PrismScope, Button } from "<path>/vue";`);
} else if (isAstro) {
  // The components import the behaviours by relative path, so both keep their folder layout.
  writeFileSync(join(target, "prism.css"), flattenCss(join(htmlPackage, "prism.css")));
  cpSync(join(htmlPackage, "src"), join(target, "html", "src"), { recursive: true });
  cpSync(join(astroPackage, "src"), join(target, "astro", "src"), { recursive: true });
  console.log(`Prism for Astro copied to ${target}`);
  console.log("Once, in the site's layout frontmatter:");
  console.log(`  import "<path>/prism.css";`);
  console.log("Then in any page or component:");
  console.log(`  import Hero from "<path>/astro/src/Hero.astro";`);
} else if (isElements) {
  // The element modules import the behaviours by relative path, so both keep their folder layout.
  writeFileSync(join(target, "prism.css"), flattenCss(join(htmlPackage, "prism.css")));
  cpSync(join(htmlPackage, "src"), join(target, "html", "src"), { recursive: true });
  cpSync(join(elementsPackage, "src"), join(target, "elements", "src"), { recursive: true });
  console.log(`Prism custom elements copied to ${target}`);
  console.log("In every page:");
  console.log(`  <link rel="stylesheet" href="<path>/prism.css">`);
  console.log(`  <script type="module" src="<path>/elements/src/index.js"></script>`);
} else if (isHtml) {
  writeFileSync(join(target, "prism.css"), flattenCss(join(htmlPackage, "prism.css")));
  cpSync(join(htmlPackage, "src"), join(target, "js"), { recursive: true });
  console.log(`Prism for plain HTML copied to ${target}`);
  console.log("In every page:");
  console.log(`  <link rel="stylesheet" href="<path>/prism.css">`);
  console.log(`  <script type="module" src="<path>/js/index.js"></script>`);
} else {
  cpSync(componentSource, target, { recursive: true });
  cpSync(tokensFile, join(target, "tokens.css"));
  console.log(`Prism copied to ${target}`);
  console.log("Import once, in the root layout or entry file:");
  console.log(`  import "<path>/tokens.css";`);
  console.log(`  import "<path>/styles/index.css";`);
  console.log(`Then: import { PrismScope, Button } from "<path>";`);
}
