import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

// SITE_URL (the public origin, e.g. https://www.example.com) drives canonical, Open Graph and sitemap
// URLs. Vite only exposes VITE_* variables to the client, so map it across.
if (process.env.SITE_URL && !process.env.VITE_SITE_URL) process.env.VITE_SITE_URL = process.env.SITE_URL;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __BUILD_TIME__: JSON.stringify(Date.now()),
  },
  resolve: {
    alias: {
      '@shared': fileURLToPath(new URL('../server/src/shared', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    allowedHosts: true,
    // e2e suites start their own API on another port and point the proxy at it.
    proxy: {
      '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:4000',
      '/uploads': process.env.API_PROXY_TARGET ?? 'http://localhost:4000',
    },
  },
  ssr: {
    // CommonJS package without ESM named exports: bundle it into the SSR build.
    noExternal: ['react-helmet-async'],
  },
  build: {
    // The SSR bundle (entry-server.tsx, used only by the prerenderer) goes to its own folder.
    outDir: process.argv.includes('--ssr') ? 'dist-ssr' : 'dist',
    rollupOptions: {
      output: {
        // Framework code changes far less often than the app: its own long-cached chunk survives content deploys.
        manualChunks: process.argv.includes('--ssr')
          ? undefined
          : (id) => (/node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@tanstack|react-helmet-async)[\\/]/.test(id) ? 'vendor' : undefined),
      },
    },
  },
});
