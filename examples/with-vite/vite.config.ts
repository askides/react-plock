import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  // react-plock is linked from the workspace, so make it use this app's copy of react.
  resolve: { dedupe: ["react", "react-dom"] },
});
