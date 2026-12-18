import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    // Playwright runs the tests in e2e.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
