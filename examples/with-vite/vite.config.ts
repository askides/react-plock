import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // react-plock is linked from the workspace, so make it use this app's copy of react.
    dedupe: ["react", "react-dom"],
    tsconfigPaths: true,
  },
});
