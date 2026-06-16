import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const root = path.dirname(fileURLToPath(import.meta.url));

// transformers.js + onnxruntime-web break when Vite bundles their ESM sources.
// Aliases force the prebuilt browser bundles instead.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "onnxruntime-node": path.resolve(root, "src/lib/onnxruntime-node-stub.ts"),
      "onnxruntime-web": path.resolve(
        root,
        "node_modules/onnxruntime-web/dist/ort.wasm.min.js"
      ),
    },
  },
  optimizeDeps: {
    exclude: ["@xenova/transformers"],
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    open: "/",
  },
});
