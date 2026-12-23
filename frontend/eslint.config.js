import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // React Compiler readiness diagnostics, not runtime bugs — this project
      // doesn't use the compiler (no babel-plugin-react-compiler), so these
      // stay advisory rather than blocking CI.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  },
  {
    // Context modules intentionally co-export their Provider and consumer
    // hook; shared UI blocks co-export constants with components. Both
    // break Fast Refresh granularity on purpose, not by mistake.
    files: ['src/context/*.jsx', 'src/components/OrderBlocks.jsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
