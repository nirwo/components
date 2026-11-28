import { defineConfig } from "astro/config";

// Demo site for the Prism Astro components. Not part of the kit.
export default defineConfig({
  server: { port: 3230 },
  devToolbar: { enabled: false },
  // An inline PostCSS config stops Vite from picking up the repository root's Next.js one.
  vite: { css: { postcss: { plugins: [] } } },
});
