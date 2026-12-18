import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Serves the e2e scenarios. They import Masonry from the library source, so the tests
// run against the current code without a build first.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
});
