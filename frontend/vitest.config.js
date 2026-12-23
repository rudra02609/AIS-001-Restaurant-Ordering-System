import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig({
  plugins: [react()],
  root: repoRoot,
  esbuild: {
    jsx: 'automatic',
  },
  server: {
    fs: { allow: [repoRoot] },
  },
  resolve: {
    alias: {
      '@testing-library/react': `${repoRoot}frontend/node_modules/@testing-library/react/dist/index.js`,
      'react/jsx-dev-runtime': `${repoRoot}frontend/node_modules/react/jsx-dev-runtime.js`,
      'react/jsx-runtime': `${repoRoot}frontend/node_modules/react/jsx-runtime.js`,
      'react-router-dom': `${repoRoot}frontend/node_modules/react-router-dom/dist/index.mjs`,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: [`${repoRoot}frontend/vitest.setup.js`],
    include: ['tests/f_tests/**/*.test.{js,jsx}'],
    globals: true,
  },
})
