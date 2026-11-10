import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  build: {
    // Los mapas de fuente no salen del equipo de desarrollo ni entran a la imagen.
    sourcemap: false,
  },
  // En producción no queda ningún console.* ni debugger en el JavaScript.
  esbuild: mode === 'production' ? { drop: ['console', 'debugger'] } : {},
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: false,
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/main.jsx'],
      reporter: ['text-summary', 'html'],
    },
  },
}));
