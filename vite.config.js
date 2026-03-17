// Configuracion de Vite para el proyecto React + Electron
// Archivo: vite.config.js

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],

  // Base relativa para que Electron pueda cargar los archivos correctamente
  base: './',

  // Alias de rutas para importaciones mas limpias
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@dominio': path.resolve(__dirname, './src/domain'),
      '@aplicacion': path.resolve(__dirname, './src/application'),
      '@infraestructura': path.resolve(__dirname, './src/infrastructure'),
      '@presentacion': path.resolve(__dirname, './src/presentation')
    }
  },

  // Configuracion del servidor de desarrollo
  server: {
    port: 5173,
    strictPort: true // Falla si el puerto ya esta en uso
  },

  // Configuracion del build de produccion
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Separar vendor bundles para mejor caching
        manualChunks: {
          react_vendor: ['react', 'react-dom', 'react-router-dom'],
          ui_vendor: ['lucide-react', 'react-hot-toast'],
          xlsx_vendor: ['xlsx']
        }
      }
    }
  },

  // Optimizar dependencias que Vite pre-bundlea
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'lucide-react', 'xlsx']
  }
})
