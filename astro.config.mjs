import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://unicornhub.cloud',
  base: '/',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
