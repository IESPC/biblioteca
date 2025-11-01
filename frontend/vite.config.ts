// frontend/vite.config.ts

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()], // Ya no necesitas el plugin de tailwindcss
  esbuild: {
    target: 'es2015',
    // Deshabilitar verificación estricta temporalmente
    logOverride: { 'this-is-undefined-in-esm': 'silent' }
  },
  server: {
    hmr: {
      overlay: false // Deshabilitar overlay de errores
    }
  }
});