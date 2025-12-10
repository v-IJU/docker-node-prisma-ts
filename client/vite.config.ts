import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 👇 1. THIS IS THE MISSING MAGIC LINE
    host: true,

    // 👇 2. Keep the port strict
    port: 5173,

    // 👇 3. Docker on Windows needs polling to see file changes
    watch: {
      usePolling: true,
    },

    // 👇 4. Your existing proxy setup
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
      '/health': 'http://localhost:3000',
    },
  },
});
