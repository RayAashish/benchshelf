import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify("0.7.0"),
    __GIT_COMMIT__: JSON.stringify("test"),
  },
  plugins: [react()],
  test: {
    environment: "node",
    globals: true,
    testTimeout: 15000,
    setupFiles: ["./tests/setup.ts"],
    include: [
      "src/tools/**/*.test.ts",
      "src/tools/**/*.test.tsx",
      "src/core/**/*.test.ts",
      "src/core/**/*.test.tsx",
      "tests/**/*.test.ts",
      "tests/**/*.test.tsx",
    ],
    exclude: ["src/tools/_template/**", "node_modules/**", "e2e/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/core/**/*.ts", "src/core/**/*.tsx", "src/tools/**/*.ts", "src/tools/**/*.tsx"],
      exclude: [
        "src/tools/_template/**",
        "**/*.test.ts",
        "**/*.test.tsx",
        "src/tools/**/index.tsx",
      ],
    },
  },
});
