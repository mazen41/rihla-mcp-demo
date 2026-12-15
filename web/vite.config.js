import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the page runs on 5173 and proxies /api to the Node server on
// 4000, so the MCP endpoint is on the page's own origin, as it is in production.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: false }
    }
  },
  build: { outDir: 'dist', sourcemap: false }
});
