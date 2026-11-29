import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  server: { port: 5174, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true },
});
