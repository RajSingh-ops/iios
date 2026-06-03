import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8080',
      '/addProduct': 'http://127.0.0.1:8080',
      '/products': 'http://127.0.0.1:8080',
      '/addProductBulk': 'http://127.0.0.1:8080',
      '/sellProductBulk': 'http://127.0.0.1:8080',
      '/sellpro': 'http://127.0.0.1:8080',
      '/stats': 'http://127.0.0.1:8080',
      '/transaction': 'http://127.0.0.1:8080',
      '/transactions': 'http://127.0.0.1:8080',
      '/uploadStockImage': 'http://127.0.0.1:8080',
      '/ai': 'http://127.0.0.1:8080'
    }
  }
})
