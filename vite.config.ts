/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    legacy()
  ],
  build: {
    chunkSizeWarningLimit: 1300, // le noyau Ionic (web components) pèse à lui seul ~1,1 Mo
    rollupOptions: {
      output: {
        // Sépare les grosses dépendances pour un meilleur cache navigateur.
        manualChunks: {
          ionic: ['@ionic/react', '@ionic/react-router'],
          pokeapi: ['pokenode-ts'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  }
})
