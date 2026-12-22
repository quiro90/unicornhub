import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://unicornhub.cloud',
  base: '/',
  trailingSlash: 'always',
  // el color de código usa estilos incrustados, y la política de seguridad de las páginas no los deja
  markdown: { syntaxHighlight: false },
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
