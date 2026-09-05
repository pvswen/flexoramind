import fs from 'fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_UPDATE_CHANNEL__: JSON.stringify(process.env.VITE_MOBILE_UPDATE_CHANNEL || 'stable'),
  },
  plugins: [react(), tailwindcss(), {
    name: 'offline-precache',
    generateBundle(_options, bundle) {
      this.emitFile({ type: 'asset', fileName: 'precache-manifest.json', source: JSON.stringify(Object.keys(bundle).filter(file => file.startsWith('assets/')).map(file => `/${file}`)) });
    },
  }],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    minify: 'esbuild',
    cssMinify: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // React ecosystem
            if (id.includes('react') || id.includes('motion')) return 'vendor-react';
            // Firebase (separate chunks for better caching)
            if (id.includes('firebase/storage')) return 'vendor-firebase-storage';
            if (id.includes('firebase/firestore')) return 'vendor-firebase-firestore';
            if (id.includes('firebase/auth')) return 'vendor-firebase-auth';
            if (id.includes('firebase')) return 'vendor-firebase-core';
            // UI/Data
            if (id.includes('recharts')) return 'vendor-charts';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('@tanstack/react-virtual')) return 'vendor-virtual';
            if (id.includes('html-to-image')) return 'vendor-html-to-image';
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'motion/react',
      'lucide-react',
      'firebase/app',
      'firebase/firestore',
      'firebase/auth',
      'firebase/storage',
      'firebase/analytics',
    ],
    exclude: ['@capacitor/core', '@capacitor/android', '@capacitor-firebase/authentication'],
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify: file watching is disabled to prevent flickering during agent edits.
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
