import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const backendProxy = {
  '/api': { target: 'http://localhost:8080', changeOrigin: true },
  '/oauth2': { target: 'http://localhost:8080', changeOrigin: true },
  '/.well-known': { target: 'http://localhost:8080', changeOrigin: true },
  '/files': { target: 'http://localhost:8080', changeOrigin: true },
};

/** Mağaza kodu ana dosyayı beklemeden, onunla aynı anda iner. Yönetim panelinde bu dosyalar kullanılmaz. */
const preloadStorefront: Plugin = {
  name: 'preload-storefront',
  transformIndexHtml: {
    order: 'post',
    handler: (_html, { bundle, chunk: entry }) => {
      const chunks = Object.values(bundle ?? {}).filter((file) => file.type === 'chunk');
      const storefront = chunks.find((file) => file.facadeModuleId?.endsWith('/src/App.tsx'));
      if (!storefront) return [];
      const tag = (file: string, attrs: HtmlTagDescriptor['attrs']): HtmlTagDescriptor => ({ tag: 'link', attrs: { ...attrs, crossorigin: true, href: `/${file}` }, injectTo: 'head' });
      return [
        ...[storefront.fileName, ...storefront.imports].filter((file) => file !== entry?.fileName).map((file) => tag(file, { rel: 'modulepreload' })),
        ...[...(storefront.viteMetadata?.importedCss ?? [])].map((file) => tag(file, { rel: 'preload', as: 'style' })),
      ];
    },
  },
};

export default defineConfig({
  plugins: [react(), preloadStorefront],
  cacheDir: `.vite-cache/${process.env.MIRANNE_APP_PORT ?? 'default'}`,
  server: { proxy: backendProxy },
  preview: { proxy: backendProxy },
});
