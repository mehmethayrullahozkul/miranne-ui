import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  cacheDir: `.vite-cache/${process.env.MIRANNE_APP_PORT ?? 'default'}`,
});
