import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendProxy = {
  '/api': { target: 'http://localhost:8080', changeOrigin: true },
  '/oauth2': { target: 'http://localhost:8080', changeOrigin: true },
  '/.well-known': { target: 'http://localhost:8080', changeOrigin: true },
  '/files': { target: 'http://localhost:8080', changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  cacheDir: `.vite-cache/${process.env.MIRANNE_APP_PORT ?? 'default'}`,
  server: { proxy: backendProxy },
  preview: { proxy: backendProxy },
});
