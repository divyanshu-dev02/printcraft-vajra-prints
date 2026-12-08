import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const locate = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": locate("../../../src"),
      legacy: locate("../../../src"),
      "@printcraft/shared": locate("../../packages/shared/src/index.ts"),
      "next/link": locate("./src/link.tsx"),
    },
    dedupe: ["react", "react-dom"],
  },
  server: {
    strictPort: true,
    fs: { allow: [locate("../../..")] },
    proxy: {
      "/api": {
        target: "http://127.0.0.1:4100",
        changeOrigin: false,
      },
    },
  },
});
