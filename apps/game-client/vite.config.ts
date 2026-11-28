import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base so the same build works at a domain root or under a project path (static hosting).
  base: './',
  plugins: [react()],
  server: { port: 5173, host: true, fs: { allow: ['../..'] } },
  build: { chunkSizeWarningLimit: 2000 },
});
