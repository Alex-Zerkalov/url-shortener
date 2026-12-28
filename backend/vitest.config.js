import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      CLIENT_ORIGIN: 'http://localhost:5173',
      PUBLIC_URL: 'http://localhost:5173',
    },
    coverage: {
      include: ['src/**/*.js'],
      exclude: ['src/server.js'],
      thresholds: { statements: 70, branches: 70, functions: 70, lines: 70 },
    },
  },
});
