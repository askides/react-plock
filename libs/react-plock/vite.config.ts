import { resolve } from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [react(), dts({ bundleTypes: true })],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      formats: ["es", "cjs"],
      // The package is "type": "module", so Node reads every .js file in it as ESM.
      // The CommonJS build needs the .cjs extension to load with require().
      fileName: (format) => {
        return format === "cjs" ? "index.cjs" : `index.${format}.js`;
      },
    },
    rollupOptions: {
      external: [/^react($|\/.*)/, "react-dom"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
  },
});
