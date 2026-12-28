import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const API = 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': API,
      // Коротке посилання живе в корені сайту: /aB3dE6g. На Vercel те саме робить vercel.json.
      '^/[A-Za-z0-9]{7}$': { target: API, rewrite: (path) => `/api/v1/r${path}` },
    },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: './src/test-setup.js',
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
