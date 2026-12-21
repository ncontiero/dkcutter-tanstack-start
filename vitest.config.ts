import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Keeps Vitest out of git-ignored folders with their own tests, like `refs/`.
    dir: "tests",
  },
});
