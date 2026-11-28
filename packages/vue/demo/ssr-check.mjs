// Renders every demo page on the server and fails on an error or a Vue warning, which is how
// a component that touches the browser too early (and would break under Nuxt) shows up.
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createServer } from "vite";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const demoRoot = dirname(fileURLToPath(import.meta.url));
const pages = readdirSync(join(demoRoot, "src", "pages")).filter((file) => file.endsWith(".vue"));
const server = await createServer({ root: demoRoot, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
let failures = 0;

for (const page of pages) {
  const warnings = [];
  try {
    const { default: Page } = await server.ssrLoadModule(`/src/pages/${page}`);
    const { default: PrismScope } = await server.ssrLoadModule("/../src/PrismScope.vue");
    const app = createSSRApp({ render: () => h(PrismScope, null, { default: () => h(Page) }) });
    app.config.warnHandler = (message) => warnings.push(message);
    const html = await renderToString(app);
    console.log(`${page}: ${html.length} characters, ${warnings.length} warnings`);
  } catch (error) {
    failures += 1;
    console.error(`${page}: failed to render`, error);
  }
  failures += warnings.length;
  for (const warning of warnings) console.error(`  warning: ${warning}`);
}

await server.close();
process.exit(failures > 0 ? 1 : 0);
