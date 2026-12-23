import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: ["backend/dist/**", "**/node_modules/**", "backend/coverage/**", "backend/prisma/migrations/**"],
  },
  {
    files: ["backend/src/**/*.ts", "tests/b_tests/**/*.ts", "backend/prisma/**/*.ts"],
    rules: {
      "max-lines": ["error", { max: 150, skipBlankLines: false, skipComments: false }],
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
);
