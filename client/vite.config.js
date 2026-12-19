import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

function installTerminalHeaders(server) {
  server.middlewares.use((req, res, next) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/cpp-terminal.html' || (url.pathname.startsWith('/topic/') && url.searchParams.get('view') === 'editor')) {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    }
    next();
  });
}

export default defineConfig(({ mode }) => ({
  build: { rollupOptions: { input: ['index.html', 'cpp-terminal.html'], output: { chunkFileNames: chunk => chunk.moduleIds.some(id => id.includes('/@runno/runtime/')) ? 'assets/browser-compiler-[hash].js' : 'assets/[name]-[hash].js' } } },
  cacheDir: 'node_modules/.vite-' + mode,
  plugins: [
    {
      name: 'cpp-terminal-isolation',
      configureServer: installTerminalHeaders,
      configurePreviewServer: installTerminalHeaders,
    },
    react(), 
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'favicon.svg', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
      workbox: {
        navigateFallbackDenylist: [/^\/cpp-terminal\.html$/, /^\/topic\/[^?]+\?.*\bview=editor(?:&|$)/],
        globIgnores: ['**/cpp-terminal.html', '**/browser-compiler-*.js'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      },
      manifest: {
        name: 'CareerForge',
        short_name: 'CareerForge',
        description: 'Your Developer Adventure',
        theme_color: '#09090b',
        background_color: '#09090b',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  server: {
    fs: { allow: ['.', '../server/shared/striver'] },
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
}))
