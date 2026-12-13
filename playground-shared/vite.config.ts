import { resolve } from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import react from "@vitejs/plugin-react";

const root = import.meta.dirname;

export function siteConfig(only?: "vue" | "react") {
  const pages = only ? [only] : [".", "vue", "react"];
  const output = {
    vue: "../playground/dist",
    react: "../playground-react/dist",
  };
  return defineConfig({
    root,
    base: "/veydeck-ui/",
    appType: "mpa",
    plugins: [vue(), react()],
    build: {
      outDir: resolve(root, only ? output[only] : "../dist"),
      emptyOutDir: true,
      rolldownOptions: {
        input: pages.map((page) => resolve(root, page, "index.html")),
      },
    },
  });
}
export default siteConfig();
