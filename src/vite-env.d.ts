/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_PROFILE?: 'mock' | 'prod';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
