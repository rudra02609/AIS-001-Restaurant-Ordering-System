import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const backendDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL("..", import.meta.url)),
  resolve: {
    alias: {
      "dotenv/config": `${backendDir}node_modules/dotenv/config.js`,
      supertest: `${backendDir}node_modules/supertest/index.js`,
    },
  },
  test: {
    environment: "node",
    fileParallelism: false,
    globalSetup: ["tests/b_tests/global-setup.ts"],
    setupFiles: ["tests/b_tests/setup.ts"],
    include: ["tests/b_tests/**/*.test.ts"],
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
