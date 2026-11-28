import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Demo app for the Prism MUI build. Not part of the kit.
// It renders the kit's own showcase (app/prism) with "@prism/react" pointed at the MUI build, so every
// demo there runs on Material UI, plus a page of stock MUI components under the Prism theme.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@prism\/react\/styles\.css$/, replacement: here("../../../prebuilt/prism.css") },
      { find: /^@prism\/react$/, replacement: here("../src/index.ts") },
    ],
  },
  // An inline PostCSS config stops Vite from picking up the repository root's Next.js one.
  css: { postcss: { plugins: [] } },
  server: { port: 3250, strictPort: true },
});
