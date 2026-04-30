import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  splitting: false,
  sourcemap: false,
  format: ['esm'],
  outExtension: () => ({ js: '.mjs' }),
  clean: true,
  target: 'node18',
  shims: false,
  env: {
    NODE_ENV: 'production',
  },
});
