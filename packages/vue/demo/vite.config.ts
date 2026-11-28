import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// Demo app for the Prism Vue components. Not part of the kit.
export default defineConfig({
  plugins: [vue()],
  // An inline PostCSS config stops Vite from picking up the repository root's Next.js one.
  css: { postcss: { plugins: [] } },
  server: { port: 3240, strictPort: true },
});
