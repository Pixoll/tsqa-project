/* eslint-disable */
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
// @ts-ignore
import { resolve } from "node:path";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr({
      include: "**/*.svg",
    }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // @ts-ignore
      "@": resolve(__dirname, "./src"),
    },
  },
});
