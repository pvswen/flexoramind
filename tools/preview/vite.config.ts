// Prévia de desenvolvimento do redesign: renderiza as telas reais com dados de exemplo,
// sem Firebase. Uso: npm run preview:ui  →  http://127.0.0.1:3100/?tab=dashboard&theme=light
import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = path.resolve(__dirname, '../..');
export default defineConfig({
  root: __dirname,
  publicDir: path.resolve(root, 'public'),
  plugins: [react(), tailwindcss()],
  define: { 'import.meta.env.VITE_USE_FIREBASE_EMULATORS': JSON.stringify('true'), __APP_VERSION__: JSON.stringify('preview'), __APP_UPDATE_CHANNEL__: JSON.stringify('preview') },
  resolve: {
    alias: [
      { find: /^.*\/context\/AppContext$/, replacement: path.resolve(__dirname, 'mockAppContext.tsx') },
      { find: '@', replacement: root },
    ],
  },
  server: { port: 3100, host: '127.0.0.1', fs: { allow: [root] } },
});
