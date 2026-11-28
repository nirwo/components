// Renders the demo on the server and fails on an error or a React error logged while rendering,
// which is how a component that touches the browser too early (and would break in Next.js) shows up.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { createServer } from "vite";

const demoRoot = dirname(fileURLToPath(import.meta.url));
const server = await createServer({ root: demoRoot, configFile: `${demoRoot}/vite.config.ts`, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const logged = [];
const consoleError = console.error;
console.error = (...args) => logged.push(args.map(String).join(" "));
let failures = 0;

try {
  const { createElement } = await import("react");
  const { renderToString } = await import("react-dom/server");
  const { MuiTour } = await server.ssrLoadModule("/src/MuiTour.tsx");
  const { PrismShowcase } = await server.ssrLoadModule("/../../../app/prism/PrismShowcase.tsx");
  for (const [name, Page] of [["MuiTour", MuiTour], ["PrismShowcase", PrismShowcase]]) {
    const html = renderToString(createElement(Page));
    console.log(`${name}: ${html.length} characters`);
  }
} catch (error) {
  failures += 1;
  consoleError("failed to render", error);
}

console.error = consoleError;
for (const message of logged) console.error(`  logged: ${message.slice(0, 400)}`);
await server.close();
process.exit(failures + logged.length > 0 ? 1 : 0);
